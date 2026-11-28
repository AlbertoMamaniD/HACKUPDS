import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import type { AccountRole } from '../../../domain/entities/User.js';
import { UnauthorizedError } from '../../../domain/errors/DomainError.js';

export interface AuthClaims {
  sub: string;
  name: string;
  role: AccountRole;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthClaims;
}

/** Signs a short-lived session JWT for an authenticated or demo user. */
export function signAuthToken(claims: AuthClaims, secret: string): string {
  return jwt.sign(claims, secret, { expiresIn: '24h' });
}

function extractClaims(req: Request, secret: string): AuthClaims | undefined {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) return undefined;
  const token = header.slice('Bearer '.length).trim();
  const decoded = jwt.verify(token, secret) as Partial<AuthClaims>;
  if (!decoded.sub || !decoded.name || !decoded.role) return undefined;
  return { sub: decoded.sub, name: decoded.name, role: decoded.role };
}

/** Populates req.user when a valid Bearer token is present without rejecting guests. */
export function optionalAuth(secret: string) {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction): void => {
    try {
      req.user = extractClaims(req, secret);
    } catch {
      req.user = undefined;
    }
    next();
  };
}

/** Requires a valid Bearer token on protected mutations. */
export function requireAuth(secret: string) {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction): void => {
    try {
      const claims = extractClaims(req, secret);
      if (!claims) return next(new UnauthorizedError('Inicia sesión o selecciona una cuenta demo.'));
      req.user = claims;
      next();
    } catch {
      next(new UnauthorizedError('Sesión inválida o expirada.'));
    }
  };
}
