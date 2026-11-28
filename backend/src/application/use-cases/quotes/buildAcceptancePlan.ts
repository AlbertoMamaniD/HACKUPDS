import crypto from 'node:crypto';
import type { JobAssignment } from '../../../domain/entities/JobAssignment.js';
import type { Quote } from '../../../domain/entities/Quote.js';
import type { RequestStatus, ServiceRequest } from '../../../domain/entities/ServiceRequest.js';

/** Builds job assignments, task updates, and quote status transitions for acceptance. */
export function buildAcceptancePlan(
  request: ServiceRequest,
  selected: Quote[],
  allQuotes: Quote[],
  now: string
) {
  const selectedIds = new Set(selected.map((q) => q.id));
  const coveredTasks = new Map<string, string>();
  const assignments: JobAssignment[] = selected.map((quote) => {
    quote.taskIds.forEach((taskId) => coveredTasks.set(taskId, quote.id));
    return {
      id: crypto.randomUUID(),
      requestId: request.id,
      quoteId: quote.id,
      providerId: quote.providerId,
      clientId: request.clientId,
      taskIds: quote.taskIds,
      totalBs: quote.totalBs,
      status: 'ACTIVE',
      createdAt: now
    };
  });
  const taskUpdates = request.tasks
    .filter((t) => coveredTasks.has(t.id))
    .map((t) => ({ taskId: t.id, status: 'ASSIGNED' as const, assignedQuoteId: coveredTasks.get(t.id) }));
  const allAssigned = request.tasks.every((t) => t.status !== 'PENDING' || coveredTasks.has(t.id));
  const nextStatus: RequestStatus = allAssigned ? 'ASSIGNED' : 'PARTIALLY_ASSIGNED';
  const quoteUpdates = allQuotes
    .filter((q) => selectedIds.has(q.id) || (q.status === 'PENDING' && q.taskIds.some((id) => coveredTasks.has(id))))
    .map((q) => ({ quoteId: q.id, status: selectedIds.has(q.id) ? ('ACCEPTED' as const) : ('REJECTED' as const) }));
  return { assignments, taskUpdates, nextStatus, quoteUpdates };
}
