import crypto from 'node:crypto';
import type { SubmitQuoteInput } from '../../dtos/MarketplaceDtos.js';
import type { PilotMetricRepository } from '../../ports/PilotMetricRepository.js';
import type { QuoteRepository } from '../../ports/QuoteRepository.js';
import type { RequestRepository } from '../../ports/RequestRepository.js';
import type { Quote } from '../../../domain/entities/Quote.js';
import { ConflictError, NotFoundError, ValidationError } from '../../../domain/errors/DomainError.js';
import { assertValidBsAmount } from '../../../domain/value-objects/PriceType.js';

/** Submits a provider quote covering one, several, or all request tasks. */
export class SubmitQuote {
  constructor(
    private readonly requests: RequestRepository,
    private readonly quotes: QuoteRepository,
    private readonly metrics: PilotMetricRepository
  ) {}

  async execute(input: SubmitQuoteInput): Promise<Quote> {
    const request = await this.requests.findById(input.requestId);
    if (!request) throw new NotFoundError('Solicitud no encontrada.');
    if (request.clientId === input.providerId) throw new ConflictError('No puedes enviar ofertas a tu propia solicitud.');
    if (request.status === 'COMPLETED') throw new ConflictError('La solicitud ya fue completada.');
    const validIds = new Set(request.tasks.map((t) => t.id));
    const uniqueTaskIds = [...new Set(input.taskIds)];
    if (uniqueTaskIds.length === 0 || uniqueTaskIds.some((id) => !validIds.has(id))) {
      throw new ValidationError('Debes indicar tareas válidas de la solicitud.');
    }
    if (request.tasks.some((t) => uniqueTaskIds.includes(t.id) && t.status !== 'PENDING')) {
      throw new ConflictError('Una o más tareas seleccionadas ya fueron asignadas.');
    }
    const now = new Date().toISOString();
    const quote = await this.quotes.create({
      id: crypto.randomUUID(),
      requestId: request.id,
      providerId: input.providerId,
      taskIds: uniqueTaskIds,
      scope: uniqueTaskIds.length === request.tasks.length ? 'INTEGRAL' : 'PARTIAL',
      totalBs: assertValidBsAmount(input.totalBs, 'precio total'),
      priceType: input.priceType,
      availabilityText: input.availabilityText.trim(),
      includedSummary: input.includedSummary.trim(),
      includedTags: input.includedTags,
      breakdown: input.breakdown,
      deliverableNote: input.deliverableNote?.trim() || undefined,
      status: 'PENDING',
      createdAt: now
    });
    const elapsed = Math.max(1, Math.round((Date.parse(now) - Date.parse(request.createdAt)) / 60000));
    await this.metrics.record({
      id: crypto.randomUUID(),
      eventType: 'QUOTE_SUBMITTED',
      requestId: request.id,
      elapsedMinutes: elapsed,
      createdAt: now
    });
    return quote;
  }
}
