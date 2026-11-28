import type { DatabaseSync } from 'node:sqlite';
import { SEED_PROFILES, SEED_USERS } from './tarijaUsersSeed.js';
import { SEED_QUOTES, SEED_REQUESTS } from './tarijaListingsSeed.js';

const SEED_REVIEWS = [
  { id: 'rev-1', assignmentId: 'hist-assign-1', requestId: 'hist-req-1', providerId: 'prov-mateo', clientId: 'client-lucia', clientName: 'Lucía Fernández', category: 'errands', rating: 5, comment: 'Recogió mis llaves en la terminal y llegó puntual a Senac con foto de confirmación.', createdAt: '2026-11-20T18:00:00.000Z' },
  { id: 'rev-2', assignmentId: 'hist-assign-2', requestId: 'hist-req-2', providerId: 'prov-mateo', clientId: 'client-carlos', clientName: 'Carlos Paredes', category: 'errands', rating: 5, comment: 'Muy confiable para encomiendas rápidas dentro de Tarija.', createdAt: '2026-11-22T15:30:00.000Z' },
  { id: 'rev-3', assignmentId: 'hist-assign-3', requestId: 'hist-req-3', providerId: 'prov-camila', clientId: 'client-andrea', clientName: 'Andrea Mendoza', category: 'errands', rating: 5, comment: 'Excelente trato y entrega cuidadosa en zona Central.', createdAt: '2026-11-23T11:10:00.000Z' },
  { id: 'rev-4', assignmentId: 'hist-assign-4', requestId: 'hist-req-4', providerId: 'prov-rodrigo', clientId: 'client-carlos', clientName: 'Jorge Morales', category: 'plumbing', rating: 5, comment: 'Arregló la fuga bajo el lavaplatos en 40 minutos y dejó todo limpio.', createdAt: '2026-11-19T14:20:00.000Z' },
  { id: 'rev-5', assignmentId: 'hist-assign-5', requestId: 'hist-req-5', providerId: 'prov-lucas', clientId: 'client-lucia', clientName: 'Mariana Torrico', category: 'moving', rating: 5, comment: 'Bajaron un ropero de tres cuerpos por escaleras sin un solo rasguño.', createdAt: '2026-11-21T16:40:00.000Z' },
  { id: 'rev-6', assignmentId: 'hist-assign-6', requestId: 'hist-req-6', providerId: 'prov-valeria', clientId: 'client-lucia', clientName: 'Diego Soruco', category: 'cleaning', rating: 5, comment: 'El departamento quedó impecable para devolver las llaves al propietario.', createdAt: '2026-11-24T13:00:00.000Z' },
  { id: 'rev-7', assignmentId: 'hist-assign-7', requestId: 'hist-req-7', providerId: 'prov-equipo-chapaco', clientId: 'client-andrea', clientName: 'Paola Benítez', category: 'plumbing', rating: 5, comment: 'Cambiaron grifería y sifón rápido y al precio acordado.', createdAt: '2026-11-18T10:00:00.000Z' },
  { id: 'rev-8', assignmentId: 'hist-assign-8', requestId: 'hist-req-8', providerId: 'prov-equipo-chapaco', clientId: 'client-andrea', clientName: 'Paola Benítez', category: 'cleaning', rating: 4, comment: 'Buena limpieza general en entrega de oficina.', createdAt: '2026-11-18T12:30:00.000Z' },
  { id: 'rev-9', assignmentId: 'hist-assign-9', requestId: 'hist-req-9', providerId: 'prov-andres', clientId: 'client-carlos', clientName: 'Carlos Paredes', category: 'electricity', rating: 5, comment: 'Dejó el tablero térmico ordenado y rotulado. Muy prolijo y puntual.', createdAt: '2026-11-17T11:15:00.000Z' },
  { id: 'rev-10', assignmentId: 'hist-assign-10', requestId: 'hist-req-10', providerId: 'prov-tito', clientId: 'client-lucia', clientName: 'Lucía Fernández', category: 'furniture_assembly', rating: 5, comment: 'Armó un ropero de 6 puertas en menos de dos horas y lo dejó nivelado.', createdAt: '2026-11-16T17:45:00.000Z' },
  { id: 'rev-11', assignmentId: 'hist-assign-11', requestId: 'hist-req-11', providerId: 'prov-sofia', clientId: 'client-lucia', clientName: 'Mateo Lema', category: 'tutoring', rating: 5, comment: 'Explica con muchísima paciencia y me pasó una guía clara que salvó mi examen.', createdAt: '2026-11-25T20:00:00.000Z' },
  { id: 'rev-12', assignmentId: 'hist-assign-12', requestId: 'hist-req-12', providerId: 'prov-mariela', clientId: 'client-andrea', clientName: 'Andrea Mendoza', category: 'design', rating: 5, comment: 'Diseñó nuestro logo y tarjetas en 48 horas captando perfecto la idea.', createdAt: '2026-11-21T15:20:00.000Z' },
  { id: 'rev-13', assignmentId: 'hist-assign-13', requestId: 'hist-req-13', providerId: 'prov-nicolas', clientId: 'client-andrea', clientName: 'Sebastián Paz', category: 'photography', rating: 5, comment: 'Las fotos de nuestros platos aumentaron muchísimo los pedidos por WhatsApp.', createdAt: '2026-11-22T12:40:00.000Z' },
  { id: 'rev-14', assignmentId: 'hist-assign-14', requestId: 'hist-req-14', providerId: 'prov-diego', clientId: 'client-carlos', clientName: 'Fabiola Rengel', category: 'digital_support', rating: 5, comment: 'Me configuró la tienda en WhatsApp y el router de mi negocio sin complicaciones.', createdAt: '2026-11-24T19:10:00.000Z' },
  { id: 'rev-15', assignmentId: 'hist-assign-15', requestId: 'hist-req-15', providerId: 'prov-carla', clientId: 'client-carlos', clientName: 'Carlos Paredes', category: 'other', rating: 5, comment: 'Limpiaron todo el jardín en Tomatitas y pintaron la reja en una sola mañana.', createdAt: '2026-11-23T13:30:00.000Z' }
] as const;

const SEED_EVENTS = [
  { id: 'evt-1', eventType: 'REQUEST_CREATED', requestId: 'req-paquete-tarija', elapsedMinutes: null, createdAt: '2026-11-28T10:15:00.000Z' },
  { id: 'evt-2', eventType: 'QUOTE_SUBMITTED', requestId: 'req-paquete-tarija', elapsedMinutes: 9, createdAt: '2026-11-28T10:24:00.000Z' },
  { id: 'evt-3', eventType: 'REQUEST_CREATED', requestId: 'req-depto-sabado', elapsedMinutes: null, createdAt: '2026-11-28T09:00:00.000Z' },
  { id: 'evt-4', eventType: 'QUOTE_SUBMITTED', requestId: 'req-depto-sabado', elapsedMinutes: 16, createdAt: '2026-11-28T09:16:00.000Z' },
  { id: 'evt-5', eventType: 'REQUEST_CREATED', requestId: 'req-escritorio-remoto', elapsedMinutes: null, createdAt: '2026-11-28T11:30:00.000Z' },
  { id: 'evt-6', eventType: 'QUOTE_SUBMITTED', requestId: 'req-escritorio-remoto', elapsedMinutes: 10, createdAt: '2026-11-28T11:40:00.000Z' },
  { id: 'evt-7', eventType: 'REQUEST_CREATED', requestId: 'req-ducha-san-roque', elapsedMinutes: null, createdAt: '2026-11-28T11:00:00.000Z' },
  { id: 'evt-8', eventType: 'QUOTE_SUBMITTED', requestId: 'req-ducha-san-roque', elapsedMinutes: 12, createdAt: '2026-11-28T11:12:00.000Z' },
  { id: 'evt-9', eventType: 'REQUEST_CREATED', requestId: 'req-cafe-las-panosas', elapsedMinutes: null, createdAt: '2026-11-28T11:45:00.000Z' },
  { id: 'evt-10', eventType: 'QUOTE_SUBMITTED', requestId: 'req-cafe-las-panosas', elapsedMinutes: 7, createdAt: '2026-11-28T11:52:00.000Z' },
  { id: 'evt-11', eventType: 'REQUEST_CREATED', requestId: 'req-tutoria-calculo', elapsedMinutes: null, createdAt: '2026-11-28T12:00:00.000Z' },
  { id: 'evt-12', eventType: 'QUOTE_SUBMITTED', requestId: 'req-tutoria-calculo', elapsedMinutes: 8, createdAt: '2026-11-28T12:08:00.000Z' },
  { id: 'evt-13', eventType: 'REQUEST_CREATED', requestId: 'req-jardin-tomatitas', elapsedMinutes: null, createdAt: '2026-11-28T12:15:00.000Z' },
  { id: 'evt-14', eventType: 'QUOTE_SUBMITTED', requestId: 'req-jardin-tomatitas', elapsedMinutes: 10, createdAt: '2026-11-28T12:25:00.000Z' }
] as const;

function insertUsersAndProfiles(db: DatabaseSync): void {
  const userStmt = db.prepare(
    `INSERT OR IGNORE INTO users (id, name, email, password_hash, role, zone, avatar_initials, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  );
  for (const u of SEED_USERS) {
    userStmt.run(u.id, u.name, u.email, u.passwordHash, u.role, u.zone, u.avatarInitials, u.createdAt);
  }
  const profStmt = db.prepare(
    `INSERT OR IGNORE INTO provider_profiles (user_id, display_name, headline, bio, zone, categories_json, badge_label, response_time_minutes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  );
  for (const p of SEED_PROFILES) {
    profStmt.run(p.userId, p.displayName, p.headline, p.bio, p.zone, JSON.stringify(p.categories), p.badgeLabel, p.responseTimeMinutes);
  }
}

function insertRequestsAndQuotes(db: DatabaseSync): void {
  const reqStmt = db.prepare(
    `INSERT OR IGNORE INTO service_requests (id, client_id, client_name, title, description, category, zone, is_remote, exact_address, preferred_schedule, budget_bs, photo_urls_json, status, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  const taskStmt = db.prepare(
    `INSERT OR IGNORE INTO request_tasks (id, request_id, title, category, status, assigned_quote_id) VALUES (?, ?, ?, ?, ?, ?)`
  );
  for (const r of SEED_REQUESTS) {
    reqStmt.run(r.id, r.clientId, r.clientName, r.title, r.description, r.category, r.zone, r.isRemote ? 1 : 0, r.exactAddress ?? null, r.preferredSchedule, r.budgetBs, JSON.stringify(r.photoUrls), r.status, r.createdAt);
    for (const t of r.tasks) taskStmt.run(t.id, r.id, t.title, t.category, t.status, null);
  }
  const quoteStmt = db.prepare(
    `INSERT OR IGNORE INTO quotes (id, request_id, provider_id, task_ids_json, scope, total_bs, price_type, availability_text, included_summary, included_tags_json, breakdown_json, deliverable_note, status, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  for (const q of SEED_QUOTES) {
    quoteStmt.run(q.id, q.requestId, q.providerId, JSON.stringify(q.taskIds), q.scope, q.totalBs, q.priceType, q.availabilityText, q.includedSummary, JSON.stringify(q.includedTags), q.breakdown ? JSON.stringify(q.breakdown) : null, q.deliverableNote ?? null, q.status, q.createdAt);
  }
}

/** Idempotently seeds Tarija pilot users, requests, quotes, and reviews. */
export function seedTarijaDatabase(db: DatabaseSync): void {
  insertUsersAndProfiles(db);
  insertRequestsAndQuotes(db);
  const revStmt = db.prepare(
    `INSERT OR IGNORE INTO reviews (id, assignment_id, request_id, provider_id, client_id, client_name, category, rating, comment, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  for (const r of SEED_REVIEWS) {
    revStmt.run(r.id, r.assignmentId, r.requestId, r.providerId, r.clientId, r.clientName, r.category, r.rating, r.comment, r.createdAt);
  }
  const evtStmt = db.prepare(
    `INSERT OR IGNORE INTO pilot_metric_events (id, event_type, request_id, elapsed_minutes, created_at) VALUES (?, ?, ?, ?, ?)`
  );
  for (const e of SEED_EVENTS) evtStmt.run(e.id, e.eventType, e.requestId, e.elapsedMinutes, e.createdAt);
}
