import { useParams } from 'react-router-dom';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useRequestDetail } from '../../hooks/useRequestsQueries';

/** Loads request detail, provider display names, and role permissions for RequestDetailPage. */
export function useRequestDetailPage() {
  const { id = '' } = useParams();
  const { currentUser } = useAuth();
  const query = useRequestDetail(id);
  const detail = query.data;

  const isOwner = Boolean(currentUser && detail && detail.request.clientId === currentUser.id);
  const isProvider = currentUser?.role === 'PROVIDER';
  const providerNames = new Map(
    (detail?.quotes ?? []).map((q) => [q.providerId, q.provider.displayName])
  );

  return {
    detail,
    isOwner,
    isProvider,
    providerNames,
    isLoading: query.isLoading,
    error: query.error instanceof Error ? query.error.message : null,
    refetch: () => void query.refetch()
  };
}
