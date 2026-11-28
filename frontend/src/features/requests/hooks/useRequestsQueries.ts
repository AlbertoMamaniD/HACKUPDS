import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ServiceCategory } from '@/core/domain/types';
import {
  marketplaceApi,
  type CreateRequestPayload,
  type SubmitQuotePayload
} from '@/core/infrastructure/marketplaceApi';

export function useRequestsList(category?: ServiceCategory) {
  return useQuery({
    queryKey: ['requests', category ?? 'all'],
    queryFn: () => marketplaceApi.listRequests(category)
  });
}

export function useRequestDetail(requestId: string) {
  return useQuery({
    queryKey: ['request', requestId],
    queryFn: () => marketplaceApi.getRequestDetail(requestId),
    enabled: Boolean(requestId)
  });
}

export function useCreateRequest() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateRequestPayload) => marketplaceApi.createRequest(payload),
    onSuccess: () => client.invalidateQueries({ queryKey: ['requests'] })
  });
}

export function useSubmitQuote(requestId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (payload: SubmitQuotePayload) => marketplaceApi.submitQuote(requestId, payload),
    onSuccess: () => client.invalidateQueries({ queryKey: ['request', requestId] })
  });
}

export function useAcceptQuotes(requestId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (quoteIds: string[]) => marketplaceApi.acceptQuotes(requestId, quoteIds),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ['request', requestId] });
      void client.invalidateQueries({ queryKey: ['requests'] });
      void client.invalidateQueries({ queryKey: ['pilot-metrics'] });
    }
  });
}
