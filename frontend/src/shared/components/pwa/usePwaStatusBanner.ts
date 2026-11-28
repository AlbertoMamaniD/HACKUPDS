import { useNetworkStatus } from '@/shared/hooks/useNetworkStatus';
import { usePwaInstall } from '@/shared/hooks/usePwaInstall';

/** Combines online state and PWA install prompt availability. */
export function usePwaStatusBanner() {
  const isOnline = useNetworkStatus();
  const { canInstall, triggerInstall } = usePwaInstall();
  return { isOnline, canInstall, triggerInstall };
}
