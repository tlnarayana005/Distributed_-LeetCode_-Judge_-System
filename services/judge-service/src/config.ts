import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export const DATABASE_URL = process.env.DATABASE_URL || 'postgres://judge_user:judge_pass@postgres:5432/judge_platform';
export const RABBITMQ_URL = process.env.RABBITMQ_URL || 'amqp://guest:guest@rabbitmq:5672';
export const JUDGE_QUEUE = process.env.JUDGE_QUEUE || 'submission_jobs';
export const EXECUTION_TIMEOUT_MS = Number(process.env.EXECUTION_TIMEOUT_MS || '5000');
export const MEMORY_LIMIT_MB = Number(process.env.MEMORY_LIMIT_MB || '256');
export const CONTAINER_IMAGE = process.env.CONTAINER_IMAGE || 'judge-sandbox:latest';
