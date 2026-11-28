import { Check, CircleDashed } from 'lucide-react';
import type { EnrichedQuote } from '@/core/domain/marketplaceTypes';
import type { RequestTask } from '@/core/domain/types';
import { formatBs } from '@/shared/lib/formatBs';
import { Badge } from '@/shared/components/ui/Badge';
import { Button } from '@/shared/components/ui/Button';
import { Card } from '@/shared/components/ui/Card';
import { StateFeedback } from '@/shared/components/ui/StateFeedback';
import { QuoteCard } from '../QuoteCard';
import { useQuoteComparator } from './useQuoteComparator';
import styles from './QuoteComparator.module.css';

export interface QuoteComparatorProps {
  requestId: string;
  tasks: RequestTask[];
  quotes: EnrichedQuote[];
  isOwner: boolean;
}

export function QuoteComparator({ requestId, tasks, quotes, isOwner }: QuoteComparatorProps) {
  const { selectedIds, evaluation, toggleQuote, clearSelection, confirmSelection, isSubmitting, submitError } =
    useQuoteComparator(requestId, tasks, quotes);

  const pendingQuotes = quotes.filter((q) => q.status === 'PENDING');
  if (pendingQuotes.length === 0) {
    return (
      <StateFeedback
        kind="empty"
        title="Sin cotizaciones pendientes"
        description="Cuando un prestador envíe su oferta aparecerá aquí para que compares precio, alcance y reseñas."
      />
    );
  }

  return (
    <section className={styles.section} aria-label="Comparador de cotizaciones">
      <Card className={styles.summary}>
        <div className={styles.summaryTop}>
          <div>
            <h2>Comparar y combinar ofertas</h2>
            <p className={styles.hint}>
              {evaluation.bestIntegralQuote
                ? `Mejor oferta integral: ${formatBs(evaluation.bestIntegralQuote.totalBs)}. También puedes combinar ofertas parciales sin repetir tareas.`
                : 'Elige la oferta que mejor se ajuste por precio en Bs, horario y reseñas.'}
            </p>
          </div>
          <div className={styles.totalBox}>
            <span>Total seleccionado</span>
            <strong key={evaluation.totalBs} data-motion-enter>{formatBs(evaluation.totalBs)}</strong>
          </div>
        </div>
        <div className={styles.taskPills}>
          {tasks.map((task) => {
            const covered = task.status !== 'PENDING' || evaluation.coveredTaskIds.has(task.id);
            return (
              <Badge key={task.id} tone={covered ? 'success' : 'warning'}>
                {covered ? <Check size={12} aria-hidden="true" /> : <CircleDashed size={12} aria-hidden="true" />}
                {task.title}
              </Badge>
            );
          })}
        </div>
        {isOwner && evaluation.selectedQuotes.length > 0 && (
          <div className={styles.actions} data-motion-enter>
            <span className={styles.pendingInfo}>
              {evaluation.isCompleteCoverage
                ? 'Todas las tareas cubiertas.'
                : `Faltan ${evaluation.pendingTasks.length} tarea(s) por cubrir.`}
            </span>
            <div className={styles.actionButtons}>
              <Button variant="ghost" onClick={clearSelection}>Limpiar</Button>
              <Button onClick={() => void confirmSelection()} disabled={isSubmitting}>
                {isSubmitting ? 'Confirmando...' : `Aceptar (${evaluation.selectedQuotes.length})`}
              </Button>
            </div>
          </div>
        )}
        {submitError && <p className={styles.error} role="alert">{submitError}</p>}
      </Card>
      <div className={styles.grid} data-motion-list>
        {pendingQuotes.map((quote) => (
          <QuoteCard
            key={quote.id}
            quote={quote}
            tasks={tasks}
            canSelect={isOwner}
            isSelected={selectedIds.includes(quote.id)}
            isDisabled={evaluation.disabledQuoteIds.has(quote.id)}
            onToggleSelect={toggleQuote}
          />
        ))}
      </div>
    </section>
  );
}
