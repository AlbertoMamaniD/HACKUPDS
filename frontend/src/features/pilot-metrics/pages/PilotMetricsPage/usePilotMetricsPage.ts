import { useQuery } from '@tanstack/react-query';
import { marketplaceApi } from '@/core/infrastructure/marketplaceApi';

/** Fetches Tarija pilot evaluation metrics. */
export function usePilotMetricsPage() {
  const query = useQuery({
    queryKey: ['pilot-metrics'],
    queryFn: () => marketplaceApi.getPilotMetrics()
  });

  return {
    metrics: query.data,
    isLoading: query.isLoading,
    error: query.error instanceof Error ? query.error.message : null,
    refetch: () => void query.refetch()
  };
}
