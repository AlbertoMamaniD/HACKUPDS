import { PlusCircle, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CATEGORY_LABELS, SERVICE_CATEGORIES } from '@/core/domain/types';
import { Button } from '@/shared/components/ui/Button';
import { StateFeedback } from '@/shared/components/ui/StateFeedback';
import { RequestCard } from '../../components/RequestCard';
import { useExplorePage } from './useExplorePage';
import styles from './ExplorePage.module.css';

export function ExplorePage() {
  const { selectedCategory, setSelectedCategory, requests, isLoading, error, refetch } = useExplorePage();

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <h1>Cuéntanos qué necesitas resolver en Tarija</h1>
        <p className={styles.pitch}>
          Publica una sola vez, compara ofertas en Bs por precio, alcance y reseñas del oficio, y elige quién te ayuda.
        </p>
        <div className={styles.heroActions}>
          <Link to="/publicar" className={styles.primaryCta}>
            <PlusCircle size={18} aria-hidden="true" />
            Publicar solicitud
          </Link>
          <Link to="/prestador" className={styles.secondaryCta}>
            <Sparkles size={18} aria-hidden="true" />
            Ver pedidos para cotizar
          </Link>
        </div>
      </section>

      <section className={styles.filters} aria-label="Filtrar por categoría">
        <Button
          variant={!selectedCategory ? 'primary' : 'secondary'}
          onClick={() => setSelectedCategory(undefined)}
        >
          Todas
        </Button>
        {SERVICE_CATEGORIES.slice(0, 6).map((cat) => (
          <Button
            key={cat}
            variant={selectedCategory === cat ? 'primary' : 'secondary'}
            onClick={() => setSelectedCategory(cat)}
          >
            {CATEGORY_LABELS[cat]}
          </Button>
        ))}
      </section>

      {isLoading && <StateFeedback kind="loading" title="Cargando solicitudes de Tarija..." />}
      {error && <StateFeedback kind="error" title="No pudimos cargar las solicitudes" description={error} onRetry={refetch} />}
      {!isLoading && !error && requests.length === 0 && (
        <StateFeedback
          kind="empty"
          title="No hay solicitudes en esta categoría"
          description="Prueba otra categoría o publica el primer pedido."
        />
      )}
      {!isLoading && !error && requests.length > 0 && (
        <section className={styles.grid} aria-label="Solicitudes publicadas" data-motion-list>
          {requests.map((req) => (
            <RequestCard key={req.id} request={req} />
          ))}
        </section>
      )}
    </div>
  );
}
