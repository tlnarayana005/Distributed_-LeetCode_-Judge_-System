import express from 'express';
import { logger } from './logger';

const app = express();
const PORT = Number(process.env.PORT || 4200);

app.get('/health', (_req, res) => res.json({ status: 'ok' }));
app.get('/', (_req, res) => res.json({ message: 'Problem service online' }));

app.listen(PORT, () => logger.info({ port: PORT }, 'Problem service listening'));
