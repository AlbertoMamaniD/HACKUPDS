import { describe, expect, it } from 'vitest';
import { buildProviderSummary } from '../../application/use-cases/providers/buildProviderSummary.js';
import { assertNoOverlappingTasks, type Quote } from '../../domain/entities/Quote.js';
import type { ServiceRequest } from '../../domain/entities/ServiceRequest.js';
import { OverlappingTaskError, ValidationError } from '../../domain/errors/DomainError.js';
import { assertValidBsAmount } from '../../domain/value-objects/PriceType.js';
import { presentServiceRequest } from '../../interfaces/http/presenters/requestPresenter.js';

function makeQuote(id: string, taskIds: string[]): Quote {
  return {
    id,
    requestId: 'req-1',
    providerId: 'prov-1',
    taskIds,
    scope: 'PARTIAL',
    totalBs: 50,
    priceType: 'CONFIRMED',
    availabilityText: 'Hoy 16:00',
    includedSummary: 'Incluye todo',
    includedTags: [],
    status: 'PENDING',
    createdAt: '2026-11-28T10:00:00.000Z'
  };
}

describe('Domain rules - Primera Chamba', () => {
  it('validates positive Bs amounts', () => {
    expect(assertValidBsAmount(25.5)).toBe(25.5);
    expect(() => assertValidBsAmount(0)).toThrow(ValidationError);
    expect(() => assertValidBsAmount(-10)).toThrow(ValidationError);
  });

  it('rejects overlapping quotes on the same task', () => {
    const q1 = makeQuote('q1', ['t1', 't2']);
    const q2 = makeQuote('q2', ['t2']);
    expect(() => assertNoOverlappingTasks([q1, q2], new Set())).toThrow(OverlappingTaskError);
    expect(() => assertNoOverlappingTasks([makeQuote('q3', ['t3'])], new Set(['t3']))).toThrow(
      OverlappingTaskError
    );
    expect(() => assertNoOverlappingTasks([makeQuote('q1', ['t1']), makeQuote('q2', ['t2'])], new Set())).not.toThrow();
  });

  it('hides exactAddress until viewer is owner or accepted provider', () => {
    const req: ServiceRequest = {
      id: 'r1',
      clientId: 'client-1',
      clientName: 'Lucía',
      title: 'Paquete',
      description: 'Recoger paquete',
      category: 'errands',
      zone: 'Central',
      isRemote: false,
      exactAddress: 'Calle Sucre #412',
      preferredSchedule: 'Hoy',
      photoUrls: [],
      status: 'OPEN',
      tasks: [],
      createdAt: '2026-11-28T10:00:00.000Z'
    };
    expect(presentServiceRequest(req, undefined).exactAddress).toBeUndefined();
    expect(presentServiceRequest(req, 'prov-other').exactAddress).toBeUndefined();
    expect(presentServiceRequest(req, 'client-1').exactAddress).toBe('Calle Sucre #412');
    expect(
      presentServiceRequest(req, 'prov-chosen', [
        {
          id: 'a1',
          requestId: 'r1',
          quoteId: 'q1',
          providerId: 'prov-chosen',
          clientId: 'client-1',
          taskIds: ['t1'],
          totalBs: 25,
          status: 'ACTIVE',
          createdAt: '2026-11-28T10:30:00.000Z'
        }
      ]).exactAddress
    ).toBe('Calle Sucre #412');
  });

  it('prioritizes provider reviews by trade category and detects empty category state', () => {
    const summary = buildProviderSummary(
      {
        userId: 'prov-1',
        displayName: 'Equipo Chapaco',
        headline: 'Multioficios',
        bio: 'Bio',
        zone: 'Senac',
        categories: ['plumbing', 'moving'],
        responseTimeMinutes: 15
      },
      [
        {
          id: 'rev-1',
          assignmentId: 'a1',
          requestId: 'r1',
          providerId: 'prov-1',
          clientId: 'c1',
          clientName: 'Ana',
          category: 'plumbing',
          rating: 5,
          comment: 'Excelente',
          createdAt: '2026-11-28T09:00:00.000Z'
        }
      ],
      {
        plumbing: 1,
        electricity: 0, masonry: 0, video_editing: 0,
        cleaning: 0,
        moving: 0,
        errands: 0,
        furniture_assembly: 0,
        tutoring: 0,
        design: 0,
        photography: 0,
        digital_support: 0,
        other: 0
      },
      ['moving']
    );
    expect(summary.relevantReviewCount).toBe(0);
    expect(summary.relevantRating).toBeNull();
    expect(summary.overallReviewCount).toBe(1);
    expect(summary.overallRating).toBe(5);
  });
});
