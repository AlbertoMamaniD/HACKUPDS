import 'dotenv/config';
import { loadEnv } from '../infrastructure/config/env.js';
import { buildApp } from './app.js';
import { buildContainer } from './container.js';

const env = loadEnv();
const container = buildContainer(env);
const { app, logger } = buildApp(container);

const server = app.listen(env.PORT, () => {
  logger.info({ port: env.PORT }, 'Primera Chamba API listening');
});

function shutdown(signal: string): void {
  logger.info({ signal }, 'Shutting down server');
  server.close(() => {
    container.db.close();
    process.exit(0);
  });
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
