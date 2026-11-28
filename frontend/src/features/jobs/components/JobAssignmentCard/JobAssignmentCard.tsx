import { CheckCircle2, MapPin, Star } from 'lucide-react';
import type { JobAssignment } from '@/core/domain/marketplaceTypes';
import type { RequestTask } from '@/core/domain/types';
import { formatBs } from '@/shared/lib/formatBs';
import { Badge } from '@/shared/components/ui/Badge';
import { Button } from '@/shared/components/ui/Button';
import { Card } from '@/shared/components/ui/Card';
import { useJobAssignmentCard } from './useJobAssignmentCard';
import styles from './JobAssignmentCard.module.css';

export interface JobAssignmentCardProps {
  assignment: JobAssignment;
  providerName: string;
  tasks: RequestTask[];
  exactAddress?: string;
  isOwner: boolean;
}

export function JobAssignmentCard({
  assignment,
  providerName,
  tasks,
  exactAddress,
  isOwner
}: JobAssignmentCardProps) {
  const state = useJobAssignmentCard(assignment.requestId, assignment.id);
  const covered = tasks.filter((t) => assignment.taskIds.includes(t.id));

  return (
    <Card className={styles.card}>
      <div className={styles.header}>
        <div>
          <h3>{providerName}</h3>
          <p className={styles.amount}>{formatBs(assignment.totalBs)}</p>
        </div>
        <Badge tone={assignment.status === 'COMPLETED' ? 'success' : 'brand'}>
          {assignment.status === 'COMPLETED' ? 'Trabajo realizado' : 'En coordinación'}
        </Badge>
      </div>
      <ul className={styles.tasks}>
        {covered.map((t) => (
          <li key={t.id}>
            <CheckCircle2 size={14} aria-hidden="true" />
            <span>{t.title}</span>
          </li>
        ))}
      </ul>
      {exactAddress && (
        <div className={styles.address}>
          <MapPin size={16} aria-hidden="true" />
          <span>Dirección compartida: {exactAddress}</span>
        </div>
      )}
      {isOwner && assignment.status === 'ACTIVE' && (
        <Button onClick={state.confirmCompletion} disabled={state.isCompleting}>
          {state.isCompleting ? 'Confirmando...' : 'Confirmar trabajo realizado'}
        </Button>
      )}
      {isOwner && assignment.status === 'COMPLETED' && !state.reviewed && (
        <form className={styles.reviewForm} onSubmit={state.submitReview}>
          <div className={styles.ratingRow}>
            <label htmlFor={`rate-${assignment.id}`}>Calificación</label>
            <select
              id={`rate-${assignment.id}`}
              value={state.rating}
              onChange={(e) => state.setRating(Number(e.target.value))}
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>{n} estrellas</option>
              ))}
            </select>
          </div>
          <label htmlFor={`rev-${assignment.id}`} className={styles.label}>Reseña del servicio</label>
          <textarea
            id={`rev-${assignment.id}`}
            rows={2}
            placeholder="Cuenta cómo te fue con puntualidad y calidad"
            value={state.comment}
            onChange={(e) => state.setComment(e.target.value)}
          />
          <Button type="submit" variant="secondary" disabled={state.isReviewing || state.comment.trim().length < 5}>
            <Star size={16} aria-hidden="true" />
            {state.isReviewing ? 'Publicando...' : 'Publicar reseña'}
          </Button>
        </form>
      )}
      {state.reviewed && <p className={styles.thanks}>Reseña registrada en la categoría del servicio.</p>}
      {state.error && <p className={styles.error} role="alert">{state.error}</p>}
    </Card>
  );
}
