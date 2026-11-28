import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, ArrowRight, Megaphone, Plus, Star } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { CATEGORY_LABELS, SERVICE_CATEGORIES, type ServiceCategory } from '@/core/domain/types';
import { accountApi, type Worker, type WorkerSort } from '@/core/infrastructure/accountApi';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { RequestCard } from '@/features/requests/components/RequestCard';
import { useRequestsList } from '@/features/requests/hooks/useRequestsQueries';
import { Select } from '@/shared/components/ui/Select';
import { StateFeedback } from '@/shared/components/ui/StateFeedback';
import { ButtonLink } from '@/shared/components/ui/Button/ButtonLink';
import { useListMotion } from '@/shared/hooks/useListMotion';
import styles from '@/shared/styles/marketplace.module.css';
import { categoryGroups, categoryIcons } from './categories';
import { demoProviderContact } from '../demo/demoProviderContact';

export function EmployerPage() {
  return (
    <div className={styles.flow}>
      <section className={styles.hero}>
        <div>
          <h1>Encuentra a quien te dé una mano.</h1>
          <p>Elige un oficio en Tarija o publica la chamba que necesitas resolver.</p>
        </div>
        <Link to="/publicar" className={styles.darkButton}><Plus size={20} /> Nueva solicitud</Link>
      </section>
      <div className={styles.sectionHead}>
        <h2>Explora por oficio</h2>
        <ButtonLink to="/oficios">Ver todos <ArrowRight size={16} aria-hidden="true" /></ButtonLink>
      </div>
      <div className={styles.categoryGroups} data-motion-list>
        {categoryGroups.map((group) => (
          <section key={group.title}>
            <h3>{group.title}</h3>
            {group.categories.map((category) => {
              const Icon = categoryIcons[category];
              return (
                <Link key={category} to={'/oficios/' + category} className={styles.category} data-motion-press>
                  <span><Icon size={20} /></span>{CATEGORY_LABELS[category]}<ArrowRight size={16} />
                </Link>
              );
            })}
          </section>
        ))}
      </div>
    </div>
  );
}

function WorkerCard({ worker, category }: { worker: Worker; category?: ServiceCategory }) {
  const demo = worker.demo ? demoProviderContact(worker.userId) : undefined;
  const photo = worker.photo ?? demo?.photo;
  return (
    <article className={styles.worker}>
      {worker.sponsored && <span className={styles.sponsored}><Megaphone size={14} /> Patrocinado</span>}
      <div className={styles.person}>
        {photo ? <img className={styles.avatar} src={photo} alt="" width={48} height={48} />
          : <span className={styles.avatar} aria-hidden="true">{worker.initials}</span>}
        <div>
          <h2>{worker.name}</h2>
          <div className={styles.stats}>
            {worker.rating !== null && <span><Star size={14} aria-hidden="true" /> {worker.rating.toFixed(1)}</span>}
            <span>{worker.completed} {worker.completed === 1 ? 'trabajo' : 'trabajos'}</span>
          </div>
        </div>
      </div>
      <ButtonLink className={styles.profileLink} to={'/prestadores/' + worker.userId + (category ? '?category=' + category : '')}>
        Ver perfil <ArrowRight size={16} aria-hidden="true" />
      </ButtonLink>
    </article>
  );
}

export function DirectoryPage() {
  const params = useParams<{ category: string }>();
  const category = SERVICE_CATEGORIES.find((item) => item === params.category);
  const [sort, setSort] = useState<WorkerSort>('rating');
  const workers = useQuery({
    queryKey: ['directory', category, sort],
    queryFn: () => accountApi.directory(category, sort),
    placeholderData: (items, previous) => previous?.queryKey[1] === category ? items : undefined
  });
  const list = useListMotion(workers.data?.map(({ userId }) => userId).join(',') ?? '');

  return (
    <div className={styles.flow}>
      <ButtonLink className={styles.back} to="/empleador"><ArrowLeft size={17} aria-hidden="true" /> Oficios</ButtonLink>
      <div className={styles.sectionHead}>
        <h1>{category ? CATEGORY_LABELS[category] : 'Directorio de trabajadores'}</h1>
        <label className={styles.sort}>Ordenar por
          <Select
            aria-label="Ordenar por"
            value={sort}
            onValueChange={(value) => setSort(value as WorkerSort)}
            options={[
              { value: 'rating', label: 'Mejor calificación' },
              { value: 'completed', label: 'Más trabajos realizados' }
            ]}
          />
        </label>
      </div>
      {workers.isPending && <StateFeedback kind="loading" title="Buscando trabajadores…" />}
      {workers.isError && <StateFeedback kind="error" title="No pudimos cargar el directorio" onRetry={() => void workers.refetch()} />}
      {workers.data?.length === 0 && <StateFeedback kind="empty" title="Aún no hay trabajadores en este oficio"
        description="Publica una solicitud para recibir ofertas." />}
      <div className={styles.workerList} ref={list} data-motion-list aria-busy={workers.isPlaceholderData}>
        {workers.data?.map((worker) => (
          <WorkerCard key={worker.userId} worker={worker} category={category} />
        ))}
      </div>
      {workers.data?.length === 0 && <Link className={styles.primary} to="/publicar"><Plus size={18} /> Nueva solicitud</Link>}
    </div>
  );
}

export function MyRequestsPage() {
  const { currentUser } = useAuth();
  const requests = useRequestsList();
  const own = requests.data?.filter(({ clientId }) => clientId === currentUser?.id) ?? [];
  return (
    <section className={styles.flow}>
      <div className={styles.sectionHead}>
        <h1>Mis solicitudes</h1>
        <Link to="/publicar" className={styles.primary}><Plus size={18} /> Nueva solicitud</Link>
      </div>
      {requests.isPending && <StateFeedback kind="loading" title="Cargando tus solicitudes…" />}
      {requests.isError && <StateFeedback kind="error" title="No pudimos cargar tus solicitudes" onRetry={() => void requests.refetch()} />}
      {requests.isSuccess && !own.length && <StateFeedback kind="empty" title="Todavía no publicaste ninguna chamba" />}
      <div className={styles.requestGrid} data-motion-list>{own.map((request) => <RequestCard key={request.id} request={request} actionLabel="Ver ofertas y asignaciones" />)}</div>
    </section>
  );
}
