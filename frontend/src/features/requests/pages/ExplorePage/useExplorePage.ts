import { useState } from 'react';
import type { ServiceCategory } from '@/core/domain/types';
import { useRequestsList } from '../../hooks/useRequestsQueries';

/** Manages category filter and fetches open requests for the Explore view. */
export function useExplorePage() {
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategory | undefined>(undefined);
  const query = useRequestsList(selectedCategory);
  return {
    selectedCategory,
    setSelectedCategory,
    requests: query.data ?? [],
    isLoading: query.isLoading,
    error: query.error instanceof Error ? query.error.message : null,
    refetch: () => void query.refetch()
  };
}
