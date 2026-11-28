import { buildApp } from '../../main/app.js';
import { buildContainer } from '../../main/container.js';
import type { AppEnv } from '../../infrastructure/config/env.js';

export const TEST_ENV: AppEnv = {
  PORT: 0,
  NODE_ENV: 'test',
  CORS_ORIGIN: 'http://localhost:5173',
  SQLITE_PATH: ':memory:',
  JWT_SECRET: 'test-secret-primera-chamba-2026',
  LOG_LEVEL: 'silent'
};

/** Creates an isolated Express app and in-memory SQLite database for tests. */
export function createTestContext() {
  const container = buildContainer(TEST_ENV);
  const { app } = buildApp(container);
  return { container, app };
}
