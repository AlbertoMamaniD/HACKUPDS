import { useState } from 'react';
import { evaluateQuoteSelection } from '@/core/application/evaluateQuoteSelection';
import type { EnrichedQuote } from '@/core/domain/marketplaceTypes';
import type { RequestTask } from '@/core/domain/types';
import { useAcceptQuotes } from '@/features/requests/hooks/useRequestsQueries';

/** Manages quote selection, overlap prevention, and hiring submission. */
export function useQuoteComparator(requestId: string, tasks: RequestTask[], quotes: EnrichedQuote[]) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const acceptMutation = useAcceptQuotes(requestId);
  const evaluation = evaluateQuoteSelection(tasks, quotes, selectedIds);

  function toggleQuote(quoteId: string) {
    setSelectedIds((prev) =>
      prev.includes(quoteId) ? prev.filter((id) => id !== quoteId) : [...prev, quoteId]
    );
  }

  function clearSelection() {
    setSelectedIds([]);
  }

  async function confirmSelection() {
    if (evaluation.selectedQuotes.length === 0) return;
    await acceptMutation.mutateAsync(evaluation.selectedQuotes.map((q) => q.id));
    setSelectedIds([]);
  }

  return {
    selectedIds,
    evaluation,
    toggleQuote,
    clearSelection,
    confirmSelection,
    isSubmitting: acceptMutation.isPending,
    submitError: acceptMutation.error instanceof Error ? acceptMutation.error.message : null
  };
}
