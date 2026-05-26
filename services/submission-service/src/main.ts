import app from './app';
import { PORT } from './config';
import { logger } from './logger';

app.listen(PORT, () => {
  logger.info({ port: PORT }, 'Submission service listening');
});
