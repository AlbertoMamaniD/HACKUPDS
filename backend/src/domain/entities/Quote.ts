import { OverlappingTaskError, ValidationError } from '../errors/DomainError.js';
import type { PriceType, QuoteBreakdown } from '../value-objects/PriceType.js';

export type QuoteStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED';
export type CoverageScope = 'INTEGRAL' | 'PARTIAL';

export interface Quote {
  id: string;
  requestId: string;
  providerId: string;
  taskIds: string[];
  scope: CoverageScope;
  totalBs: number;
  priceType: PriceType;
  availabilityText: string;
  includedSummary: string;
  includedTags: string[];
  breakdown?: QuoteBreakdown;
  deliverableNote?: string;
  status: QuoteStatus;
  createdAt: string;
}

/** Validates that selected quotes do not cover the same task twice. */
export function assertNoOverlappingTasks(
  selectedQuotes: Quote[],
  alreadyAssignedTaskIds: Set<string>
): void {
  if (selectedQuotes.length === 0) {
    throw new ValidationError('Debes seleccionar al menos una cotización.');
  }
  const seen = new Set<string>(alreadyAssignedTaskIds);
  const overlaps: string[] = [];
  for (const quote of selectedQuotes) {
    for (const taskId of quote.taskIds) {
      if (seen.has(taskId)) overlaps.push(taskId);
      seen.add(taskId);
    }
  }
  if (overlaps.length > 0) {
    throw new OverlappingTaskError([...new Set(overlaps)]);
  }
}
