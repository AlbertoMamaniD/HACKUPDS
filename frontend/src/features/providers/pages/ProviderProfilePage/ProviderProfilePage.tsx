import { Clock, MapPin, Phone, Star } from 'lucide-react';
import { CATEGORY_LABELS } from '@/core/domain/types';
import { Badge } from '@/shared/components/ui/Badge';
import { Button } from '@/shared/components/ui/Button';
import { Card } from '@/shared/components/ui/Card';
import { StateFeedback } from '@/shared/components/ui/StateFeedback';
import { demoProviderContact } from '../../demo/demoProviderContact';
import { useProviderProfilePage } from './useProviderProfilePage';
import styles from './ProviderProfilePage.module.css';

export function ProviderProfilePage() {
  const { data, category, selectCategory, isLoading, isLoadingReviews, error, refetch } = useProviderProfilePage();

  if (isLoading) return <StateFeedback kind="loading" title="Cargando perfil del prestador..." />;
  if (error || !data) {
    return <StateFeedback kind="error" title="No pudimos cargar el perfil" description={error ?? undefined} onRetry={refetch} />;
  }

  const { profile, contact, prioritizedReviews, otherReviews, completedByCategory, overallRating } = data;
  const demo = demoProviderContact(profile.userId);
  const photo = contact?.photo ?? demo?.photo;

  return (
    <div className={styles.page} data-motion-enter>
      <Card className={styles.hero}>
        <div className={styles.badges}>
          {profile.badgeLabel && <Badge tone="brand">{profile.badgeLabel}</Badge>}
          {overallRating && <Badge tone="success"><Star size={12} aria-hidden="true" /> {overallRating} general</Badge>}
        </div>
        <div className={styles.identity}>
          {photo && <img className={styles.portrait} src={photo} alt="" width={80} height={80} />}
          <div>
            <h1>{profile.displayName}</h1>
            <p className={styles.headline}>{profile.headline}</p>
          </div>
        </div>
        <p className={styles.bio}>{profile.bio}</p>
        <div className={styles.meta}>
          <span><MapPin size={15} aria-hidden="true" />{profile.zone}, Tarija</span>
          {demo && <span><Phone size={15} aria-hidden="true" />{demo.phone} · Demo</span>}
          {contact?.phone && (
            <a className={styles.contact} href={`tel:+591${contact.phone}`}>
              <Phone size={16} aria-hidden="true" /> +591 {contact.phone}
            </a>
          )}
          {profile.responseTimeMinutes > 0 && <span><Clock size={15} aria-hidden="true" />Responde en ~{profile.responseTimeMinutes} min</span>}
        </div>
      </Card>

      <div className={styles.tabs} aria-label="Filtrar reseñas por oficio">
        <Button variant={!category ? 'primary' : 'secondary'} aria-pressed={!category} onClick={() => selectCategory(undefined)}>
          Todas
        </Button>
        {profile.categories.map((cat) => (
          <Button key={cat} variant={category === cat ? 'primary' : 'secondary'} aria-pressed={category === cat} onClick={() => selectCategory(cat)}>
            {CATEGORY_LABELS[cat]} ({completedByCategory[cat] ?? 0})
          </Button>
        ))}
      </div>

      <section className={styles.section} aria-busy={isLoadingReviews}>
        <h2>
          {category ? `Reseñas en ${CATEGORY_LABELS[category]}` : 'Todas las reseñas'}
        </h2>
        {isLoadingReviews ? <StateFeedback kind="loading" title="Cargando reseñas…" /> : prioritizedReviews.length === 0 ? (
          <StateFeedback
            kind="empty"
            title={category ? `Sin reseñas aún en ${CATEGORY_LABELS[category]}` : 'Aún no tiene reseñas'}
            description="Este prestador aún no registra trabajos calificados en este oficio específico."
          />
        ) : (
          <div className={styles.reviewList} data-motion-list>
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

      {!isLoadingReviews && otherReviews.length > 0 && (
        <section className={styles.section}>
          <h3>Reseñas en otros oficios</h3>
          <div className={styles.reviewList} data-motion-list>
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
