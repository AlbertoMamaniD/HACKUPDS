import type { EnrichedQuote } from '../domain/marketplaceTypes';
import type { RequestTask } from '../domain/types';

export interface SelectionEvaluation {
  selectedQuotes: EnrichedQuote[];
  coveredTaskIds: Set<string>;
  pendingTasks: RequestTask[];
  totalBs: number;
  isCompleteCoverage: boolean;
  disabledQuoteIds: Set<string>;
  bestIntegralQuote: EnrichedQuote | null;
}

/** Evaluates selected quotes, preventing task overlaps and summarizing pending tasks and total Bs. */
export function evaluateQuoteSelection(
  tasks: RequestTask[],
  quotes: EnrichedQuote[],
  selectedQuoteIds: string[]
): SelectionEvaluation {
  const pendingOrAssignable = tasks.filter((t) => t.status === 'PENDING');
  const selectedSet = new Set(selectedQuoteIds);
  const selectedQuotes = quotes.filter((q) => selectedSet.has(q.id) && q.status === 'PENDING');

  const coveredTaskIds = new Set<string>();
  for (const quote of selectedQuotes) {
    for (const taskId of quote.taskIds) coveredTaskIds.add(taskId);
  }

  const disabledQuoteIds = new Set<string>();
  for (const quote of quotes) {
    if (selectedSet.has(quote.id) || quote.status !== 'PENDING') continue;
    if (quote.taskIds.some((id) => coveredTaskIds.has(id))) {
      disabledQuoteIds.add(quote.id);
    }
  }

  const pendingTasks = pendingOrAssignable.filter((t) => !coveredTaskIds.has(t.id));
  const totalBs = selectedQuotes.reduce((sum, q) => sum + q.totalBs, 0);
  const integrals = quotes
    .filter((q) => q.scope === 'INTEGRAL' && q.status === 'PENDING')
    .sort((a, b) => a.totalBs - b.totalBs);

  return {
    selectedQuotes,
    coveredTaskIds,
    pendingTasks,
    totalBs,
    isCompleteCoverage: pendingOrAssignable.length > 0 && pendingTasks.length === 0,
    disabledQuoteIds,
    bestIntegralQuote: integrals[0] ?? null
  };
}
