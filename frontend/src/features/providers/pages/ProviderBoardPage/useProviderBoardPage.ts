import { useState } from 'react';
import { TARIJA_ZONES, type ServiceZone } from '@/core/domain/types';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useRequestsList } from '@/features/requests/hooks/useRequestsQueries';

/** Filters open requests for providers by Tarija zone or remote mode. */
export function useProviderBoardPage() {
  const { currentUser } = useAuth();
  const [zoneFilter, setZoneFilter] = useState<ServiceZone | 'ALL'>('ALL');
  const query = useRequestsList();

  const openRequests = (query.data ?? []).filter((r) => {
    if (r.status === 'COMPLETED' || r.status === 'ASSIGNED') return false;
    if (zoneFilter !== 'ALL' && r.zone !== zoneFilter) return false;
    return true;
  });

  return {
    currentUser,
    zoneFilter,
    setZoneFilter,
    zones: TARIJA_ZONES,
    requests: openRequests,
    isLoading: query.isLoading,
    error: query.error instanceof Error ? query.error.message : null,
    refetch: () => void query.refetch()
  };
}
