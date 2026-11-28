import { ArrowRight, Calendar, Layers, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CATEGORY_LABELS, type ServiceRequest } from '@/core/domain/types';
import { formatBs } from '@/shared/lib/formatBs';
import { Badge } from '@/shared/components/ui/Badge';
import { Card } from '@/shared/components/ui/Card';
import styles from './RequestCard.module.css';

const STATUS_META: Record<ServiceRequest['status'], { label: string; tone: 'brand' | 'warning' | 'success' | 'neutral' }> = {
  OPEN: { label: 'Recibiendo ofertas', tone: 'brand' },
  PARTIALLY_ASSIGNED: { label: 'Parcialmente cubierto', tone: 'warning' },
  ASSIGNED: { label: 'Contratado', tone: 'success' },
  COMPLETED: { label: 'Completado', tone: 'neutral' }
};

export interface RequestCardProps {
  request: ServiceRequest;
  actionLabel?: string;
}

export function RequestCard({ request, actionLabel = 'Ver ofertas' }: RequestCardProps) {
  const statusInfo = STATUS_META[request.status];

  return (
    <Card className={styles.card}>
      <div className={styles.badges}>
        <Badge tone="neutral">{CATEGORY_LABELS[request.category]}</Badge>
        <Badge tone={statusInfo.tone}>{statusInfo.label}</Badge>
        {request.tasks.length > 1 && (
          <Badge tone="info">
            <Layers size={12} aria-hidden="true" />
            {request.tasks.length} tareas
          </Badge>
        )}
      </div>
      <h2 className={styles.title}>{request.title}</h2>
      <p className={styles.description}>{request.description}</p>
      {request.tasks.length > 1 && (
        <ul className={styles.taskPreview}>
          {request.tasks.map((t) => (
            <li key={t.id}>{CATEGORY_LABELS[t.category]}: {t.title}</li>
          ))}
        </ul>
      )}
      <div className={styles.meta}>
        <span><MapPin size={14} aria-hidden="true" />{request.isRemote ? 'Remoto' : `${request.zone}, Tarija`}</span>
        <span><Calendar size={14} aria-hidden="true" />{request.preferredSchedule}</span>
      </div>
      <div className={styles.footer}>
        <span className={styles.budget}>
          {request.budgetBs ? `Ref. ${formatBs(request.budgetBs)}` : 'Sin presupuesto fijo'}
        </span>
        <Link to={`/solicitudes/${request.id}`} className={styles.link}>
          {actionLabel}
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </Card>
  );
}
