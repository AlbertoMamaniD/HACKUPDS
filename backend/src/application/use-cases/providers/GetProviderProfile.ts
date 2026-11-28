import type { ReviewRepository } from '../../ports/JobReviewRepository.js';
import type { UserRepository } from '../../ports/UserRepository.js';
import type { Review } from '../../../domain/entities/JobAssignment.js';
import type { ProviderProfile } from '../../../domain/entities/User.js';
import { NotFoundError } from '../../../domain/errors/DomainError.js';
import type { ServiceCategory } from '../../../domain/value-objects/ServiceCategory.js';

export interface ProviderProfileDetail {
  profile: ProviderProfile;
  focusCategory?: ServiceCategory;
  prioritizedReviews: Review[];
  otherReviews: Review[];
  completedByCategory: Record<ServiceCategory, number>;
  overallRating: number | null;
}

/** Retrieves provider profile with reviews prioritized for the requested trade category. */
export class GetProviderProfile {
  constructor(
    private readonly users: UserRepository,
    private readonly reviews: ReviewRepository
  ) {}

  async execute(providerId: string, focusCategory?: ServiceCategory): Promise<ProviderProfileDetail> {
    const [profile, user] = await Promise.all([
      this.users.findProviderProfile(providerId),
      this.users.findById(providerId)
    ]);
    if (!profile) throw new NotFoundError('Prestador no encontrado.');
    const [allReviews, completedByCategory] = await Promise.all([
      this.reviews.listByProviderId(providerId),
      this.reviews.countCompletedByProviderCategory(providerId)
    ]);
    const prioritizedReviews = focusCategory ? allReviews.filter((r) => r.category === focusCategory) : allReviews;
    const otherReviews = focusCategory ? allReviews.filter((r) => r.category !== focusCategory) : [];
    const overallRating = allReviews.length
      ? Math.round((allReviews.reduce((s, r) => s + r.rating, 0) / allReviews.length) * 10) / 10
      : null;
    return {
      profile: { ...profile, avatarInitials: user?.avatarInitials, avatarUrl: user?.avatarUrl },
      focusCategory,
      prioritizedReviews,
      otherReviews,
      completedByCategory,
      overallRating
    };
  }
}
