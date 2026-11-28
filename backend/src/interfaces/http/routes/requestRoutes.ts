import { Router } from 'express';
import type { CreateServiceRequest } from '../../../application/use-cases/requests/CreateServiceRequest.js';
import type { GetRequestDetail } from '../../../application/use-cases/requests/GetRequestDetail.js';
import type { ListRequests } from '../../../application/use-cases/requests/ListRequests.js';
import { ForbiddenError } from '../../../domain/errors/DomainError.js';
import type { RequestStatus } from '../../../domain/entities/ServiceRequest.js';
import type { ServiceCategory, ServiceZone } from '../../../domain/value-objects/ServiceCategory.js';
import { requireAuth, type AuthenticatedRequest } from '../middlewares/authMiddleware.js';
import { presentServiceRequest } from '../presenters/requestPresenter.js';
import { createRequestSchema } from '../validators/marketplaceValidators.js';

export interface RequestRouterDeps {
  listRequests: ListRequests;
  getRequestDetail: GetRequestDetail;
  createRequest: CreateServiceRequest;
  jwtSecret: string;
}

/** Builds HTTP routes for service requests. */
export function createRequestRouter(deps: RequestRouterDeps): Router {
  const router = Router();

  router.get('/', async (req, res, next) => {
    try {
      const { category, zone, status } = req.query as Record<string, string | undefined>;
      const list = await deps.listRequests.execute({
        category: category as ServiceCategory | undefined,
        zone: zone as ServiceZone | undefined,
        status: status as RequestStatus | undefined
      });
      const viewerId = (req as AuthenticatedRequest).user?.sub;
      res.json({ data: list.map((item) => presentServiceRequest(item, viewerId)) });
    } catch (err) {
      next(err);
    }
  });

  router.get('/:id', async (req, res, next) => {
    try {
      const detail = await deps.getRequestDetail.execute(String(req.params.id));
      const viewerId = (req as AuthenticatedRequest).user?.sub;
      res.json({
        data: {
          ...detail,
          request: presentServiceRequest(detail.request, viewerId, detail.assignments)
        }
      });
    } catch (err) {
      next(err);
    }
  });

  router.post('/', requireAuth(deps.jwtSecret), async (req: AuthenticatedRequest, res, next) => {
    try {
      if (req.user!.role !== 'CLIENT') throw new ForbiddenError('Entra como empleador para publicar una solicitud.');
      const body = createRequestSchema.parse(req.body);
      const created = await deps.createRequest.execute({
        ...body,
        clientId: req.user!.sub,
        clientName: req.user!.name
      });
      res.status(201).json({ data: presentServiceRequest(created, req.user!.sub) });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
