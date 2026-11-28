import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { StateFeedback } from '@/shared/components/ui/StateFeedback';

const ExplorePage = lazy(() =>
  import('@/features/requests/pages/ExplorePage').then((m) => ({ default: m.ExplorePage }))
);
const PublishRequestPage = lazy(() =>
  import('@/features/requests/pages/PublishRequestPage').then((m) => ({ default: m.PublishRequestPage }))
);
const RequestDetailPage = lazy(() =>
  import('@/features/requests/pages/RequestDetailPage').then((m) => ({ default: m.RequestDetailPage }))
);
const ProviderBoardPage = lazy(() =>
  import('@/features/providers/pages/ProviderBoardPage').then((m) => ({ default: m.ProviderBoardPage }))
);
const ProviderProfilePage = lazy(() =>
  import('@/features/providers/pages/ProviderProfilePage').then((m) => ({ default: m.ProviderProfilePage }))
);
const PilotMetricsPage = lazy(() =>
  import('@/features/pilot-metrics/pages/PilotMetricsPage').then((m) => ({ default: m.PilotMetricsPage }))
);

export function AppRouter() {
  return (
    <Suspense fallback={<StateFeedback kind="loading" title="Cargando vista..." />}>
      <Routes>
        <Route path="/" element={<ExplorePage />} />
        <Route path="/publicar" element={<PublishRequestPage />} />
        <Route path="/solicitudes/:id" element={<RequestDetailPage />} />
        <Route path="/prestador" element={<ProviderBoardPage />} />
        <Route path="/prestadores/:id" element={<ProviderProfilePage />} />
        <Route path="/metricas" element={<PilotMetricsPage />} />
      </Routes>
    </Suspense>
  );
}
