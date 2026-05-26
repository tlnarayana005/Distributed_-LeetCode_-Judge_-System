import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export const PORT = Number(process.env.PORT || 4000);
export const SERVICE_MAP = {
  auth: process.env.AUTH_SERVICE_URL || 'http://auth-service:4100',
  problem: process.env.PROBLEM_SERVICE_URL || 'http://problem-service:4200',
  submission: process.env.SUBMISSION_SERVICE_URL || 'http://submission-service:4500',
  contest: process.env.CONTEST_SERVICE_URL || 'http://contest-service:4300',
  leaderboard: process.env.LEADERBOARD_SERVICE_URL || 'http://leaderboard-service:4400',
};
export const JWT_SECRET = process.env.JWT_SECRET || 'replace-me-with-secure-secret';
