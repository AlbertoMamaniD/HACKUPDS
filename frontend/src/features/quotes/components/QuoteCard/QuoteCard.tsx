import { CheckCircle2, Clock, Star } from 'lucide-react';
import { ButtonLink } from '@/shared/components/ui/Button/ButtonLink';
import type { EnrichedQuote } from '@/core/domain/marketplaceTypes';
import type { RequestTask } from '@/core/domain/types';
import { formatBs } from '@/shared/lib/formatBs';
import { Badge } from '@/shared/components/ui/Badge';
import { Button } from '@/shared/components/ui/Button';
import { Card } from '@/shared/components/ui/Card';
import { demoProviderContact } from '@/features/providers/demo/demoProviderContact';
import { useQuoteCard } from './useQuoteCard';
import styles from './QuoteCard.module.css';

export interface QuoteCardProps {
  quote: EnrichedQuote;
  tasks: RequestTask[];
  isSelected: boolean;
  isDisabled: boolean;
  canSelect: boolean;
  onToggleSelect: (quoteId: string) => void;
}

export function QuoteCard({ quote, tasks, isSelected, isDisabled, canSelect, onToggleSelect }: QuoteCardProps) {
  const { coveredTasks, primaryCategory, priceLabel, priceTone, ratingLabel, hasRelevantReviews, breakdownEntries } =
    useQuoteCard(quote, tasks);
  const { provider } = quote;
  const demo = demoProviderContact(provider.userId);

  return (
    <Card selected={isSelected} className={styles.card}>
      <div className={styles.top}>
        <div className={styles.provider}>
          {demo && <img className={styles.portrait} src={demo.photo} alt="" width={40} height={40} />}
          <div>
            <strong className={styles.providerName}>{provider.displayName}</strong>
            <p className={styles.headline}>{provider.headline}</p>
          </div>
        </div>
        <div className={styles.priceBlock}>
          <strong className={styles.price}>{formatBs(quote.totalBs)}</strong>
          <Badge tone={priceTone}>{priceLabel}</Badge>
        </div>
      </div>
      <div className={styles.badges}>
        <Badge tone={quote.scope === 'INTEGRAL' ? 'success' : 'brand'}>
          {quote.scope === 'INTEGRAL' ? 'Oferta integral' : `Cubre ${coveredTasks.length} tarea(s)`}
        </Badge>
        <Badge tone={hasRelevantReviews ? 'neutral' : 'warning'}>
          {hasRelevantReviews && <Star size={12} aria-hidden="true" />}
          {ratingLabel}
        </Badge>
      </div>
      <ul className={styles.taskList}>
        {coveredTasks.map((t) => (
          <li key={t.id}><CheckCircle2 size={14} aria-hidden="true" /><span>{t.title}</span></li>
        ))}
      </ul>
      <p className={styles.summary}>{quote.includedSummary}</p>
      {breakdownEntries.length > 0 && (
        <dl className={styles.breakdown}>
          {breakdownEntries.map(([label, amount]) => (
            <div key={label}><dt>{label}</dt><dd>{formatBs(amount)}</dd></div>
          ))}
        </dl>
      )}
      <div className={styles.meta}>
        <span><Clock size={14} aria-hidden="true" />{quote.availabilityText}</span>
      </div>
      <ButtonLink to={`/prestadores/${provider.userId}?category=${primaryCategory}`}>
        Ver perfil
      </ButtonLink>
      {canSelect && quote.status === 'PENDING' && (
        <Button variant={isSelected ? 'primary' : 'secondary'} fullWidth disabled={isDisabled} onClick={() => onToggleSelect(quote.id)}>
          {isSelected ? 'Seleccionada (quitar)' : isDisabled ? 'Tarea ya cubierta por otra selección' : 'Seleccionar oferta'}
        </Button>
      )}
    </Card>
  );
}
