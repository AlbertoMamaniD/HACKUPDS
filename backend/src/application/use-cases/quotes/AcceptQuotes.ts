import crypto from 'node:crypto';
import type { JobRepository } from '../../ports/JobReviewRepository.js';
import type { PilotMetricRepository } from '../../ports/PilotMetricRepository.js';
import type { QuoteRepository } from '../../ports/QuoteRepository.js';
import type { RequestRepository } from '../../ports/RequestRepository.js';
import type { JobAssignment } from '../../../domain/entities/JobAssignment.js';
import { assertNoOverlappingTasks } from '../../../domain/entities/Quote.js';
import { ForbiddenError, NotFoundError } from '../../../domain/errors/DomainError.js';
import { buildAcceptancePlan } from './buildAcceptancePlan.js';

export interface AcceptQuotesInput {
  requestId: string;
  clientId: string;
  quoteIds: string[];
}

/** Accepts an integral quote or non-overlapping combination of partial quotes. */
export class AcceptQuotes {
  constructor(
    private readonly requests: RequestRepository,
    private readonly quotes: QuoteRepository,
    private readonly jobs: JobRepository,
    private readonly metrics: PilotMetricRepository
  ) {}

  async execute(input: AcceptQuotesInput): Promise<JobAssignment[]> {
    const request = await this.requests.findById(input.requestId);
    if (!request) throw new NotFoundError('Solicitud no encontrada.');
    if (request.clientId !== input.clientId) {
      throw new ForbiddenError('Solo el cliente propietario puede elegir ofertas.');
    }
    const allQuotes = await this.quotes.listByRequestId(request.id);
    const quoteMap = new Map(allQuotes.map((q) => [q.id, q]));
    const selected = [...new Set(input.quoteIds)].map((id) => {
      const q = quoteMap.get(id);
      if (!q || q.status !== 'PENDING') throw new NotFoundError('Cotización no disponible.');
      return q;
    });
    const assigned = new Set(request.tasks.filter((t) => t.status !== 'PENDING').map((t) => t.id));
    assertNoOverlappingTasks(selected, assigned);
    const now = new Date().toISOString();
    const plan = buildAcceptancePlan(request, selected, allQuotes, now);
    const created = await Promise.all(plan.assignments.map((a) => this.jobs.create(a)));
    await this.quotes.updateStatuses(plan.quoteUpdates);
    await this.requests.updateStatus(request.id, plan.nextStatus, plan.taskUpdates);
    if (request.tasks.length > 1 && plan.nextStatus === 'ASSIGNED') {
      const isIntegral = selected.length === 1 && selected[0]?.scope === 'INTEGRAL';
      await this.metrics.record({
        id: crypto.randomUUID(),
        eventType: isIntegral ? 'REQUEST_HIRED_INTEGRAL' : 'REQUEST_HIRED_COMBINED',
        requestId: request.id,
        createdAt: now
      });
    }
    return created;
  }
}
