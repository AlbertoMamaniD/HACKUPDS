import type { DatabaseSync } from 'node:sqlite';
import type { QuoteRepository } from '../../application/ports/QuoteRepository.js';
import type { CoverageScope, Quote, QuoteStatus } from '../../domain/entities/Quote.js';
import type { PriceType, QuoteBreakdown } from '../../domain/value-objects/PriceType.js';

interface QuoteRow {
  id: string;
  request_id: string;
  provider_id: string;
  task_ids_json: string;
  scope: string;
  total_bs: number;
  price_type: string;
  availability_text: string;
  included_summary: string;
  included_tags_json: string;
  breakdown_json: string | null;
  deliverable_note: string | null;
  status: string;
  created_at: string;
}

function mapQuote(row: QuoteRow): Quote {
  return {
    id: row.id,
    requestId: row.request_id,
    providerId: row.provider_id,
    taskIds: JSON.parse(row.task_ids_json) as string[],
    scope: row.scope as CoverageScope,
    totalBs: row.total_bs,
    priceType: row.price_type as PriceType,
    availabilityText: row.availability_text,
    includedSummary: row.included_summary,
    includedTags: JSON.parse(row.included_tags_json) as string[],
    breakdown: row.breakdown_json ? (JSON.parse(row.breakdown_json) as QuoteBreakdown) : undefined,
    deliverableNote: row.deliverable_note ?? undefined,
    status: row.status as QuoteStatus,
    createdAt: row.created_at
  };
}

/** SQLite implementation of QuoteRepository. */
export class SqliteQuoteRepository implements QuoteRepository {
  constructor(private readonly db: DatabaseSync) {}

  async create(quote: Quote): Promise<Quote> {
    this.db
      .prepare(
        `INSERT INTO quotes (id, request_id, provider_id, task_ids_json, scope, total_bs, price_type, availability_text, included_summary, included_tags_json, breakdown_json, deliverable_note, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        quote.id,
        quote.requestId,
        quote.providerId,
        JSON.stringify(quote.taskIds),
        quote.scope,
        quote.totalBs,
        quote.priceType,
        quote.availabilityText,
        quote.includedSummary,
        JSON.stringify(quote.includedTags),
        quote.breakdown ? JSON.stringify(quote.breakdown) : null,
        quote.deliverableNote ?? null,
        quote.status,
        quote.createdAt
      );
    return quote;
  }

  async findById(id: string): Promise<Quote | null> {
    const row = this.db.prepare('SELECT * FROM quotes WHERE id = ?').get(id) as unknown as QuoteRow | undefined;
    return row ? mapQuote(row) : null;
  }

  async listByRequestId(requestId: string): Promise<Quote[]> {
    const rows = this.db
      .prepare('SELECT * FROM quotes WHERE request_id = ? ORDER BY total_bs ASC, created_at ASC')
      .all(requestId) as unknown as QuoteRow[];
    return rows.map(mapQuote);
  }

  async updateStatuses(updates: Array<{ quoteId: string; status: QuoteStatus }>): Promise<void> {
    const stmt = this.db.prepare('UPDATE quotes SET status = ? WHERE id = ?');
    for (const u of updates) stmt.run(u.status, u.quoteId);
  }
}
