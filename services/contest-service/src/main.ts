import express from 'express';
import { logger } from './logger';

const app = express();
const PORT = Number(process.env.PORT || 4300);

app.get('/health', (_req, res) => res.json({ status: 'ok' }));
app.get('/', (_req, res) => res.json({ message: 'Contest service online' }));

app.listen(PORT, () => logger.info({ port: PORT }, 'Contest service listening'));