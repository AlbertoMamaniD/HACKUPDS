import type { Quote, QuoteStatus } from '../../domain/entities/Quote.js';

export interface QuoteRepository {
  create(quote: Quote): Promise<Quote>;
  findById(id: string): Promise<Quote | null>;
  listByRequestId(requestId: string): Promise<Quote[]>;
  updateStatuses(updates: Array<{ quoteId: string; status: QuoteStatus }>): Promise<void>;
}
