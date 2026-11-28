import { Link } from 'react-router-dom';
import { CATEGORY_LABELS } from '@/core/domain/types';
import { AvatarUploader } from '@/features/auth/components/AvatarUploader';
import { RequestCard } from '@/features/requests/components/RequestCard';
import { Card } from '@/shared/components/ui/Card';
import { StateFeedback } from '@/shared/components/ui/StateFeedback';
import { useProviderBoardPage } from './useProviderBoardPage';
import styles from './ProviderBoardPage.module.css';

export function ProviderBoardPage() {
  const {
    currentUser,
    zoneFilter,
    setZoneFilter,
    categoryFilter,
    setCategoryFilter,
    categories,
    zones,
    requests,
    isLoading,
    error,
    refetch
  } = useProviderBoardPage();

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1>Oportunidades para cotizar</h1>
          <p className={styles.subtitle}>
            {currentUser?.role === 'PROVIDER'
              ? `Sesión activa como ${currentUser.name}. Elige una solicitud para enviar tu oferta en Bs.`
              : 'Vista de prestador. Cambia tu cuenta en el selector superior para enviar cotizaciones.'}
          </p>
        </div>
        <div className={styles.filters}>
          <div className={styles.filterBox}>
            <label htmlFor="cat-filter">Oficio</label>
            <select id="cat-filter" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value as typeof categoryFilter)}>
              <option value="ALL">Todos los oficios</option>
              {categories.map((c) => <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>)}
            </select>
          </div>
          <div className={styles.filterBox}>
            <label htmlFor="zone-filter">Zona</label>
            <select id="zone-filter" value={zoneFilter} onChange={(e) => setZoneFilter(e.target.value as typeof zoneFilter)}>
              <option value="ALL">Todas las zonas</option>
              {zones.map((z) => <option key={z} value={z}>{z}</option>)}
            </select>
          </div>
        </div>
      </div>

      {currentUser?.role === 'PROVIDER' && (
        <Card className={styles.profileBanner}>
          <AvatarUploader />
          <Link to={`/prestadores/${currentUser.id}`} className={styles.profileLink}>
            Ver mi perfil público y reseñas
          </Link>
        </Card>
      )}

      {isLoading && <StateFeedback kind="loading" title="Buscando oportunidades en Tarija..." />}
      {error && <StateFeedback kind="error" title="Error al cargar tablero" description={error} onRetry={refetch} />}
      {!isLoading && !error && requests.length === 0 && (
        <StateFeedback kind="empty" title="No hay pedidos abiertos con ese filtro" description="Prueba cambiando el oficio o la zona de Tarija." />
      )}
      {!isLoading && !error && requests.length > 0 && (
        <section className={styles.grid}>
          {requests.map((req) => <RequestCard key={req.id} request={req} actionLabel="Ver y cotizar" />)}
        </section>
      )}
    </div>
  );
}
