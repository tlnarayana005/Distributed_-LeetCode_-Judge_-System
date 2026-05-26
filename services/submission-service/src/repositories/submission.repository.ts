import { Pool } from 'pg';
import { logger } from '../logger';
import { SubmissionPayload } from '../types';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

export interface SubmissionRecord {
  id: string;
  user_id: string;
  problem_id: string;
  contest_id: string | null;
  language: string;
  source_code: string;
  status: string;
  created_at: Date;
  updated_at: Date;
}

export const createSubmission = async (payload: SubmissionPayload): Promise<SubmissionRecord> => {
  const client = await pool.connect();
  try {
    const result = await client.query<SubmissionRecord>(
      `INSERT INTO submissions (user_id, problem_id, contest_id, language, source_code, status, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, 'PENDING', NOW(), NOW())
       RETURNING *`,
      [payload.userId, payload.problemId, payload.contestId || null, payload.language, payload.sourceCode],
    );
    return result.rows[0];
  } catch (err) {
    logger.error({ err }, 'Failed to create submission');
    throw err;
  } finally {
    client.release();
  }
};
