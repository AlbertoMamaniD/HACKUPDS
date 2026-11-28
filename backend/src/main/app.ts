import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import pino from 'pino';
import { ForbiddenError, UnauthorizedError } from '../domain/errors/DomainError.js';
import { optionalAuth, type AuthenticatedRequest } from '../interfaces/http/middlewares/authMiddleware.js';
import { createErrorHandler } from '../interfaces/http/middlewares/errorHandler.js';
import { createAccountRouter } from '../interfaces/http/routes/accountRoutes.js';
import { createDirectoryRouter } from '../interfaces/http/routes/directoryRoutes.js';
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
  app.use(express.json({ limit: '1mb' }));
  if (container.env.NODE_ENV !== 'test') {
    app.use(rateLimit({ windowMs: 60_000, max: 300 }));
  }
  app.use(optionalAuth(container.env.JWT_SECRET));
  app.get('/health', (_req, res) => {
    res.json({ data: { status: 'ok', service: 'primera-chamba-api' } });
  });
  const demoEnabled = container.env.NODE_ENV !== 'production';
  const findAccount = container.db.prepare(`
    SELECT role, r.user_id AS registered, phone FROM users u
    LEFT JOIN registered_accounts r ON r.user_id = u.id WHERE u.id = ?
  `);
  app.use('/api', (req: AuthenticatedRequest, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    if (req.user) {
      const account = findAccount.get(req.user.sub);
      if (!account || (!account.registered && !demoEnabled) || account.role !== req.user.role) {
        return next(new UnauthorizedError('Vuelve a iniciar sesión.'));
      }
      if (account.registered && !account.phone && !req.path.startsWith('/v1/auth/')) {
        return next(new ForbiddenError('Completa tu registro primero.'));
      }
    }
    next();
  });
  app.use('/api/v1/auth', createAccountRouter(container.db, container.env));
  app.use('/api/v1/auth', createAuthRouter(container.demoAuth, container.env.JWT_SECRET, demoEnabled));
  app.use('/api/v1', createDirectoryRouter(container.db, container.env.JWT_SECRET, demoEnabled));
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
      getProviderContact: (id) => container.db.prepare('SELECT phone, photo FROM registered_accounts WHERE user_id = ?')
        .get(id) as { phone: string | null; photo: string | null } | undefined,
      getPilotMetrics: container.getPilotMetrics,
      jwtSecret: container.env.JWT_SECRET
    })
  );
  app.use(createErrorHandler((err) => logger.error({ err }, 'Unhandled API error')));
  return { app, logger };
}
