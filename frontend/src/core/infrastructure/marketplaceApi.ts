import type {
  EnrichedQuote,
  JobAssignment,
  PilotMetricsSummary,
  ProviderProfileDetail,
  RequestDetail,
  Review
} from '../domain/marketplaceTypes';
import type { DemoUser, PriceType, QuoteBreakdown, ServiceCategory, ServiceRequest, ServiceZone } from '../domain/types';
import { apiFetch } from './httpClient';

export interface CreateRequestPayload {
  title: string;
  description: string;
  category: ServiceCategory;
  zone: ServiceZone;
  isRemote: boolean;
  exactAddress?: string;
  preferredSchedule: string;
  budgetBs?: number;
  tasks?: Array<{ title: string; category: ServiceCategory }>;
}

export interface SubmitQuotePayload {
  taskIds: string[];
  totalBs: number;
  priceType: PriceType;
  availabilityText: string;
  includedSummary: string;
  includedTags: string[];
  breakdown?: QuoteBreakdown;
  deliverableNote?: string;
}

export const marketplaceApi = {
  listDemoAccounts: () => apiFetch<DemoUser[]>('/api/v1/auth/demo-accounts'),
  switchAccount: (userId: string) =>
    apiFetch<{ user: DemoUser; token: string }>('/api/v1/auth/switch', {
      method: 'POST',
      body: JSON.stringify({ userId })
    }),
  updateMyAvatar: (dataUri: string) =>
    apiFetch<{ user: DemoUser; storageProvider: 'cloudinary' | 'local-fallback' }>('/api/v1/auth/me/avatar', {
      method: 'PUT',
      body: JSON.stringify({ dataUri })
    }),
  listRequests: (category?: ServiceCategory) => {
    const query = category ? `?category=${encodeURIComponent(category)}` : '';
    return apiFetch<ServiceRequest[]>(`/api/v1/requests${query}`);
  },
  getRequestDetail: (id: string) => apiFetch<RequestDetail>(`/api/v1/requests/${id}`),
  createRequest: (body: CreateRequestPayload) =>
    apiFetch<ServiceRequest>('/api/v1/requests', { method: 'POST', body: JSON.stringify(body) }),
  submitQuote: (requestId: string, body: SubmitQuotePayload) =>
    apiFetch<EnrichedQuote>(`/api/v1/requests/${requestId}/quotes`, { method: 'POST', body: JSON.stringify(body) }),
  acceptQuotes: (requestId: string, quoteIds: string[]) =>
    apiFetch<JobAssignment[]>(`/api/v1/requests/${requestId}/accept-quotes`, {
      method: 'POST',
      body: JSON.stringify({ quoteIds })
    }),
  confirmCompletion: (assignmentId: string) =>
    apiFetch<JobAssignment>(`/api/v1/jobs/${assignmentId}/complete`, { method: 'POST' }),
  createReview: (assignmentId: string, body: { rating: number; comment: string; category?: ServiceCategory }) =>
    apiFetch<Review>(`/api/v1/jobs/${assignmentId}/reviews`, { method: 'POST', body: JSON.stringify(body) }),
  getProviderProfile: (providerId: string, category?: ServiceCategory) => {
    const query = category ? `?category=${encodeURIComponent(category)}` : '';
    return apiFetch<ProviderProfileDetail>(`/api/v1/providers/${providerId}${query}`);
  },
  getPilotMetrics: () => apiFetch<PilotMetricsSummary>('/api/v1/metrics/pilot')
};
