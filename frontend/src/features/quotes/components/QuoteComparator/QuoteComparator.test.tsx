import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import type { EnrichedQuote } from '@/core/domain/marketplaceTypes';
import type { RequestTask } from '@/core/domain/types';
import { QuoteComparator } from './QuoteComparator';

const TASKS: RequestTask[] = [
  { id: 't1', requestId: 'r1', title: 'Reparar fuga en baño', category: 'plumbing', status: 'PENDING' },
  { id: 't2', requestId: 'r1', title: 'Limpieza final', category: 'cleaning', status: 'PENDING' }
];

const QUOTES: EnrichedQuote[] = [
  {
    id: 'q-int',
    requestId: 'r1',
    providerId: 'p1',
    taskIds: ['t1', 't2'],
    scope: 'INTEGRAL',
    totalBs: 220,
    priceType: 'ESTIMATE',
    availabilityText: 'Sábado 09:00',
    includedSummary: 'Cubre ambas tareas en una visita.',
    includedTags: ['Oferta integral'],
    status: 'PENDING',
    createdAt: '2026-11-28T10:00:00.000Z',
    provider: {
      userId: 'p1',
      displayName: 'Equipo Chapaco',
      headline: 'Multioficios',
      zone: 'Senac',
      relevantRating: 4.8,
      relevantReviewCount: 3,
      relevantCompletedCount: 3,
      overallRating: 4.8,
      overallReviewCount: 3,
      relevantReviews: []
    }
  },
  {
    id: 'q-p1',
    requestId: 'r1',
    providerId: 'p2',
    taskIds: ['t1'],
    scope: 'PARTIAL',
    totalBs: 95,
    priceType: 'CONFIRMED',
    availabilityText: 'Sábado 08:30',
    includedSummary: 'Cambio de empaque incluido.',
    includedTags: [],
    status: 'PENDING',
    createdAt: '2026-11-28T10:05:00.000Z',
    provider: {
      userId: 'p2',
      displayName: 'Rodrigo Mamani',
      headline: 'Plomero',
      zone: 'El Molino',
      relevantRating: null,
      relevantReviewCount: 0,
      relevantCompletedCount: 0,
      overallRating: null,
      overallReviewCount: 0,
      relevantReviews: []
    }
  }
];

function renderComparator(quotes = QUOTES) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter>
        <QuoteComparator requestId="r1" tasks={TASKS} quotes={quotes} isOwner />
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('QuoteComparator', () => {
  it('renders empty feedback when there are no pending quotes', () => {
    renderComparator([]);
    expect(screen.getByText('Sin cotizaciones pendientes')).toBeInTheDocument();
  });

  it('updates total Bs, shows no-reviews badge, blocks overlapping offers, and passes axe', async () => {
    const user = userEvent.setup();
    const { container } = renderComparator();

    expect(screen.getByText(/Sin reseñas aún en Plomería/)).toBeInTheDocument();
    const buttons = screen.getAllByRole('button', { name: 'Seleccionar oferta' });
    await user.click(buttons[1]!);

    expect(screen.getAllByText('95 Bs')).toHaveLength(2);
    expect(screen.getByRole('button', { name: 'Tarea ya cubierta por otra selección' })).toBeDisabled();
    expect(await axe(container)).toHaveNoViolations();
  });
});
