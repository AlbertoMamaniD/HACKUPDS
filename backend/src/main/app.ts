import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import pino from 'pino';
import { optionalAuth } from '../interfaces/http/middlewares/authMiddleware.js';
import { createErrorHandler } from '../interfaces/http/middlewares/errorHandler.js';
import { createAuthRouter } from '../interfaces/http/routes/authRoutes.js';
import { createEngagementRouter } from '../interfaces/http/routes/engagementRoutes.js';
import { createQuoteRouter } from '../interfaces/http/routes/quoteRoutes.js';
import { createRequestRouter } from '../interfaces/http/routes/requestRoutes.js';
import type { AppContainer } from './container.js';

/** Builds the Express application with security middleware and API routes. */
export function buildApp(container: AppContainer) {
  const app = express();
  const logger = pino({ level: container.env.LOG_LEVEL });
  app.use(helmet());
  app.use(cors({ origin: container.env.CORS_ORIGIN.split(',').map((o) => o.trim()) }));
  app.use(express.json({ limit: '4mb' }));
  if (container.env.NODE_ENV !== 'test') {
    app.use(rateLimit({ windowMs: 60_000, max: 300 }));
  }
  app.use(optionalAuth(container.env.JWT_SECRET));
  app.get('/health', (_req, res) => {
    res.json({ data: { status: 'ok', service: 'primera-chamba-api' } });
  });
  app.use(
    '/api/v1/auth',
    createAuthRouter(
      container.demoAuth,
      container.updateUserAvatar,
      container.imageStorage.providerName,
      container.env.JWT_SECRET
    )
  );
  app.use(
    '/api/v1/requests',
    createRequestRouter({
      listRequests: container.listRequests,
      getRequestDetail: container.getRequestDetail,
      createRequest: container.createRequest,
      jwtSecret: container.env.JWT_SECRET
    })
  );
  app.use(
    '/api/v1',
    createQuoteRouter({
      submitQuote: container.submitQuote,
      acceptQuotes: container.acceptQuotes,
      jwtSecret: container.env.JWT_SECRET
    })
  );
  app.use(
    '/api/v1',
    createEngagementRouter({
      confirmCompletion: container.confirmCompletion,
      createReview: container.createReview,
      getProviderProfile: container.getProviderProfile,
      getPilotMetrics: container.getPilotMetrics,
      jwtSecret: container.env.JWT_SECRET
    })
  );
  app.use(createErrorHandler((err) => logger.error({ err }, 'Unhandled API error')));
  return { app, logger };
}
