import { lazy, Suspense, type ReactNode } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import type { DemoUser } from '@/core/domain/types';
import { LoginPage, RegistrationPage, RolePage } from '@/features/auth/pages/EntryPages';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { EmployerPage, DirectoryPage, MyRequestsPage } from '@/features/providers/marketplace/EmployerPages';
import { WorkerWorkspace } from '@/features/providers/marketplace/WorkerWorkspace';
import { AppShell } from '@/shared/components/layout/AppShell';
import { StateFeedback } from '@/shared/components/ui/StateFeedback';

const PublishRequestPage = lazy(() =>
  import('@/features/requests/pages/PublishRequestPage').then((m) => ({ default: m.PublishRequestPage }))
);
const RequestDetailPage = lazy(() =>
  import('@/features/requests/pages/RequestDetailPage').then((m) => ({ default: m.RequestDetailPage }))
);
const ProviderProfilePage = lazy(() =>
  import('@/features/providers/pages/ProviderProfilePage').then((m) => ({ default: m.ProviderProfilePage }))
);
const PilotMetricsPage = lazy(() =>
  import('@/features/pilot-metrics/pages/PilotMetricsPage').then((m) => ({ default: m.PilotMetricsPage }))
);

function RequireRole({ role, children }: { role: DemoUser['role']; children: ReactNode }) {
  return useAuth().currentUser?.role === role ? children : <Navigate to="/" replace />;
}

export function AppRouter() {
  const { currentUser, isLoading } = useAuth();
  if (isLoading) return <main><StateFeedback kind="loading" title="Abriendo Primera Chamba…" /></main>;
  if (!currentUser) return <LoginPage />;

  return (
    <AppShell>
      {currentUser.needsProfile ? <RegistrationPage /> :
        <Suspense fallback={<StateFeedback kind="loading" title="Cargando vista…" />}>
          <Routes>
            <Route path="/" element={<RolePage />} />
            <Route path="/empleador" element={<RequireRole role="CLIENT"><EmployerPage /></RequireRole>} />
            <Route path="/oficios/:category?" element={<RequireRole role="CLIENT"><DirectoryPage /></RequireRole>} />
            <Route path="/mis-solicitudes" element={<RequireRole role="CLIENT"><MyRequestsPage /></RequireRole>} />
            <Route path="/publicar" element={<RequireRole role="CLIENT"><PublishRequestPage /></RequireRole>} />
            <Route path="/solicitudes/:id" element={<RequestDetailPage />} />
            <Route path="/prestador" element={<RequireRole role="PROVIDER"><WorkerWorkspace key={currentUser.id} /></RequireRole>} />
            <Route path="/prestadores/:id" element={<ProviderProfilePage />} />
            {currentUser.demo && <Route path="/metricas" element={<PilotMetricsPage />} />}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>}
    </AppShell>
  );
}
