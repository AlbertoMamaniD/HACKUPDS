import { afterEach, describe, expect, it } from 'vitest';
import { invokeApp } from '../helpers/invokeApp.js';
import { createTestContext } from '../helpers/testApp.js';

describe('Primera Chamba API integration', () => {
  const cleanups: Array<() => void> = [];

  afterEach(() => {
    while (cleanups.length > 0) cleanups.pop()?.();
  });

  function setup() {
    const ctx = createTestContext();
    cleanups.push(() => ctx.container.db.close());
    return ctx.app;
  }

  async function loginAs(app: ReturnType<typeof setup>, userId: string): Promise<string> {
    const res = await invokeApp(app, { method: 'POST', path: '/api/v1/auth/switch', body: { userId } });
    expect(res.status).toBe(200);
    return (res.body.data as { token: string }).token;
  }

  it('serves health and seeded Tarija scenarios with address privacy', async () => {
    const app = setup();
    const health = await invokeApp(app, { method: 'GET', path: '/health' });
    expect(health.status).toBe(200);
    expect((health.body.data as { status: string }).status).toBe('ok');

    const demo = await invokeApp(app, { method: 'GET', path: '/api/v1/auth/demo-accounts' });
    expect(demo.status).toBe(200);
    expect((demo.body.data as unknown[]).length).toBeGreaterThanOrEqual(7);

    const list = await invokeApp(app, { method: 'GET', path: '/api/v1/requests?category=errands' });
    expect(list.status).toBe(200);
    expect((list.body.data as unknown[])).toHaveLength(1);

    const notFound = await invokeApp(app, { method: 'GET', path: '/api/v1/requests/missing-id' });
    expect(notFound.status).toBe(404);

    const guestDetail = await invokeApp(app, { method: 'GET', path: '/api/v1/requests/req-depto-sabado' });
    expect(guestDetail.status).toBe(200);
    const guestData = guestDetail.body.data as { request: { exactAddress?: string }; quotes: unknown[] };
    expect(guestData.request.exactAddress).toBeUndefined();
    expect(guestData.quotes).toHaveLength(4);

    const clientToken = await loginAs(app, 'client-lucia');
    const ownerDetail = await invokeApp(app, {
      method: 'GET',
      path: '/api/v1/requests/req-depto-sabado',
      headers: { Authorization: `Bearer ${clientToken}` }
    });
    const ownerData = ownerDetail.body.data as { request: { exactAddress?: string } };
    expect(ownerData.request.exactAddress).toContain('Av. Los Ceibos');
  });

  it('rejects overlapping quote combination with 409 and accepts non-overlapping combination', async () => {
    const app = setup();
    const clientToken = await loginAs(app, 'client-lucia');

    const conflict = await invokeApp(app, {
      method: 'POST',
      path: '/api/v1/requests/req-depto-sabado/accept-quotes',
      headers: { Authorization: `Bearer ${clientToken}` },
      body: { quoteIds: ['quote-depto-integral', 'quote-depto-plomeria'] }
    });
    expect(conflict.status).toBe(409);
    expect((conflict.body.error as { code: string }).code).toBe('OVERLAPPING_TASK');

    const accepted = await invokeApp(app, {
      method: 'POST',
      path: '/api/v1/requests/req-depto-sabado/accept-quotes',
      headers: { Authorization: `Bearer ${clientToken}` },
      body: { quoteIds: ['quote-depto-plomeria', 'quote-depto-mudanza', 'quote-depto-limpieza'] }
    });
    expect(accepted.status).toBe(201);
    expect(accepted.body.data as unknown[]).toHaveLength(3);

    const provToken = await loginAs(app, 'prov-rodrigo');
    const provDetail = await invokeApp(app, {
      method: 'GET',
      path: '/api/v1/requests/req-depto-sabado',
      headers: { Authorization: `Bearer ${provToken}` }
    });
    const provData = provDetail.body.data as { request: { exactAddress?: string } };
    expect(provData.request.exactAddress).toContain('Av. Los Ceibos');

    const metrics = await invokeApp(app, { method: 'GET', path: '/api/v1/metrics/pilot' });
    expect(metrics.status).toBe(200);
    expect((metrics.body.data as { multiTaskCombinedHires: number }).multiTaskCombinedHires).toBe(1);
  });

  it('completes simple errand flow, enforces review rules, and updates provider profile', async () => {
    const app = setup();
    const clientToken = await loginAs(app, 'client-lucia');
    const acceptRes = await invokeApp(app, {
      method: 'POST',
      path: '/api/v1/requests/req-paquete-tarija/accept-quotes',
      headers: { Authorization: `Bearer ${clientToken}` },
      body: { quoteIds: ['quote-paquete-mateo'] }
    });
    expect(acceptRes.status).toBe(201);
    const assignmentId = (acceptRes.body.data as Array<{ id: string }>)[0]!.id;

    const prematureReview = await invokeApp(app, {
      method: 'POST',
      path: `/api/v1/jobs/${assignmentId}/reviews`,
      headers: { Authorization: `Bearer ${clientToken}` },
      body: { rating: 5, comment: 'Intentando calificar antes de confirmar.' }
    });
    expect(prematureReview.status).toBe(409);

    const completeRes = await invokeApp(app, {
      method: 'POST',
      path: `/api/v1/jobs/${assignmentId}/complete`,
      headers: { Authorization: `Bearer ${clientToken}` }
    });
    expect(completeRes.status).toBe(200);
    expect((completeRes.body.data as { status: string }).status).toBe('COMPLETED');

    const reviewRes = await invokeApp(app, {
      method: 'POST',
      path: `/api/v1/jobs/${assignmentId}/reviews`,
      headers: { Authorization: `Bearer ${clientToken}` },
      body: { rating: 5, comment: 'Llegó antes de lo previsto al Mercado Campesino.' }
    });
    expect(reviewRes.status).toBe(201);
    expect((reviewRes.body.data as { category: string }).category).toBe('errands');

    const profileRes = await invokeApp(app, {
      method: 'GET',
      path: '/api/v1/providers/prov-mateo?category=errands'
    });
    expect(profileRes.status).toBe(200);
    expect((profileRes.body.data as { prioritizedReviews: unknown[] }).prioritizedReviews.length).toBeGreaterThanOrEqual(3);
  });

  it('creates a new request, submits a quote, and validates auth & input boundaries', async () => {
    const app = setup();
    const unauth = await invokeApp(app, { method: 'POST', path: '/api/v1/requests', body: { title: 'Test' } });
    expect(unauth.status).toBe(401);

    const clientToken = await loginAs(app, 'client-lucia');
    const invalid = await invokeApp(app, {
      method: 'POST',
      path: '/api/v1/requests',
      headers: { Authorization: `Bearer ${clientToken}` },
      body: { title: 'abc' }
    });
    expect(invalid.status).toBe(422);

    const created = await invokeApp(app, {
      method: 'POST',
      path: '/api/v1/requests',
      headers: { Authorization: `Bearer ${clientToken}` },
      body: {
        title: 'Diseñar menú digital para cafetería',
        description: 'Necesito un menú en PDF y diseño para historias de Instagram.',
        category: 'design',
        zone: 'Remoto',
        isRemote: true,
        preferredSchedule: 'Esta semana',
        budgetBs: 180
      }
    });
    expect(created.status).toBe(201);
    const createdData = created.body.data as { id: string; tasks: Array<{ id: string }> };
    const reqId = createdData.id;
    const taskId = createdData.tasks[0]!.id;

    const provToken = await loginAs(app, 'prov-camila');
    const quoteRes = await invokeApp(app, {
      method: 'POST',
      path: `/api/v1/requests/${reqId}/quotes`,
      headers: { Authorization: `Bearer ${provToken}` },
      body: {
        taskIds: [taskId],
        totalBs: 150,
        priceType: 'CONFIRMED',
        availabilityText: 'Entrega en 48 horas',
        includedSummary: 'Incluye 2 rondas de cambios y archivo listo para imprimir.',
        includedTags: ['Editable', 'PDF alta calidad'],
        deliverableNote: 'PDF + PNGs para redes'
      }
    });
    expect(quoteRes.status).toBe(201);
    expect((quoteRes.body.data as { scope: string }).scope).toBe('INTEGRAL');
  });
});
