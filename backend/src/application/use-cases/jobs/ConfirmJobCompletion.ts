import type { JobRepository } from '../../ports/JobReviewRepository.js';
import type { RequestRepository } from '../../ports/RequestRepository.js';
import type { JobAssignment } from '../../../domain/entities/JobAssignment.js';
import { ConflictError, ForbiddenError, NotFoundError } from '../../../domain/errors/DomainError.js';

export interface ConfirmCompletionInput {
  assignmentId: string;
  clientId: string;
}

/** Confirms that an assigned job has been completed by the provider. */
export class ConfirmJobCompletion {
  constructor(
    private readonly jobs: JobRepository,
    private readonly requests: RequestRepository
  ) {}

  async execute(input: ConfirmCompletionInput): Promise<JobAssignment> {
    const assignment = await this.jobs.findById(input.assignmentId);
    if (!assignment) throw new NotFoundError('Trabajo asignado no encontrado.');
    if (assignment.clientId !== input.clientId) {
      throw new ForbiddenError('Solo el cliente propietario puede confirmar la finalización.');
    }
    if (assignment.status === 'COMPLETED') {
      throw new ConflictError('Este trabajo ya fue marcado como completado.');
    }
    const completedAt = new Date().toISOString();
    const updated = await this.jobs.markCompleted(assignment.id, completedAt);
    const request = await this.requests.findById(assignment.requestId);
    if (request) {
      const completedSet = new Set(assignment.taskIds);
      const taskUpdates = request.tasks
        .filter((t) => completedSet.has(t.id))
        .map((t) => ({ taskId: t.id, status: 'COMPLETED' as const, assignedQuoteId: t.assignedQuoteId }));
      const allDone = request.tasks.every((t) => completedSet.has(t.id) || t.status === 'COMPLETED');
      await this.requests.updateStatus(request.id, allDone ? 'COMPLETED' : request.status, taskUpdates);
    }
    return updated;
  }
}
