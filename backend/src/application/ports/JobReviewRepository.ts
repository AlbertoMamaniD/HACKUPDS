import type { JobAssignment, Review } from '../../domain/entities/JobAssignment.js';
import type { ServiceCategory } from '../../domain/value-objects/ServiceCategory.js';

export interface JobRepository {
  create(assignment: JobAssignment): Promise<JobAssignment>;
  findById(id: string): Promise<JobAssignment | null>;
  listByRequestId(requestId: string): Promise<JobAssignment[]>;
  markCompleted(assignmentId: string, completedAt: string): Promise<JobAssignment>;
}

export interface ReviewRepository {
  create(review: Review): Promise<Review>;
  findByAssignmentId(assignmentId: string): Promise<Review | null>;
  listByProviderId(providerId: string): Promise<Review[]>;
  countCompletedByProviderCategory(providerId: string): Promise<Record<ServiceCategory, number>>;
}
