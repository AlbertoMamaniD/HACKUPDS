import { Router } from 'express';
import type { AcceptQuotes } from '../../../application/use-cases/quotes/AcceptQuotes.js';
import type { SubmitQuote } from '../../../application/use-cases/quotes/SubmitQuote.js';
import { ForbiddenError } from '../../../domain/errors/DomainError.js';
import { requireAuth, type AuthenticatedRequest } from '../middlewares/authMiddleware.js';
import { acceptQuotesSchema, submitQuoteSchema } from '../validators/marketplaceValidators.js';

export interface QuoteRouterDeps {
  submitQuote: SubmitQuote;
  acceptQuotes: AcceptQuotes;
  jwtSecret: string;
}

/** Builds HTTP routes for submitting and accepting request quotes. */
export function createQuoteRouter(deps: QuoteRouterDeps): Router {
  const router = Router();
  const auth = requireAuth(deps.jwtSecret);

  router.post('/requests/:id/quotes', auth, async (req: AuthenticatedRequest, res, next) => {
    try {
      if (req.user!.role !== 'PROVIDER') throw new ForbiddenError('Entra como trabajador para enviar una oferta.');
      const body = submitQuoteSchema.parse(req.body);
      const quote = await deps.submitQuote.execute({
        ...body,
        requestId: String(req.params.id),
        providerId: req.user!.sub
      });
      res.status(201).json({ data: quote });
    } catch (err) {
      next(err);
    }
  });

  router.post('/requests/:id/accept-quotes', auth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const body = acceptQuotesSchema.parse(req.body);
      const assignments = await deps.acceptQuotes.execute({
        requestId: String(req.params.id),
        clientId: req.user!.sub,
        quoteIds: body.quoteIds
      });
      res.status(201).json({ data: assignments });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
