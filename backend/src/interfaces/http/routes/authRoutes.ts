import { Router } from 'express';
import { z } from 'zod';
import type { DemoAuthUseCases } from '../../../application/use-cases/auth/DemoAuthUseCases.js';
import type { UpdateUserAvatar } from '../../../application/use-cases/auth/UpdateUserAvatar.js';
import { requireAuth, signAuthToken, type AuthenticatedRequest } from '../middlewares/authMiddleware.js';

const switchSchema = z.object({ userId: z.string().min(1) });
const avatarSchema = z.object({ dataUri: z.string().min(20) });

/** Builds authentication, demo account, and profile avatar routes. */
export function createAuthRouter(
  authUseCases: DemoAuthUseCases,
  updateAvatar: UpdateUserAvatar,
  storageProvider: 'cloudinary' | 'local-fallback',
  jwtSecret: string
): Router {
  const router = Router();

  router.get('/demo-accounts', async (_req, res, next) => {
    try {
      res.json({ data: await authUseCases.listAccounts() });
    } catch (err) {
      next(err);
    }
  });

  router.post('/switch', async (req, res, next) => {
    try {
      const { userId } = switchSchema.parse(req.body);
      const user = await authUseCases.switchAccount(userId);
      const token = signAuthToken({ sub: user.id, name: user.name, role: user.role }, jwtSecret);
      res.json({ data: { user, token } });
    } catch (err) {
      next(err);
    }
  });

  router.get('/storage-status', (_req, res) => {
    res.json({ data: { provider: storageProvider } });
  });

  router.put('/me/avatar', requireAuth(jwtSecret), async (req: AuthenticatedRequest, res, next) => {
    try {
      const { dataUri } = avatarSchema.parse(req.body);
      const result = await updateAvatar.execute(req.user!.sub, dataUri);
      res.json({ data: result });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
