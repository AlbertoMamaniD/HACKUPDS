import { useState } from 'react';
import { SERVICE_CATEGORIES, TARIJA_ZONES, type ServiceCategory, type ServiceZone } from '@/core/domain/types';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useRequestsList } from '@/features/requests/hooks/useRequestsQueries';

/** Filters open requests for providers by Tarija zone and trade category. */
export function useProviderBoardPage() {
  const { currentUser } = useAuth();
  const [zoneFilter, setZoneFilter] = useState<ServiceZone | 'ALL'>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<ServiceCategory | 'ALL'>('ALL');
  const query = useRequestsList(categoryFilter === 'ALL' ? undefined : categoryFilter);

  const openRequests = (query.data ?? []).filter((r) => {
    if (r.status === 'COMPLETED' || r.status === 'ASSIGNED') return false;
    if (zoneFilter !== 'ALL' && r.zone !== zoneFilter) return false;
    return true;
  });

  return {
    currentUser,
    zoneFilter,
    setZoneFilter,
    categoryFilter,
    setCategoryFilter,
    categories: SERVICE_CATEGORIES,
    zones: TARIJA_ZONES,
    requests: openRequests,
    isLoading: query.isLoading,
    error: query.error instanceof Error ? query.error.message : null,
    refetch: () => void query.refetch()
  };
}
