import type { DatabaseSync } from 'node:sqlite';
import { Router } from 'express';
import { z } from 'zod';
import { ForbiddenError, NotFoundError } from '../../../domain/errors/DomainError.js';
import { SERVICE_CATEGORIES, TARIJA_ZONES } from '../../../domain/value-objects/ServiceCategory.js';
import { requireAuth, type AuthenticatedRequest } from '../middlewares/authMiddleware.js';

const filters = z.object({
  category: z.enum(SERVICE_CATEGORIES).optional(),
  sort: z.enum(['rating', 'completed']).default('rating')
});
const servicesInput = z.object({
  headline: z.string().trim().min(8).max(90),
  bio: z.string().trim().min(12).max(500),
  zone: z.enum(TARIJA_ZONES),
  categories: z.array(z.enum(SERVICE_CATEGORIES)).min(1).max(SERVICE_CATEGORIES.length)
});

export function createDirectoryRouter(db: DatabaseSync, secret: string, demoEnabled: boolean) {
  const router = Router();
  const auth = requireAuth(secret);
  router.get('/directory', auth, (req, res) => {
    const { category, sort } = filters.parse(req.query);
    const area = category ?? null;
    const workers = db.prepare(`
      SELECT p.user_id AS userId, p.display_name AS name, p.headline, p.bio, p.zone,
        p.categories_json AS categoriesJson, r.phone, r.photo, u.avatar_initials AS initials,
        (b.provider_id IS NOT NULL AND b.expires_at > ?) AS sponsored,
        (r.user_id IS NULL) AS demo,
        (SELECT AVG(rating) FROM reviews WHERE provider_id = p.user_id
          AND (? IS NULL OR category = ?)) AS rating,
        (SELECT COUNT(*) FROM job_assignments j WHERE j.provider_id = p.user_id
          AND j.status = 'COMPLETED' AND (? IS NULL OR EXISTS (
            SELECT 1 FROM request_tasks t JOIN json_each(j.task_ids_json) a ON a.value = t.id
            WHERE t.category = ?
          ))) AS completed
      FROM provider_profiles p JOIN users u ON u.id = p.user_id
      LEFT JOIN registered_accounts r ON r.user_id = p.user_id
      LEFT JOIN demo_boosts b ON b.provider_id = p.user_id
      WHERE (? OR r.user_id IS NOT NULL) AND
        (? IS NULL OR EXISTS (SELECT 1 FROM json_each(p.categories_json) WHERE value = ?))
    `).all(new Date().toISOString(), area, area, area, area, Number(demoEnabled), area, area)
      .map(({ categoriesJson, ...row }) => ({
        ...row, name: String(row.name), categories: JSON.parse(String(categoriesJson)),
        rating: row.rating === null ? null : Number(row.rating),
        completed: Number(row.completed), sponsored: Boolean(row.sponsored), demo: Boolean(row.demo)
      }));
    workers.sort((a, b) => Number(b.sponsored) - Number(a.sponsored)
      || (sort === 'completed' ? b.completed - a.completed : 0)
      || (b.rating ?? 0) - (a.rating ?? 0)
      || b.completed - a.completed
      || String(a.name).localeCompare(String(b.name), 'es'));
    res.json({ data: workers });
  });

  router.put('/workers/me/services', auth, (req: AuthenticatedRequest, res) => {
    const { sub, role } = req.user!;
    if (role !== 'PROVIDER') throw new ForbiddenError('Entra como trabajador para registrar tus servicios.');
    const { headline, bio, zone, categories } = servicesInput.parse(req.body);
    const user = db.prepare(`
      SELECT u.name, r.phone, r.user_id AS registered FROM users u
      LEFT JOIN registered_accounts r ON r.user_id = u.id WHERE u.id = ?
    `).get(sub);
    if (!user) throw new NotFoundError('Cuenta no encontrada.');
    if (user.registered && !user.phone) throw new ForbiddenError('Completa tu registro primero.');
    db.prepare(`
      INSERT INTO provider_profiles (user_id, display_name, headline, bio, zone, categories_json, response_time_minutes)
      VALUES (?, ?, ?, ?, ?, ?, 0)
      ON CONFLICT(user_id) DO UPDATE SET display_name = excluded.display_name, headline = excluded.headline,
        bio = excluded.bio, zone = excluded.zone, categories_json = excluded.categories_json
    `).run(sub, user.name!, headline, bio, zone, JSON.stringify([...new Set(categories)]));
    res.json({ data: null });
  });

  router.post('/workers/me/demo-boost', auth, (req: AuthenticatedRequest, res) => {
    const { sub, role } = req.user!;
    const profile = db.prepare(`
      SELECT p.user_id FROM provider_profiles p LEFT JOIN registered_accounts r ON r.user_id = p.user_id
      WHERE p.user_id = ? AND r.user_id IS NULL
    `).get(sub);
    if (!demoEnabled || role !== 'PROVIDER' || !profile) {
      throw new ForbiddenError('El boost de prueba está disponible para cuentas demo de trabajador.');
    }
    const expiresAt = new Date(Date.now() + 86_400_000).toISOString();
    db.prepare(`
      INSERT INTO demo_boosts (provider_id, expires_at) VALUES (?, ?)
      ON CONFLICT(provider_id) DO UPDATE SET expires_at = excluded.expires_at
    `).run(sub, expiresAt);
    res.json({ data: { expiresAt } });
  });
  return router;
}
