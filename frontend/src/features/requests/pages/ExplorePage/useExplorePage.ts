import { useMemo, useState } from 'react';
import type { ServiceCategory } from '@/core/domain/types';
import { useRequestsList } from '../../hooks/useRequestsQueries';

/** Manages category and text search filters for the Explore view. */
export function useExplorePage() {
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategory | undefined>(undefined);
  const [searchTerm, setSearchTerm] = useState('');
  const query = useRequestsList(selectedCategory);

  const requests = useMemo(() => {
    const list = query.data ?? [];
    const term = searchTerm.trim().toLowerCase();
    if (!term) return list;
    return list.filter(
      (r) =>
        r.title.toLowerCase().includes(term) ||
        r.description.toLowerCase().includes(term) ||
        r.zone.toLowerCase().includes(term) ||
        r.tasks.some((t) => t.title.toLowerCase().includes(term))
    );
  }, [query.data, searchTerm]);

  return {
    selectedCategory,
    setSelectedCategory,
    searchTerm,
    setSearchTerm,
    requests,
    isLoading: query.isLoading,
    error: query.error instanceof Error ? query.error.message : null,
    refetch: () => void query.refetch()
  };
}
