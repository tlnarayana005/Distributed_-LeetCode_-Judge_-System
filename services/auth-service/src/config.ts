import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export const PORT = Number(process.env.PORT || 4100);
export const DATABASE_URL = process.env.DATABASE_URL || 'postgres://judge_user:judge_pass@postgres:5432/judge_platform';
export const JWT_SECRET = process.env.JWT_SECRET || 'replace-me-with-secure-secret';
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '15m';
