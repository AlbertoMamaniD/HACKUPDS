import type { PriceType, QuoteBreakdown } from '../../domain/value-objects/PriceType.js';
import type { ServiceCategory, ServiceZone } from '../../domain/value-objects/ServiceCategory.js';
import type { Quote } from '../../domain/entities/Quote.js';
import type { Review } from '../../domain/entities/JobAssignment.js';

export interface CreateRequestInput {
  clientId: string;
  clientName: string;
  title: string;
  description: string;
  category: ServiceCategory;
  zone: ServiceZone;
  isRemote: boolean;
  exactAddress?: string;
  preferredSchedule: string;
  budgetBs?: number;
  photoUrls?: string[];
  tasks?: Array<{ title: string; category: ServiceCategory }>;
}

export interface SubmitQuoteInput {
  requestId: string;
  providerId: string;
  taskIds: string[];
  totalBs: number;
  priceType: PriceType;
  availabilityText: string;
  includedSummary: string;
  includedTags: string[];
  breakdown?: QuoteBreakdown;
  deliverableNote?: string;
}

export interface ProviderSummaryDto {
  userId: string;
  displayName: string;
  headline: string;
  zone: ServiceZone;
  badgeLabel?: string;
  avatarInitials: string;
  avatarUrl?: string;
  relevantRating: number | null;
  relevantReviewCount: number;
  relevantCompletedCount: number;
  overallRating: number | null;
  overallReviewCount: number;
  relevantReviews: Review[];
}

export interface EnrichedQuoteDto extends Quote {
  provider: ProviderSummaryDto;
}
