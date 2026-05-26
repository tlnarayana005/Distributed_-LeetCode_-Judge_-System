import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export const PORT = Number(process.env.PORT || 5000);
export const REDIS_URL = process.env.REDIS_URL || 'redis://redis:6379';
