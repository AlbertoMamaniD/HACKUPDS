import type { EnrichedQuoteDto } from '../../dtos/MarketplaceDtos.js';
import type { JobRepository, ReviewRepository } from '../../ports/JobReviewRepository.js';
import type { QuoteRepository } from '../../ports/QuoteRepository.js';
import type { RequestRepository } from '../../ports/RequestRepository.js';
import type { UserRepository } from '../../ports/UserRepository.js';
import type { JobAssignment } from '../../../domain/entities/JobAssignment.js';
import type { ServiceRequest } from '../../../domain/entities/ServiceRequest.js';
import { NotFoundError } from '../../../domain/errors/DomainError.js';
import { buildProviderSummary } from '../providers/buildProviderSummary.js';

export interface RequestDetailResult {
  request: ServiceRequest;
  quotes: EnrichedQuoteDto[];
  assignments: JobAssignment[];
}

/** Fetches request detail, category-relevant provider quotes, and active assignments. */
export class GetRequestDetail {
  constructor(
    private readonly requests: RequestRepository,
    private readonly quotes: QuoteRepository,
    private readonly jobs: JobRepository,
    private readonly users: UserRepository,
    private readonly reviews: ReviewRepository
  ) {}

  async execute(requestId: string): Promise<RequestDetailResult> {
    const request = await this.requests.findById(requestId);
    if (!request) throw new NotFoundError('Solicitud no encontrada.');
    const [rawQuotes, assignments] = await Promise.all([
      this.quotes.listByRequestId(requestId),
      this.jobs.listByRequestId(requestId)
    ]);
    const quotes = await Promise.all(
      rawQuotes.map(async (quote) => {
        const categories = request.tasks.filter((t) => quote.taskIds.includes(t.id)).map((t) => t.category);
        const [profile, user, allReviews, completed] = await Promise.all([
          this.users.findProviderProfile(quote.providerId),
          this.users.findById(quote.providerId),
          this.reviews.listByProviderId(quote.providerId),
          this.reviews.countCompletedByProviderCategory(quote.providerId)
        ]);
        const fallback = profile ?? {
          userId: quote.providerId, displayName: user?.name ?? 'Prestador', headline: 'Servicios puntuales',
          bio: '', zone: request.zone, categories: [], responseTimeMinutes: 30
        };
        const enrichedProfile = { ...fallback, avatarInitials: user?.avatarInitials, avatarUrl: user?.avatarUrl };
        return { ...quote, provider: buildProviderSummary(enrichedProfile, allReviews, completed, categories) };
      })
    );
    return { request, quotes, assignments };
  }
}
