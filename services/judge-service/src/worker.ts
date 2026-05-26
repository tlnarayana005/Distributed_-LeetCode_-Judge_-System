import amqp from 'amqplib';
import { execFile } from 'child_process';
import fs from 'fs/promises';
import os from 'os';
import path from 'path';
import { Pool } from 'pg';
import { logger } from './logger';
import { DATABASE_URL, EXECUTION_TIMEOUT_MS, JUDGE_QUEUE, MEMORY_LIMIT_MB, RABBITMQ_URL } from './config';

const pool = new Pool({ connectionString: DATABASE_URL });

interface SubmissionJob {
  submissionId: string;
  userId: string;
  problemId: string;
  contestId?: string | null;
  language: string;
  sourceCode: string;
}

const compileAndRun = async (job: SubmissionJob): Promise<{ verdict: string; stdout: string; stderr: string; durationMs: number; memoryKb: number }> => {
  const workspace = await fs.mkdtemp(path.join(os.tmpdir(), 'judge-'));
  const sourceFile = path.join(workspace, `solution.${languageToExtension(job.language)}`);
  await fs.writeFile(sourceFile, job.sourceCode, { encoding: 'utf8' });

  const startTime = Date.now();
  const command = buildRunCommand(job.language, sourceFile, workspace);

  return new Promise((resolve) => {
    execFile(command.program, command.args, {
      cwd: workspace,
      timeout: EXECUTION_TIMEOUT_MS,
      killSignal: 'SIGKILL',
      maxBuffer: 20 * 1024 * 1024,
    }, async (error, stdout, stderr) => {
      const durationMs = Date.now() - startTime;
      await fs.rm(workspace, { recursive: true, force: true });

      if (error) {
        if ((error as any).killed) {
          return resolve({ verdict: 'TIME_LIMIT_EXCEEDED', stdout, stderr, durationMs, memoryKb: MEMORY_LIMIT_MB * 1024 });
        }
        return resolve({ verdict: 'RUNTIME_ERROR', stdout, stderr, durationMs, memoryKb: MEMORY_LIMIT_MB * 1024 });
      }

      resolve({ verdict: 'ACCEPTED', stdout, stderr, durationMs, memoryKb: 0 });
    });
  });
};

const languageToExtension = (language: string): string => {
  switch (language) {
    case 'cpp':
      return 'cpp';
    case 'java':
      return 'java';
    case 'python':
      return 'py';
    case 'javascript':
      return 'js';
    default:
      return 'txt';
  }
};

const buildRunCommand = (language: string, sourceFile: string, workspace: string) => {
  const mountPath = '/workspace';
  const containerCommand = buildSandboxCommand(language, path.join(mountPath, path.basename(sourceFile)));
  const dockerArgs = [
    'run',
    '--rm',
    '--network', 'none',
    '--memory', `${MEMORY_LIMIT_MB}m`,
    '--pids-limit', '64',
    '--cap-drop', 'ALL',
    '--security-opt', 'no-new-privileges',
    '--volume', `${workspace}:${mountPath}:ro`,
    'judge-sandbox:latest',
    'bash',
    '-lc',
    containerCommand,
  ];

  return { program: 'docker', args: dockerArgs };
};

const buildSandboxCommand = (language: string, mountedSourceFile: string): string => {
  const timeoutSeconds = Math.max(1, Math.floor(EXECUTION_TIMEOUT_MS / 1000));
  switch (language) {
    case 'cpp':
      return `g++ ${mountedSourceFile} -O2 -std=c++17 -o /tmp/solution && timeout ${timeoutSeconds}s /tmp/solution`;
    case 'java':
      return `javac ${mountedSourceFile} -d /tmp && timeout ${timeoutSeconds}s java -cp /tmp Main`;
    case 'python':
      return `timeout ${timeoutSeconds}s python3 ${mountedSourceFile}`;
    case 'javascript':
      return `timeout ${timeoutSeconds}s node ${mountedSourceFile}`;
    default:
      return 'echo Unsupported language';
  }
};

const updateSubmissionStatus = async (submissionId: string, status: string, stdout: string, stderr: string, durationMs: number, memoryKb: number) => {
  const client = await pool.connect();
  try {
    await client.query(
      `UPDATE submissions SET status = $1, execution_time_ms = $2, memory_used_kb = $3, updated_at = NOW() WHERE id = $4`,
      [status, durationMs, memoryKb, submissionId],
    );

    await client.query(
      `INSERT INTO execution_logs (submission_id, verdict, stdout, stderr, duration_ms, memory_kb, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, NOW())`,
      [submissionId, status, stdout, stderr, durationMs, memoryKb],
    );
  } finally {
    client.release();
  }
};

const startConsumer = async () => {
  const connection = await amqp.connect(RABBITMQ_URL);
  const channel = await connection.createChannel();
  await channel.assertQueue(JUDGE_QUEUE, { durable: true });

  channel.consume(JUDGE_QUEUE, async (msg) => {
    if (!msg) return;
    const job = JSON.parse(msg.content.toString()) as SubmissionJob;

    logger.info({ submissionId: job.submissionId }, 'Judge worker picked up job');
    try {
      const result = await compileAndRun(job);
      await updateSubmissionStatus(job.submissionId, result.verdict, result.stdout, result.stderr, result.durationMs, result.memoryKb);
      logger.info({ submissionId: job.submissionId, verdict: result.verdict }, 'Submission judged');
      channel.ack(msg);
    } catch (err) {
      logger.error({ err, submissionId: job.submissionId }, 'Judge worker failed');
      channel.nack(msg, false, true);
    }
  }, { noAck: false });
};

startConsumer().catch((err) => {
  logger.error({ err }, 'Failed to start judge consumer');
  process.exit(1);
});
