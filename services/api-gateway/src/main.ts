import express from 'express';
import { createProxyMiddleware } from 'http-proxy-middleware';
import { logger } from './logger';
import { PORT, SERVICE_MAP } from './config';

const app = express();
app.use(express.json());

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  next();
});

app.get('/healthz', (req, res) => {
  logger.info({ path: req.path }, 'Health check received');
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptimeSeconds: process.uptime(),
    services: SERVICE_MAP,
  });
});

app.use('/api/v1/auth', createProxyMiddleware({ target: SERVICE_MAP.auth, changeOrigin: true, pathRewrite: { '^/api/v1/auth': '' } }));
app.use('/api/v1/problems', createProxyMiddleware({ target: SERVICE_MAP.problem, changeOrigin: true, pathRewrite: { '^/api/v1/problems': '' } }));
app.use('/api/v1/submissions', createProxyMiddleware({ target: SERVICE_MAP.submission, changeOrigin: true, pathRewrite: { '^/api/v1/submissions': '' } }));
app.use('/api/v1/contests', createProxyMiddleware({ target: SERVICE_MAP.contest, changeOrigin: true, pathRewrite: { '^/api/v1/contests': '' } }));
app.use('/api/v1/leaderboard', createProxyMiddleware({ target: SERVICE_MAP.leaderboard, changeOrigin: true, pathRewrite: { '^/api/v1/leaderboard': '' } }));

app.use((err: unknown, req: express.Request, res: express.Response, _next: express.NextFunction) => {
  logger.error({ err }, 'Gateway error');
  res.status(502).json({ message: 'Bad gateway' });
});

app.listen(PORT, () => {
  logger.info({ port: PORT }, 'API Gateway listening');
});
