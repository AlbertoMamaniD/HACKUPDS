import { Clock, MapPin, Star } from 'lucide-react';
import { CATEGORY_LABELS } from '@/core/domain/types';
import { AvatarUploader } from '@/features/auth/components/AvatarUploader';
import { Badge } from '@/shared/components/ui/Badge';
import { Button } from '@/shared/components/ui/Button';
import { Card } from '@/shared/components/ui/Card';
import { StateFeedback } from '@/shared/components/ui/StateFeedback';
import { UserAvatar } from '@/shared/components/ui/UserAvatar';
import { useProviderProfilePage } from './useProviderProfilePage';
import styles from './ProviderProfilePage.module.css';

export function ProviderProfilePage() {
  const { data, isOwnProfile, category, selectCategory, isLoading, error, refetch } = useProviderProfilePage();

  if (isLoading) return <StateFeedback kind="loading" title="Cargando perfil del prestador..." />;
  if (error || !data) {
    return <StateFeedback kind="error" title="No pudimos cargar el perfil" description={error ?? undefined} onRetry={refetch} />;
  }

  const { profile, prioritizedReviews, otherReviews, completedByCategory, overallRating } = data;

  return (
    <div className={styles.page}>
      <Card className={styles.hero}>
        <div className={styles.heroHeader}>
          <UserAvatar name={profile.displayName} initials={profile.avatarInitials} avatarUrl={profile.avatarUrl} size="lg" />
          <div className={styles.heroText}>
            <div className={styles.badges}>
              {profile.badgeLabel && <Badge tone="brand">{profile.badgeLabel}</Badge>}
              {overallRating && <Badge tone="success"><Star size={12} aria-hidden="true" /> {overallRating} general</Badge>}
            </div>
            <h1>{profile.displayName}</h1>
            <p className={styles.headline}>{profile.headline}</p>
          </div>
        </div>
        <p className={styles.bio}>{profile.bio}</p>
        <div className={styles.meta}>
          <span><MapPin size={15} aria-hidden="true" />{profile.zone}, Tarija</span>
          <span><Clock size={15} aria-hidden="true" />Responde en ~{profile.responseTimeMinutes} min</span>
        </div>
        {isOwnProfile && <AvatarUploader />}
      </Card>

      <div className={styles.tabs} aria-label="Filtrar reseñas por oficio">
        <Button variant={!category ? 'primary' : 'secondary'} onClick={() => selectCategory(undefined)}>Todas</Button>
        {profile.categories.map((cat) => (
          <Button key={cat} variant={category === cat ? 'primary' : 'secondary'} onClick={() => selectCategory(cat)}>
            {CATEGORY_LABELS[cat]} ({completedByCategory[cat] ?? 0})
          </Button>
        ))}
      </div>

      <section className={styles.section}>
        <h2>{category ? `Reseñas en ${CATEGORY_LABELS[category]}` : 'Todas las reseñas'}</h2>
        {prioritizedReviews.length === 0 ? (
          <StateFeedback
            kind="empty"
            title={category ? `Sin reseñas aún en ${CATEGORY_LABELS[category]}` : 'Aún no tiene reseñas'}
            description="Este prestador aún no registra trabajos calificados en este oficio específico."
          />
        ) : (
          <div className={styles.reviewList}>
            {prioritizedReviews.map((rev) => (
              <Card key={rev.id} className={styles.reviewCard}>
                <div className={styles.reviewTop}>
                  <strong>{rev.clientName}</strong>
                  <Badge tone="neutral">{CATEGORY_LABELS[rev.category]} · {rev.rating}★</Badge>
                </div>
                <p>{rev.comment}</p>
              </Card>
            ))}
          </div>
        )}
      </section>

      {otherReviews.length > 0 && (
        <section className={styles.section}>
          <h3>Reseñas en otros oficios</h3>
          <div className={styles.reviewList}>
            {otherReviews.map((rev) => (
              <Card key={rev.id} className={styles.reviewCard}>
                <div className={styles.reviewTop}>
                  <strong>{rev.clientName}</strong>
                  <Badge tone="neutral">{CATEGORY_LABELS[rev.category]} · {rev.rating}★</Badge>
                </div>
                <p>{rev.comment}</p>
              </Card>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
