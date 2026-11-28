import { PlusCircle, Search, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CATEGORY_LABELS, SERVICE_CATEGORIES } from '@/core/domain/types';
import { StateFeedback } from '@/shared/components/ui/StateFeedback';
import { RequestCard } from '../../components/RequestCard';
import { useExplorePage } from './useExplorePage';
import styles from './ExplorePage.module.css';

export function ExplorePage() {
  const { selectedCategory, setSelectedCategory, searchTerm, setSearchTerm, requests, isLoading, error, refetch } =
    useExplorePage();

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

      <div className={styles.controls}>
        <div className={styles.searchWrap}>
          <Search size={16} aria-hidden="true" className={styles.searchIcon} />
          <label htmlFor="explore-search" className={styles.srOnly}>Buscar chambas o zonas</label>
          <input
            id="explore-search"
            type="search"
            className={styles.searchInput}
            placeholder="Buscar oficio, tarea o zona (ej. Senac, ducha, remoto)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className={styles.filters} role="group" aria-label="Filtrar por categoría">
          <button
            type="button"
            className={!selectedCategory ? styles.chipActive : styles.chip}
            onClick={() => setSelectedCategory(undefined)}
          >
            Todas
          </button>
          {SERVICE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={selectedCategory === cat ? styles.chipActive : styles.chip}
              onClick={() => setSelectedCategory(cat)}
            >
              {CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>
      </div>

      {isLoading && <StateFeedback kind="loading" title="Cargando solicitudes de Tarija..." />}
      {error && <StateFeedback kind="error" title="No pudimos cargar las solicitudes" description={error} onRetry={refetch} />}
      {!isLoading && !error && requests.length === 0 && (
        <StateFeedback
          kind="empty"
          title="No hay solicitudes que coincidan"
          description="Prueba otra categoría o limpia el buscador para ver todos los pedidos en Tarija."
        />
      )}
      {!isLoading && !error && requests.length > 0 && (
        <section className={styles.grid} aria-label="Solicitudes publicadas">
          {requests.map((req) => (
            <RequestCard key={req.id} request={req} />
          ))}
        </section>
      )}
    </div>
  );
}
