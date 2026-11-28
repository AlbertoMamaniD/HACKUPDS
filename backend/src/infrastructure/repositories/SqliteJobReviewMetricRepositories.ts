import type { DatabaseSync } from 'node:sqlite';
import type { JobRepository, ReviewRepository } from '../../application/ports/JobReviewRepository.js';
import type { PilotMetricRepository } from '../../application/ports/PilotMetricRepository.js';
import type {
  AssignmentStatus,
  JobAssignment,
  PilotEventType,
  PilotMetricEvent,
  Review
} from '../../domain/entities/JobAssignment.js';
import { SERVICE_CATEGORIES, type ServiceCategory } from '../../domain/value-objects/ServiceCategory.js';

interface JobRow {
  id: string;
  request_id: string;
  quote_id: string;
  provider_id: string;
  client_id: string;
  task_ids_json: string;
  total_bs: number;
  status: string;
  created_at: string;
  completed_at: string | null;
}

interface ReviewRow {
  id: string;
  assignment_id: string;
  request_id: string;
  provider_id: string;
  client_id: string;
  client_name: string;
  category: string;
  rating: number;
  comment: string;
  created_at: string;
}

function mapJob(row: JobRow): JobAssignment {
  return {
    id: row.id,
    requestId: row.request_id,
    quoteId: row.quote_id,
    providerId: row.provider_id,
    clientId: row.client_id,
    taskIds: JSON.parse(row.task_ids_json) as string[],
    totalBs: row.total_bs,
    status: row.status as AssignmentStatus,
    createdAt: row.created_at,
    completedAt: row.completed_at ?? undefined
  };
}

function mapReview(row: ReviewRow): Review {
  return {
    id: row.id,
    assignmentId: row.assignment_id,
    requestId: row.request_id,
    providerId: row.provider_id,
    clientId: row.client_id,
    clientName: row.client_name,
    category: row.category as ServiceCategory,
    rating: row.rating,
    comment: row.comment,
    createdAt: row.created_at
  };
}

/** SQLite implementation of JobRepository. */
export class SqliteJobRepository implements JobRepository {
  constructor(private readonly db: DatabaseSync) {}

  async create(a: JobAssignment): Promise<JobAssignment> {
    this.db
      .prepare(
        `INSERT INTO job_assignments (id, request_id, quote_id, provider_id, client_id, task_ids_json, total_bs, status, created_at, completed_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(a.id, a.requestId, a.quoteId, a.providerId, a.clientId, JSON.stringify(a.taskIds), a.totalBs, a.status, a.createdAt, a.completedAt ?? null);
    return a;
  }

  async findById(id: string): Promise<JobAssignment | null> {
    const row = this.db.prepare('SELECT * FROM job_assignments WHERE id = ?').get(id) as unknown as JobRow | undefined;
    return row ? mapJob(row) : null;
  }

  async listByRequestId(requestId: string): Promise<JobAssignment[]> {
    const rows = this.db.prepare('SELECT * FROM job_assignments WHERE request_id = ?').all(requestId) as unknown as JobRow[];
    return rows.map(mapJob);
  }

  async markCompleted(assignmentId: string, completedAt: string): Promise<JobAssignment> {
    this.db.prepare(`UPDATE job_assignments SET status = 'COMPLETED', completed_at = ? WHERE id = ?`).run(completedAt, assignmentId);
    const updated = await this.findById(assignmentId);
    if (!updated) throw new Error('Assignment disappeared after update');
    return updated;
  }
}

/** SQLite implementation of ReviewRepository. */
export class SqliteReviewRepository implements ReviewRepository {
  constructor(private readonly db: DatabaseSync) {}

  async create(r: Review): Promise<Review> {
    this.db
      .prepare(
        `INSERT INTO reviews (id, assignment_id, request_id, provider_id, client_id, client_name, category, rating, comment, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(r.id, r.assignmentId, r.requestId, r.providerId, r.clientId, r.clientName, r.category, r.rating, r.comment, r.createdAt);
    return r;
  }

  async findByAssignmentId(assignmentId: string): Promise<Review | null> {
    const row = this.db.prepare('SELECT * FROM reviews WHERE assignment_id = ?').get(assignmentId) as unknown as ReviewRow | undefined;
    return row ? mapReview(row) : null;
  }

  async listByProviderId(providerId: string): Promise<Review[]> {
    const rows = this.db.prepare('SELECT * FROM reviews WHERE provider_id = ? ORDER BY created_at DESC').all(providerId) as unknown as ReviewRow[];
    return rows.map(mapReview);
  }

  async countCompletedByProviderCategory(providerId: string): Promise<Record<ServiceCategory, number>> {
    const counts = Object.fromEntries(SERVICE_CATEGORIES.map((c) => [c, 0])) as Record<ServiceCategory, number>;
    const rows = this.db.prepare('SELECT category, COUNT(*) as total FROM reviews WHERE provider_id = ? GROUP BY category').all(providerId) as Array<{ category: string; total: number }>;
    for (const row of rows) {
      if (row.category in counts) counts[row.category as ServiceCategory] = row.total;
    }
    return counts;
  }
}

/** SQLite implementation of PilotMetricRepository. */
export class SqlitePilotMetricRepository implements PilotMetricRepository {
  constructor(private readonly db: DatabaseSync) {}

  async record(event: PilotMetricEvent): Promise<void> {
    this.db
      .prepare('INSERT INTO pilot_metric_events (id, event_type, request_id, elapsed_minutes, created_at) VALUES (?, ?, ?, ?, ?)')
      .run(event.id, event.eventType, event.requestId, event.elapsedMinutes ?? null, event.createdAt);
  }

  async listAll(): Promise<PilotMetricEvent[]> {
    const rows = this.db.prepare('SELECT * FROM pilot_metric_events ORDER BY created_at ASC').all() as Array<{
      id: string;
      event_type: string;
      request_id: string;
      elapsed_minutes: number | null;
      created_at: string;
    }>;
    return rows.map((r) => ({
      id: r.id,
      eventType: r.event_type as PilotEventType,
      requestId: r.request_id,
      elapsedMinutes: r.elapsed_minutes ?? undefined,
      createdAt: r.created_at
    }));
  }
}
