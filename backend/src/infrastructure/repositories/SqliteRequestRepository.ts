import type { DatabaseSync } from 'node:sqlite';
import type { RequestFilters, RequestRepository } from '../../application/ports/RequestRepository.js';
import type { RequestStatus, RequestTask, ServiceRequest, TaskStatus } from '../../domain/entities/ServiceRequest.js';
import type { ServiceCategory, ServiceZone } from '../../domain/value-objects/ServiceCategory.js';

interface RequestRow {
  id: string;
  client_id: string;
  client_name: string;
  title: string;
  description: string;
  category: string;
  zone: string;
  is_remote: number;
  exact_address: string | null;
  preferred_schedule: string;
  budget_bs: number | null;
  photo_urls_json: string;
  status: string;
  created_at: string;
}

interface TaskRow {
  id: string;
  request_id: string;
  title: string;
  category: string;
  status: string;
  assigned_quote_id: string | null;
}

function mapTask(row: TaskRow): RequestTask {
  return {
    id: row.id,
    requestId: row.request_id,
    title: row.title,
    category: row.category as ServiceCategory,
    status: row.status as TaskStatus,
    assignedQuoteId: row.assigned_quote_id ?? undefined
  };
}

function mapRequest(row: RequestRow, tasks: RequestTask[]): ServiceRequest {
  return {
    id: row.id,
    clientId: row.client_id,
    clientName: row.client_name,
    title: row.title,
    description: row.description,
    category: row.category as ServiceCategory,
    zone: row.zone as ServiceZone,
    isRemote: row.is_remote === 1,
    exactAddress: row.exact_address ?? undefined,
    preferredSchedule: row.preferred_schedule,
    budgetBs: row.budget_bs ?? undefined,
    photoUrls: JSON.parse(row.photo_urls_json) as string[],
    status: row.status as RequestStatus,
    tasks,
    createdAt: row.created_at
  };
}

/** SQLite implementation of RequestRepository. */
export class SqliteRequestRepository implements RequestRepository {
  constructor(private readonly db: DatabaseSync) {}

  async create(request: ServiceRequest): Promise<ServiceRequest> {
    this.db
      .prepare(
        `INSERT INTO service_requests (id, client_id, client_name, title, description, category, zone, is_remote, exact_address, preferred_schedule, budget_bs, photo_urls_json, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        request.id,
        request.clientId,
        request.clientName,
        request.title,
        request.description,
        request.category,
        request.zone,
        request.isRemote ? 1 : 0,
        request.exactAddress ?? null,
        request.preferredSchedule,
        request.budgetBs ?? null,
        JSON.stringify(request.photoUrls),
        request.status,
        request.createdAt
      );
    const taskStmt = this.db.prepare(
      `INSERT INTO request_tasks (id, request_id, title, category, status, assigned_quote_id) VALUES (?, ?, ?, ?, ?, ?)`
    );
    for (const task of request.tasks) {
      taskStmt.run(task.id, request.id, task.title, task.category, task.status, task.assignedQuoteId ?? null);
    }
    return request;
  }

  async findById(id: string): Promise<ServiceRequest | null> {
    const row = this.db.prepare('SELECT * FROM service_requests WHERE id = ?').get(id) as unknown as RequestRow | undefined;
    if (!row) return null;
    const taskRows = this.db.prepare('SELECT * FROM request_tasks WHERE request_id = ?').all(id) as unknown as TaskRow[];
    return mapRequest(row, taskRows.map(mapTask));
  }

  async list(filters?: RequestFilters): Promise<ServiceRequest[]> {
    const rows = this.db.prepare('SELECT * FROM service_requests ORDER BY created_at DESC').all() as unknown as RequestRow[];
    const allTasks = this.db.prepare('SELECT * FROM request_tasks').all() as unknown as TaskRow[];
    const byReq = new Map<string, RequestTask[]>();
    for (const t of allTasks) {
      const list = byReq.get(t.request_id) ?? [];
      list.push(mapTask(t));
      byReq.set(t.request_id, list);
    }
    return rows
      .map((r) => mapRequest(r, byReq.get(r.id) ?? []))
      .filter((r) => {
        if (filters?.category && r.category !== filters.category && !r.tasks.some((t) => t.category === filters.category)) {
          return false;
        }
        if (filters?.zone && r.zone !== filters.zone) return false;
        if (filters?.status && r.status !== filters.status) return false;
        return true;
      });
  }

  async updateStatus(
    requestId: string,
    status: RequestStatus,
    taskUpdates: Array<{ taskId: string; status: TaskStatus; assignedQuoteId?: string }>
  ): Promise<void> {
    this.db.prepare('UPDATE service_requests SET status = ? WHERE id = ?').run(status, requestId);
    const stmt = this.db.prepare('UPDATE request_tasks SET status = ?, assigned_quote_id = ? WHERE id = ?');
    for (const u of taskUpdates) {
      stmt.run(u.status, u.assignedQuoteId ?? null, u.taskId);
    }
  }
}
