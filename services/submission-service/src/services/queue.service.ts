import amqp from 'amqplib';
import { logger } from '../logger';
import { JUDGE_QUEUE, RABBITMQ_URL } from '../config';
import { SubmissionJob } from '../types';

let channel: amqp.Channel | null = null;

export const getChannel = async (): Promise<amqp.Channel> => {
  if (channel) {
    return channel;
  }

  const connection = await amqp.connect(RABBITMQ_URL);
  channel = await connection.createChannel();
  await channel.assertQueue(JUDGE_QUEUE, { durable: true });
  logger.info({ queue: JUDGE_QUEUE }, 'Connected to RabbitMQ');

  connection.on('error', (err) => {
    logger.error({ err }, 'RabbitMQ connection error');
  });
  connection.on('close', () => {
    logger.warn('RabbitMQ connection closed');
    channel = null;
  });

  return channel;
};

export const publishSubmissionJob = async (job: SubmissionJob): Promise<void> => {
  const ch = await getChannel();
  ch.sendToQueue(JUDGE_QUEUE, Buffer.from(JSON.stringify(job)), { persistent: true });
  logger.info({ job: job.submissionId }, 'Queued submission job');
};
