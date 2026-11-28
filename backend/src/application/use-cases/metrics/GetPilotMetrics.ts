import type { PilotMetricRepository } from '../../ports/PilotMetricRepository.js';
import type { QuoteRepository } from '../../ports/QuoteRepository.js';
import type { RequestRepository } from '../../ports/RequestRepository.js';
import type { PilotMetricsSummary } from '../../../domain/entities/JobAssignment.js';

/** Computes pilot evaluation metrics for the Tarija launch hypothesis. */
export class GetPilotMetrics {
  constructor(
    private readonly requests: RequestRepository,
    private readonly quotes: QuoteRepository,
    private readonly metrics: PilotMetricRepository
  ) {}

  async execute(): Promise<PilotMetricsSummary> {
    const [allRequests, events] = await Promise.all([
      this.requests.list(),
      this.metrics.listAll()
    ]);
    const totalRequests = allRequests.length;
    const quoteCounts = await Promise.all(
      allRequests.map(async (r) => (await this.quotes.listByRequestId(r.id)).length)
    );
    const withTwoOrMore = quoteCounts.filter((c) => c >= 2).length;
    const hired = allRequests.filter((r) => r.status !== 'OPEN').length;
    const firstQuoteTimes = events.filter((e) => e.eventType === 'QUOTE_SUBMITTED' && e.elapsedMinutes !== undefined);
    const avgFirstQuote = firstQuoteTimes.length
      ? Math.round(firstQuoteTimes.reduce((s, e) => s + (e.elapsedMinutes ?? 0), 0) / firstQuoteTimes.length)
      : null;
    return {
      totalRequests,
      averageTimeToFirstQuoteMinutes: avgFirstQuote,
      requestsWithTwoOrMoreQuotesPct: totalRequests ? Math.round((withTwoOrMore / totalRequests) * 100) : 0,
      hiredRequestsPct: totalRequests ? Math.round((hired / totalRequests) * 100) : 0,
      multiTaskIntegralHires: events.filter((e) => e.eventType === 'REQUEST_HIRED_INTEGRAL').length,
      multiTaskCombinedHires: events.filter((e) => e.eventType === 'REQUEST_HIRED_COMBINED').length
    };
  }
}
