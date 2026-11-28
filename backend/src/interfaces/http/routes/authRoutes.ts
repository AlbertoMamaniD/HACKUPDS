import { Router } from 'express';
import { z } from 'zod';
import type { DemoAuthUseCases } from '../../../application/use-cases/auth/DemoAuthUseCases.js';
import { signAuthToken } from '../middlewares/authMiddleware.js';

const switchSchema = z.object({ userId: z.string().min(1) });

/** Builds authentication and Tarija demo account routes. */
export function createAuthRouter(authUseCases: DemoAuthUseCases, jwtSecret: string, enabled = true): Router {
  const router = Router();

  if (!enabled) return router;

  router.get('/demo-accounts', async (_req, res, next) => {
    try {
      const accounts = await authUseCases.listAccounts();
      res.json({ data: accounts });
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

  return router;
}
