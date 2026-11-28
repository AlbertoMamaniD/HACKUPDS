import { useQuery } from '@tanstack/react-query';
import { useParams, useSearchParams } from 'react-router-dom';
import type { ServiceCategory } from '@/core/domain/types';
import { marketplaceApi } from '@/core/infrastructure/marketplaceApi';
import { useAuth } from '@/features/auth/hooks/useAuth';

/** Fetches provider profile prioritizing reviews matching the query category. */
export function useProviderProfilePage() {
  const { id = '' } = useParams();
  const { currentUser } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const category = (searchParams.get('category') as ServiceCategory | null) ?? undefined;

  const query = useQuery({
    queryKey: ['provider', id, category ?? 'all'],
    queryFn: () => marketplaceApi.getProviderProfile(id, category),
    enabled: Boolean(id)
  });

  function selectCategory(next?: ServiceCategory) {
    if (next) setSearchParams({ category: next });
    else setSearchParams({});
  }

  return {
    data: query.data,
    isOwnProfile: Boolean(currentUser && currentUser.id === id),
    category,
    selectCategory,
    isLoading: query.isLoading,
    error: query.error instanceof Error ? query.error.message : null,
    refetch: () => void query.refetch()
  };
}
