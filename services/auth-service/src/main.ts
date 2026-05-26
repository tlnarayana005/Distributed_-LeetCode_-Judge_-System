import express from 'express';
import { json } from 'express';
import authRouter from './routes/auth.routes';
import { PORT } from './config';
import { logger } from './logger';

const app = express();
app.use(json({ limit: '256kb' }));

app.use('/api/v1/auth', authRouter);

app.use((err: unknown, req: express.Request, res: express.Response, next: express.NextFunction) => {
  logger.error({ err }, 'Unhandled error');
  res.status(500).json({ message: 'Internal server error' });
});

app.listen(PORT, () => {
  logger.info({ port: PORT }, 'Auth service listening');
});
