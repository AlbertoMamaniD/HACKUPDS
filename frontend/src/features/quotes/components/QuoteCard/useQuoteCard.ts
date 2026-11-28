import type { EnrichedQuote } from '@/core/domain/marketplaceTypes';
import { CATEGORY_LABELS, PRICE_TYPE_LABELS, type PriceType, type RequestTask, type ServiceCategory } from '@/core/domain/types';
import type { BadgeTone } from '@/shared/components/ui/Badge';

const PRICE_TONES: Record<PriceType, BadgeTone> = {
  CONFIRMED: 'success',
  ESTIMATE: 'warning',
  DIAGNOSTIC_VISIT: 'info'
};

/** Derives covered tasks, review summary label, and cost breakdown rows for QuoteCard. */
export function useQuoteCard(quote: EnrichedQuote, tasks: RequestTask[]) {
  const coveredTasks = tasks.filter((t) => quote.taskIds.includes(t.id));
  const primaryCategory: ServiceCategory = coveredTasks[0]?.category ?? 'other';
  const categoryLabel = CATEGORY_LABELS[primaryCategory];
  const { provider } = quote;

  const ratingLabel =
    provider.relevantReviewCount > 0
      ? `${provider.relevantRating} (${provider.relevantReviewCount} en ${categoryLabel})`
      : `Sin reseñas aún en ${categoryLabel}${provider.overallRating ? ` · ${provider.overallRating}★ general` : ''}`;

  const breakdownEntries: Array<[string, number]> = [];
  if (quote.breakdown) {
    if (quote.breakdown.visitFeeBs !== undefined) breakdownEntries.push(['Visita', quote.breakdown.visitFeeBs]);
    if (quote.breakdown.laborBs !== undefined) breakdownEntries.push(['Mano de obra', quote.breakdown.laborBs]);
    if (quote.breakdown.materialsBs !== undefined) breakdownEntries.push(['Materiales', quote.breakdown.materialsBs]);
    if (quote.breakdown.extraExpensesBs !== undefined) breakdownEntries.push(['Gastos extra', quote.breakdown.extraExpensesBs]);
  }

  return {
    coveredTasks,
    primaryCategory,
    priceLabel: PRICE_TYPE_LABELS[quote.priceType],
    priceTone: PRICE_TONES[quote.priceType],
    ratingLabel,
    hasRelevantReviews: provider.relevantReviewCount > 0,
    breakdownEntries
  };
}
