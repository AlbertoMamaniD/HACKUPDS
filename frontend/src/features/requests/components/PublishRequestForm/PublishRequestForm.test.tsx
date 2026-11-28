import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { AuthContext } from '@/features/auth/hooks/authContext';
import { PilotMetricsPage } from '@/features/pilot-metrics/pages/PilotMetricsPage';
import { ProviderProfilePage } from '@/features/providers/pages/ProviderProfilePage';
import { PublishRequestForm } from '@/features/requests/components/PublishRequestForm';
import { formatBs } from '@/shared/lib/formatBs';

const server = setupServer(
  http.post('/api/v1/requests', () =>
    HttpResponse.json({ data: { id: 'req-new-1' } }, { status: 201 })
  ),
  http.get('/api/v1/providers/prov-1', () =>
    HttpResponse.json({
      data: {
        profile: {
          userId: 'prov-1',
          displayName: 'Equipo Chapaco',
          headline: 'Multioficios Tarija',
          bio: 'Equipo local.',
          zone: 'Senac',
          categories: ['plumbing', 'moving'],
          badgeLabel: 'Equipo integral',
          responseTimeMinutes: 20
        },
        focusCategory: 'moving',
        prioritizedReviews: [],
        otherReviews: [
          {
            id: 'r-1',
            assignmentId: 'a-1',
            requestId: 'req-1',
            providerId: 'prov-1',
            clientId: 'c-1',
            clientName: 'Paola',
            category: 'plumbing',
            rating: 5,
            comment: 'Muy puntuales.',
            createdAt: '2026-11-28T10:00:00.000Z'
          }
        ],
        completedByCategory: { plumbing: 1, moving: 0 },
        overallRating: 5
      }
    })
  ),
  http.get('/api/v1/metrics/pilot', () =>
    HttpResponse.json({
      data: {
        totalRequests: 3,
        averageTimeToFirstQuoteMinutes: 12,
        requestsWithTwoOrMoreQuotesPct: 67,
        hiredRequestsPct: 33,
        multiTaskIntegralHires: 0,
        multiTaskCombinedHires: 1
      }
    })
  )
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

function withProviders(ui: React.ReactNode, initialPath = '/') {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const authValue = {
    currentUser: null,
    accounts: [],
    isLoading: false,
    switchUser: async () => undefined,
    updateCurrentUser: () => undefined
  };
  return render(
    <QueryClientProvider client={qc}>
      <AuthContext.Provider value={authValue}>
        <MemoryRouter initialEntries={[initialPath]}>{ui}</MemoryRouter>
      </AuthContext.Provider>
    </QueryClientProvider>
  );
}

describe('Additional Primera Chamba views', () => {
  it('formats Bolivianos amounts cleanly', () => {
    expect(formatBs(25)).toBe('25 Bs');
    expect(formatBs(25.5)).toBe('25.50 Bs');
  });

  it('validates and submits PublishRequestForm including multitask addition', async () => {
    const user = userEvent.setup();
    const { container } = withProviders(
      <Routes>
        <Route path="/" element={<PublishRequestForm />} />
        <Route path="/solicitudes/:id" element={<div>Detalle creado</div>} />
      </Routes>
    );

    await user.click(screen.getByRole('button', { name: 'Agregar tarea' }));
    await user.type(screen.getByLabelText('¿Qué necesitas resolver?'), 'Mudanza rápida en Senac');
    await user.type(screen.getByLabelText('Cuéntanos los detalles'), 'Mover sofá y limpiar habitación este sábado.');
    await user.type(screen.getByLabelText('Tarea 1'), 'Mover sofá');
    await user.click(screen.getByRole('button', { name: 'Publicar solicitud y recibir ofertas' }));

    await waitFor(() => expect(screen.getByText('Detalle creado')).toBeInTheDocument());
    expect(await axe(container)).toHaveNoViolations();
  });

  it('shows category-empty state and other-trade reviews in ProviderProfilePage', async () => {
    const { container } = withProviders(
      <Routes>
        <Route path="/prestadores/:id" element={<ProviderProfilePage />} />
      </Routes>,
      '/prestadores/prov-1?category=moving'
    );

    await waitFor(() => expect(screen.getByText('Sin reseñas aún en Mudanzas')).toBeInTheDocument());
    expect(screen.getByText('Muy puntuales.')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('renders Tarija pilot metrics KPIs cleanly', async () => {
    const { container } = withProviders(<PilotMetricsPage />);
    await waitFor(() => expect(screen.getByText('12 min')).toBeInTheDocument());
    expect(screen.getByText('67%')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
