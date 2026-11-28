import { ArrowLeft, Calendar, Lock, MapPin, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CATEGORY_LABELS } from '@/core/domain/types';
import { JobAssignmentCard } from '@/features/jobs/components/JobAssignmentCard';
import { QuoteComparator } from '@/features/quotes/components/QuoteComparator';
import { SubmitQuoteForm } from '@/features/quotes/components/SubmitQuoteForm';
import { formatBs } from '@/shared/lib/formatBs';
import { Badge } from '@/shared/components/ui/Badge';
import { Card } from '@/shared/components/ui/Card';
import { StateFeedback } from '@/shared/components/ui/StateFeedback';
import { useRequestDetailPage } from './useRequestDetailPage';
import styles from './RequestDetailPage.module.css';

export function RequestDetailPage() {
  const { detail, isOwner, isProvider, providerNames, isLoading, error, refetch } = useRequestDetailPage();

  if (isLoading) return <StateFeedback kind="loading" title="Cargando solicitud y cotizaciones..." />;
  if (error || !detail) {
    return <StateFeedback kind="error" title="No pudimos abrir la solicitud" description={error ?? undefined} onRetry={refetch} />;
  }

  const { request, quotes, assignments } = detail;

  return (
    <div className={styles.page}>
      <Link to="/" className={styles.backLink}>
        <ArrowLeft size={16} aria-hidden="true" />
        Volver a explorar
      </Link>

      <Card className={styles.headerCard}>
        <div className={styles.badges}>
          <Badge tone="brand">{CATEGORY_LABELS[request.category]}</Badge>
          {request.budgetBs && <Badge tone="neutral">Ref. {formatBs(request.budgetBs)}</Badge>}
        </div>
        <h1>{request.title}</h1>
        <p className={styles.description}>{request.description}</p>
        <div className={styles.meta}>
          <span><User size={15} aria-hidden="true" />{request.clientName}</span>
          <span><MapPin size={15} aria-hidden="true" />{request.isRemote ? 'Remoto' : `${request.zone}, Tarija`}</span>
          <span><Calendar size={15} aria-hidden="true" />{request.preferredSchedule}</span>
          {!request.addressVisible && !request.isRemote && (
            <span><Lock size={15} aria-hidden="true" />Dirección exacta oculta hasta contratar</span>
          )}
        </div>
        <ul className={styles.taskBreakdown}>
          {request.tasks.map((task) => (
            <li key={task.id}>
              <span>{task.title}</span>
              <Badge tone={task.status === 'PENDING' ? 'neutral' : 'success'}>
                {CATEGORY_LABELS[task.category]}
              </Badge>
            </li>
          ))}
        </ul>
      </Card>

      {assignments.length > 0 && (
        <section className={styles.section} aria-label="Trabajos contratados">
          <h2>Trabajos asignados</h2>
          <div className={styles.assignGrid}>
            {assignments.map((a) => (
              <JobAssignmentCard
                key={a.id}
                assignment={a}
                providerName={providerNames.get(a.providerId) ?? 'Prestador'}
                tasks={request.tasks}
                exactAddress={request.exactAddress}
                isOwner={isOwner}
              />
            ))}
          </div>
        </section>
      )}

      {isProvider && <SubmitQuoteForm requestId={request.id} tasks={request.tasks} />}

      <QuoteComparator requestId={request.id} tasks={request.tasks} quotes={quotes} isOwner={isOwner} />
    </div>
  );
}
