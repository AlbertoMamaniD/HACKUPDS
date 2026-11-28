import type { PriceType, QuoteBreakdown, ServiceCategory, ServiceRequest, ServiceZone } from './types';

export interface Review {
  id: string;
  assignmentId: string;
  requestId: string;
  providerId: string;
  clientId: string;
  clientName: string;
  category: ServiceCategory;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface ProviderSummary {
  userId: string;
  displayName: string;
  headline: string;
  zone: ServiceZone;
  badgeLabel?: string;
  avatarInitials?: string;
  avatarUrl?: string;
  relevantRating: number | null;
  relevantReviewCount: number;
  relevantCompletedCount: number;
  overallRating: number | null;
  overallReviewCount: number;
  relevantReviews: Review[];
}

export interface EnrichedQuote {
  id: string;
  requestId: string;
  providerId: string;
  taskIds: string[];
  scope: 'INTEGRAL' | 'PARTIAL';
  totalBs: number;
  priceType: PriceType;
  availabilityText: string;
  includedSummary: string;
  includedTags: string[];
  breakdown?: QuoteBreakdown;
  deliverableNote?: string;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
  createdAt: string;
  provider: ProviderSummary;
}

export interface JobAssignment {
  id: string;
  requestId: string;
  quoteId: string;
  providerId: string;
  clientId: string;
  taskIds: string[];
  totalBs: number;
  status: 'ACTIVE' | 'COMPLETED';
  createdAt: string;
  completedAt?: string;
}

export interface RequestDetail {
  request: ServiceRequest;
  quotes: EnrichedQuote[];
  assignments: JobAssignment[];
}

export interface ProviderProfileDetail {
  profile: {
    userId: string;
    displayName: string;
    headline: string;
    bio: string;
    zone: ServiceZone;
    categories: ServiceCategory[];
    badgeLabel?: string;
    avatarInitials?: string;
    avatarUrl?: string;
    responseTimeMinutes: number;
  };
  focusCategory?: ServiceCategory;
  prioritizedReviews: Review[];
  otherReviews: Review[];
  completedByCategory: Record<ServiceCategory, number>;
  overallRating: number | null;
}

export interface PilotMetricsSummary {
  totalRequests: number;
  averageTimeToFirstQuoteMinutes: number | null;
  requestsWithTwoOrMoreQuotesPct: number;
  hiredRequestsPct: number;
  multiTaskIntegralHires: number;
  multiTaskCombinedHires: number;
}
