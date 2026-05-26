import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export const DATABASE_URL = process.env.DATABASE_URL || 'postgres://judge_user:judge_pass@postgres:5432/judge_platform';
export const RABBITMQ_URL = process.env.RABBITMQ_URL || 'amqp://guest:guest@rabbitmq:5672';
export const PORT = Number(process.env.PORT || 4500);
export const JUDGE_QUEUE = process.env.JUDGE_QUEUE || 'submission_jobs';
