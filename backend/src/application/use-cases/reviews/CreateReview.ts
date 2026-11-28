import crypto from 'node:crypto';
import type { JobRepository, ReviewRepository } from '../../ports/JobReviewRepository.js';
import type { RequestRepository } from '../../ports/RequestRepository.js';
import type { Review } from '../../../domain/entities/JobAssignment.js';
import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from '../../../domain/errors/DomainError.js';
import type { ServiceCategory } from '../../../domain/value-objects/ServiceCategory.js';

export interface CreateReviewInput {
  assignmentId: string;
  clientId: string;
  clientName: string;
  rating: number;
  comment: string;
  category?: ServiceCategory;
}

/** Records a client review linked to a completed job assignment and its trade category. */
export class CreateReview {
  constructor(
    private readonly jobs: JobRepository,
    private readonly requests: RequestRepository,
    private readonly reviews: ReviewRepository
  ) {}

  async execute(input: CreateReviewInput): Promise<Review> {
    if (input.rating < 1 || input.rating > 5 || !Number.isInteger(input.rating)) {
      throw new ValidationError('La calificación debe ser un entero entre 1 y 5.');
    }
    const assignment = await this.jobs.findById(input.assignmentId);
    if (!assignment) throw new NotFoundError('Trabajo asignado no encontrado.');
    if (assignment.clientId !== input.clientId) {
      throw new ForbiddenError('Solo el cliente puede calificar este trabajo.');
    }
    if (assignment.status !== 'COMPLETED') {
      throw new ConflictError('Debes confirmar que el trabajo se realizó antes de calificar.');
    }
    const existing = await this.reviews.findByAssignmentId(assignment.id);
    if (existing) throw new ConflictError('Ya registraste una reseña para este trabajo.');
    const request = await this.requests.findById(assignment.requestId);
    const taskCategory = request?.tasks.find((t) => assignment.taskIds.includes(t.id))?.category;
    const category = input.category ?? taskCategory ?? request?.category ?? 'other';
    return this.reviews.create({
      id: crypto.randomUUID(),
      assignmentId: assignment.id,
      requestId: assignment.requestId,
      providerId: assignment.providerId,
      clientId: input.clientId,
      clientName: input.clientName,
      category,
      rating: input.rating,
      comment: input.comment.trim(),
      createdAt: new Date().toISOString()
    });
  }
}
