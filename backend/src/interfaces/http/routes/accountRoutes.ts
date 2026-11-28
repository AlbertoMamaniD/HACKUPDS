import { createHash, createHmac, randomBytes, randomUUID } from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import { Router, type Response } from 'express';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { ConflictError, UnauthorizedError } from '../../../domain/errors/DomainError.js';
import type { AppEnv } from '../../../infrastructure/config/env.js';
import { readCookie, requireAuth, signAuthToken, type AuthenticatedRequest } from '../middlewares/authMiddleware.js';

const profileInput = z.object({
  name: z.string().trim().min(3).max(100),
  phone: z.string().trim().regex(/^(?:\+?591)?[67]\d{7}$/),
  identity: z.string().trim().toUpperCase().regex(/^\d{5,12}(?:-[0-9A-Z]{1,4})?$/),
  photo: z.string().max(480_000).regex(/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/).optional()
});
const googleUser = z.object({
  sub: z.string().min(1), email: z.string().email(), email_verified: z.literal(true), name: z.string().optional()
});
const googlePath = '/api/v1/auth/google';
const stateCookie = 'chamba_google';
const sessionCookie = 'chamba_session';

interface AccountRow {
  id: string;
  name: string;
  email: string;
  role: 'CLIENT' | 'PROVIDER';
  zone: string;
  avatarInitials: string;
  phone: string | null;
  photo: string | null;
  demo: 0 | 1;
  needsProfile: 0 | 1;
}

function initials(name: string) {
  return name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
}

export function createAccountRouter(db: DatabaseSync, env: AppEnv) {
  const router = Router();
  const demoEnabled = env.NODE_ENV !== 'production';
  const origin = env.CORS_ORIGIN.split(',')[0]!.trim();
  const redirect = new URL(env.GOOGLE_REDIRECT_URI ?? googlePath + '/callback', origin);
  const options = { httpOnly: true, sameSite: 'lax' as const, secure: redirect.protocol === 'https:' };
  const stateOptions = { ...options, path: googlePath };
  const sessionOptions = { ...options, path: '/api' };
  const enabled = Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);
  const auth = requireAuth(env.JWT_SECRET);
  const lookup = db.prepare(`
    SELECT id, name, email, role, zone, avatar_initials AS avatarInitials, phone, photo,
           (user_id IS NULL) AS demo, (user_id IS NOT NULL AND phone IS NULL) AS needsProfile
    FROM users LEFT JOIN registered_accounts ON id = user_id WHERE id = ?
  `);

  function account(id: string) {
    const row = lookup.get(id) as unknown as AccountRow | undefined;
    if (!row || (row.demo && !demoEnabled)) throw new UnauthorizedError();
    return { ...row, demo: Boolean(row.demo), needsProfile: Boolean(row.needsProfile) };
  }

  function setSession(res: Response, user: ReturnType<typeof account>) {
    const token = signAuthToken({ sub: user.id, name: user.name, role: user.role }, env.JWT_SECRET);
    res.cookie(sessionCookie, token, { ...sessionOptions, maxAge: 86_400_000 });
  }

  router.get('/options', (_req, res) => {
    const ad = env.DIRECTORY_AD_TITLE && env.DIRECTORY_AD_URL
      ? { title: env.DIRECTORY_AD_TITLE, url: env.DIRECTORY_AD_URL } : undefined;
    res.json({ data: { googleEnabled: enabled, demoEnabled, ad } });
  });
  router.get('/google', (_req, res) => {
    if (!enabled) return res.redirect(new URL('/?acceso=google', origin).href);
    const state = randomBytes(32).toString('base64url');
    const verifier = randomBytes(32).toString('base64url');
    res.cookie(stateCookie, jwt.sign({ state, verifier }, env.JWT_SECRET, {
      audience: 'chamba-google', expiresIn: '10m'
    }), { ...stateOptions, maxAge: 600_000 });
    const query = new URLSearchParams({
      client_id: env.GOOGLE_CLIENT_ID!, redirect_uri: redirect.href, response_type: 'code',
      scope: 'openid email profile', state, code_challenge_method: 'S256',
      code_challenge: createHash('sha256').update(verifier).digest('base64url')
    });
    return res.redirect('https://accounts.google.com/o/oauth2/v2/auth?' + query);
  });

  router.get('/google/callback', async (req, res) => {
    res.clearCookie(stateCookie, stateOptions);
    try {
      if (!enabled) throw new UnauthorizedError();
      const { code, state } = z.object({ code: z.string(), state: z.string() }).parse(req.query);
      const pending = jwt.verify(readCookie(req, stateCookie) ?? '', env.JWT_SECRET, {
        audience: 'chamba-google', algorithms: ['HS256']
      });
      const { state: expected, verifier } = z.object({ state: z.string(), verifier: z.string() }).parse(pending);
      if (state !== expected) throw new UnauthorizedError();
      const exchange = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST', signal: AbortSignal.timeout(8000),
        body: new URLSearchParams({
          code, code_verifier: verifier, grant_type: 'authorization_code',
          client_id: env.GOOGLE_CLIENT_ID!, client_secret: env.GOOGLE_CLIENT_SECRET!, redirect_uri: redirect.href
        })
      });
      if (!exchange.ok) throw new UnauthorizedError();
      const token = z.object({ access_token: z.string() }).parse(await exchange.json());
      const info = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
        headers: { Authorization: 'Bearer ' + token.access_token }, signal: AbortSignal.timeout(8000)
      });
      if (!info.ok) throw new UnauthorizedError();
      const user = googleUser.parse(await info.json());
      db.exec('BEGIN IMMEDIATE');
      let id: string;
      try {
        const known = db.prepare('SELECT user_id FROM registered_accounts WHERE google_subject = ?')
          .get(user.sub) as { user_id: string } | undefined;
        id = known?.user_id ?? randomUUID();
        if (!known) {
          const name = user.name?.trim().slice(0, 100) || 'Nueva cuenta';
          db.prepare(`
            INSERT INTO users (id, name, email, password_hash, role, zone, avatar_initials, created_at)
            VALUES (?, ?, ?, '', 'CLIENT', 'Central', ?, ?)
          `).run(id, name, user.email.toLowerCase(), initials(name), new Date().toISOString());
          db.prepare('INSERT INTO registered_accounts (user_id, google_subject) VALUES (?, ?)').run(id, user.sub);
        }
        db.exec('COMMIT');
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
      setSession(res, account(id));
      res.redirect(new URL('/?acceso=ok', origin).href);
    } catch {
      res.redirect(new URL('/?acceso=google', origin).href);
    }
  });

  router.get('/session', (req: AuthenticatedRequest, res) => {
    res.json({ data: req.user ? account(req.user.sub) : null });
  });
  router.post('/logout', (_req, res) => {
    res.clearCookie(sessionCookie, sessionOptions);
    res.json({ data: null });
  });
  router.put('/profile', auth, (req: AuthenticatedRequest, res) => {
    const id = req.user!.sub;
    if (!account(id).needsProfile) throw new ConflictError('Tu registro ya está completo.');
    const { name, phone, identity, photo } = profileInput.parse(req.body);
    const normalizedPhone = phone.length > 8 ? phone.slice(-8) : phone;
    const fingerprint = createHmac('sha256', env.JWT_SECRET).update('ci:' + identity).digest('hex');
    db.exec('BEGIN IMMEDIATE');
    try {
      db.prepare('UPDATE users SET name = ?, avatar_initials = ? WHERE id = ?').run(name, initials(name), id);
      db.prepare('UPDATE registered_accounts SET phone = ?, identity_fingerprint = ?, photo = ? WHERE user_id = ?')
        .run(normalizedPhone, fingerprint, photo ?? null, id);
      db.exec('COMMIT');
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
    const user = account(id);
    setSession(res, user);
    res.json({ data: user });
  });
  router.put('/role', auth, (req: AuthenticatedRequest, res) => {
    const id = req.user!.sub;
    const previous = account(id);
    if (previous.demo || previous.needsProfile) throw new ConflictError('Completa tu registro primero.');
    const { role } = z.object({ role: z.enum(['CLIENT', 'PROVIDER']) }).parse(req.body);
    db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, id);
    const user = account(id);
    setSession(res, user);
    res.json({ data: user });
  });
  return router;
}
