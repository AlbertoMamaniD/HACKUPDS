/** Base class for domain errors mapped to HTTP status codes. */
export class DomainError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly statusCode: number = 400
  ) {
    super(message);
    this.name = new.target.name;
  }
}

export class ValidationError extends DomainError {
  constructor(message: string) {
    super('VALIDATION_ERROR', message, 400);
  }
}

export class UnauthorizedError extends DomainError {
  constructor(message = 'No autenticado') {
    super('UNAUTHORIZED', message, 401);
  }
}

export class ForbiddenError extends DomainError {
  constructor(message = 'No tienes permiso para realizar esta acción') {
    super('FORBIDDEN', message, 403);
  }
}

export class NotFoundError extends DomainError {
  constructor(message = 'Recurso no encontrado') {
    super('NOT_FOUND', message, 404);
  }
}

export class ConflictError extends DomainError {
  constructor(message: string, code = 'CONFLICT') {
    super(code, message, 409);
  }
}

/** Raised when two selected quotes cover the same request task. */
export class OverlappingTaskError extends ConflictError {
  constructor(public readonly overlappingTaskIds: string[]) {
    super(
      'No puedes aceptar dos ofertas que cubran la misma tarea.',
      'OVERLAPPING_TASK'
    );
  }
}
