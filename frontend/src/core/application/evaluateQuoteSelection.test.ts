import { describe, expect, it } from 'vitest';
import { evaluateQuoteSelection } from './evaluateQuoteSelection';
import type { EnrichedQuote } from '../domain/marketplaceTypes';
import type { RequestTask } from '../domain/types';

const TASKS: RequestTask[] = [
  { id: 't1', requestId: 'r1', title: 'Reparar fuga', category: 'plumbing', status: 'PENDING' },
  { id: 't2', requestId: 'r1', title: 'Mover muebles', category: 'moving', status: 'PENDING' },
  { id: 't3', requestId: 'r1', title: 'Limpieza final', category: 'cleaning', status: 'PENDING' }
];

function makeQuote(id: string, taskIds: string[], totalBs: number, scope: 'INTEGRAL' | 'PARTIAL'): EnrichedQuote {
  return {
    id,
    requestId: 'r1',
    providerId: `p-${id}`,
    taskIds,
    scope,
    totalBs,
    priceType: 'CONFIRMED',
    availabilityText: 'Sábado 09:00',
    includedSummary: 'Incluye materiales',
    includedTags: [],
    status: 'PENDING',
    createdAt: '2026-11-28T10:00:00.000Z',
    provider: {
      userId: `p-${id}`,
      displayName: `Prestador ${id}`,
      headline: 'Oficios',
      zone: 'Senac',
      relevantRating: 5,
      relevantReviewCount: 2,
      relevantCompletedCount: 2,
      overallRating: 5,
      overallReviewCount: 2,
      relevantReviews: []
    }
  };
}

describe('evaluateQuoteSelection', () => {
  const integral = makeQuote('q-int', ['t1', 't2', 't3'], 360, 'INTEGRAL');
  const q1 = makeQuote('q-1', ['t1'], 95, 'PARTIAL');
  const q2 = makeQuote('q-2', ['t2'], 110, 'PARTIAL');
  const q3 = makeQuote('q-3', ['t3'], 115, 'PARTIAL');
  const quotes = [integral, q1, q2, q3];

  it('tracks pending tasks, total Bs, and blocks overlapping integral quote when partial selected', () => {
    const eval1 = evaluateQuoteSelection(TASKS, quotes, ['q-1', 'q-2']);
    expect(eval1.totalBs).toBe(205);
    expect(eval1.pendingTasks.map((t) => t.id)).toEqual(['t3']);
    expect(eval1.isCompleteCoverage).toBe(false);
    expect(eval1.disabledQuoteIds.has('q-int')).toBe(true);
    expect(eval1.disabledQuoteIds.has('q-3')).toBe(false);
  });

  it('detects full coverage when all three partial quotes are selected', () => {
    const evalFull = evaluateQuoteSelection(TASKS, quotes, ['q-1', 'q-2', 'q-3']);
    expect(evalFull.totalBs).toBe(320);
    expect(evalFull.isCompleteCoverage).toBe(true);
    expect(evalFull.bestIntegralQuote?.id).toBe('q-int');
  });
});
