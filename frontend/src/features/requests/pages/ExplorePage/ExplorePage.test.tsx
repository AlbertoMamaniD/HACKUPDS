import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import { axe } from 'jest-axe';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { MemoryRouter } from 'react-router-dom';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { ExplorePage } from './ExplorePage';

const server = setupServer(
  http.get('/api/v1/requests', () =>
    HttpResponse.json({
      data: [
        {
          id: 'req-paquete-tarija',
          clientId: 'client-lucia',
          clientName: 'Lucía Fernández',
          title: 'Necesito que recojan un paquete esta tarde',
          description: 'Recojo en Central hacia Mercado Campesino.',
          category: 'errands',
          zone: 'Central',
          isRemote: false,
          addressVisible: false,
          preferredSchedule: 'Hoy 16:00',
          budgetBs: 30,
          photoUrls: [],
          status: 'OPEN',
          tasks: [{ id: 't1', requestId: 'req-paquete-tarija', title: 'Recoger paquete', category: 'errands', status: 'PENDING' }],
          createdAt: '2026-11-28T10:00:00.000Z'
        }
      ]
    })
  )
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

function renderExplore() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter>
        <ExplorePage />
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('ExplorePage', () => {
  it('shows loading then Tarija requests and passes axe accessibility', async () => {
    const { container } = renderExplore();
    expect(screen.getByText('Cargando solicitudes de Tarija...')).toBeInTheDocument();
    await waitFor(() => expect(screen.getByText('Necesito que recojan un paquete esta tarde')).toBeInTheDocument());
    expect(await axe(container)).toHaveNoViolations();
  });

  it('shows error state with retry button when API fails', async () => {
    server.use(
      http.get('/api/v1/requests', () =>
        HttpResponse.json({ error: { code: 'ERR', message: 'Fallo temporal' } }, { status: 500 })
      )
    );
    renderExplore();
    await waitFor(() => expect(screen.getByText('No pudimos cargar las solicitudes')).toBeInTheDocument());
    expect(screen.getByRole('button', { name: 'Reintentar' })).toBeInTheDocument();
  });
});
