import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { DomainError, OverlappingTaskError } from '../../../domain/errors/DomainError.js';

/** Maps domain and validation errors to uniform JSON error responses. */
export function createErrorHandler(onUnexpected?: (err: unknown) => void) {
  return (err: unknown, _req: Request, res: Response, _next: NextFunction): void => {
    if (err instanceof OverlappingTaskError) {
      res.status(err.statusCode).json({
        error: { code: err.code, message: err.message, details: { overlappingTaskIds: err.overlappingTaskIds } }
      });
      return;
    }
    if (err instanceof DomainError) {
      res.status(err.statusCode).json({ error: { code: err.code, message: err.message } });
      return;
    }
    if (err instanceof ZodError) {
      res.status(422).json({
        error: {
          code: 'INVALID_INPUT',
          message: 'Datos de entrada inválidos.',
          details: err.issues.map((i) => ({ path: i.path.join('.'), message: i.message }))
        }
      });
      return;
    }
    onUnexpected?.(err);
    res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Error interno del servidor.' } });
  };
}
