import type { ProviderSummaryDto } from '../../dtos/MarketplaceDtos.js';
import type { ProviderProfile } from '../../../domain/entities/User.js';
import type { Review } from '../../../domain/entities/JobAssignment.js';
import type { ServiceCategory } from '../../../domain/value-objects/ServiceCategory.js';

function averageRating(reviews: Review[]): number | null {
  if (reviews.length === 0) return null;
  const sum = reviews.reduce((acc, item) => acc + item.rating, 0);
  return Math.round((sum / reviews.length) * 10) / 10;
}

/** Builds provider reputation prioritizing reviews matching target categories. */
export function buildProviderSummary(
  profile: ProviderProfile,
  allReviews: Review[],
  completedByCategory: Record<ServiceCategory, number>,
  targetCategories: ServiceCategory[]
): ProviderSummaryDto {
  const targetSet = new Set(targetCategories);
  const relevantReviews = allReviews.filter((r) => targetSet.has(r.category));
  const relevantCompletedCount = targetCategories.reduce(
    (sum, cat) => sum + (completedByCategory[cat] ?? 0),
    0
  );
  return {
    userId: profile.userId,
    displayName: profile.displayName,
    headline: profile.headline,
    zone: profile.zone,
    badgeLabel: profile.badgeLabel,
    avatarInitials: profile.avatarInitials ?? profile.displayName.slice(0, 2).toUpperCase(),
    avatarUrl: profile.avatarUrl,
    relevantRating: averageRating(relevantReviews),
    relevantReviewCount: relevantReviews.length,
    relevantCompletedCount,
    overallRating: averageRating(allReviews),
    overallReviewCount: allReviews.length,
    relevantReviews
  };
}
