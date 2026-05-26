import express from 'express';
import submissionRouter from './controllers/submission.controller';
import { logger } from './logger';

const app = express();
app.use(express.json({ limit: '512kb' }));
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  next();
});

app.use('/api/v1/submissions', submissionRouter);

app.use((err: unknown, req: express.Request, res: express.Response, next: express.NextFunction) => {
  logger.error({ err }, 'Unhandled error');
  res.status(500).json({ message: 'Internal server error' });
});

export default app;
