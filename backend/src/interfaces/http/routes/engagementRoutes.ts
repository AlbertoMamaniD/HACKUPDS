import { Router } from 'express';
import type { ConfirmJobCompletion } from '../../../application/use-cases/jobs/ConfirmJobCompletion.js';
import type { GetPilotMetrics } from '../../../application/use-cases/metrics/GetPilotMetrics.js';
import type { GetProviderProfile } from '../../../application/use-cases/providers/GetProviderProfile.js';
import type { CreateReview } from '../../../application/use-cases/reviews/CreateReview.js';
import type { ServiceCategory } from '../../../domain/value-objects/ServiceCategory.js';
import { requireAuth, type AuthenticatedRequest } from '../middlewares/authMiddleware.js';
import { createReviewSchema } from '../validators/marketplaceValidators.js';

export interface EngagementRouterDeps {
  confirmCompletion: ConfirmJobCompletion;
  createReview: CreateReview;
  getProviderProfile: GetProviderProfile;
  getProviderContact: (id: string) => { phone: string | null; photo: string | null } | undefined;
  getPilotMetrics: GetPilotMetrics;
  jwtSecret: string;
}

/** Builds HTTP routes for job completion, reviews, providers, and pilot metrics. */
export function createEngagementRouter(deps: EngagementRouterDeps): Router {
  const router = Router();
  const auth = requireAuth(deps.jwtSecret);

  router.post('/jobs/:assignmentId/complete', auth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const updated = await deps.confirmCompletion.execute({
        assignmentId: String(req.params.assignmentId),
        clientId: req.user!.sub
      });
      res.json({ data: updated });
    } catch (err) {
      next(err);
    }
  });

  router.post('/jobs/:assignmentId/reviews', auth, async (req: AuthenticatedRequest, res, next) => {
    try {
      const body = createReviewSchema.parse(req.body);
      const review = await deps.createReview.execute({
        ...body,
        assignmentId: String(req.params.assignmentId),
        clientId: req.user!.sub,
        clientName: req.user!.name
      });
      res.status(201).json({ data: review });
    } catch (err) {
      next(err);
    }
  });

  router.get('/providers/:id', async (req, res, next) => {
    try {
      const category = req.query.category as ServiceCategory | undefined;
      const id = String(req.params.id);
      const profile = await deps.getProviderProfile.execute(id, category);
      const contact = (req as AuthenticatedRequest).user ? deps.getProviderContact(id) : undefined;
      res.json({ data: { ...profile, contact } });
    } catch (err) {
      next(err);
    }
  });

  router.get('/metrics/pilot', async (_req, res, next) => {
    try {
      res.json({ data: await deps.getPilotMetrics.execute() });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
