import { Card } from '@/shared/components/ui/Card';
import { StateFeedback } from '@/shared/components/ui/StateFeedback';
import { usePilotMetricsPage } from './usePilotMetricsPage';
import styles from './PilotMetricsPage.module.css';

export function PilotMetricsPage() {
  const { metrics, isLoading, error, refetch } = usePilotMetricsPage();

  if (isLoading) return <StateFeedback kind="loading" title="Calculando métricas del piloto en Tarija..." />;
  if (error || !metrics) {
    return <StateFeedback kind="error" title="No pudimos cargar las métricas" description={error ?? undefined} onRetry={refetch} />;
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1>Métricas del piloto — Tarija</h1>
        <p className={styles.subtitle}>
          Indicadores para evaluar rapidez de respuesta, comparabilidad de ofertas y elección integral vs combinada.
        </p>
      </div>

      <section className={styles.grid} aria-label="Indicadores del piloto" data-motion-list>
        <Card className={styles.kpi}>
          <span>Solicitudes publicadas</span>
          <strong>{metrics.totalRequests}</strong>
        </Card>
        <Card className={styles.kpi}>
          <span>Tiempo promedio hasta 1ra oferta</span>
          <strong>{metrics.averageTimeToFirstQuoteMinutes ?? '—'} min</strong>
        </Card>
        <Card className={styles.kpi}>
          <span>Con 2+ ofertas comparables</span>
          <strong>{metrics.requestsWithTwoOrMoreQuotesPct}%</strong>
        </Card>
        <Card className={styles.kpi}>
          <span>Solicitudes contratadas</span>
          <strong>{metrics.hiredRequestsPct}%</strong>
        </Card>
        <Card className={styles.kpi}>
          <span>Multitarea con oferta integral</span>
          <strong>{metrics.multiTaskIntegralHires}</strong>
        </Card>
        <Card className={styles.kpi}>
          <span>Multitarea con combinación</span>
          <strong>{metrics.multiTaskCombinedHires}</strong>
        </Card>
      </section>
    </div>
  );
}
