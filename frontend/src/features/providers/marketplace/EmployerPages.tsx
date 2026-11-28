import { Fragment, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, ArrowRight, BriefcaseBusiness, MapPin, Megaphone, Phone, Plus, Star } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { CATEGORY_LABELS, SERVICE_CATEGORIES, type ServiceCategory } from '@/core/domain/types';
import { accountApi, type Worker, type WorkerSort } from '@/core/infrastructure/accountApi';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { RequestCard } from '@/features/requests/components/RequestCard';
import { useRequestsList } from '@/features/requests/hooks/useRequestsQueries';
import { StateFeedback } from '@/shared/components/ui/StateFeedback';
import styles from '@/shared/styles/marketplace.module.css';
import { categoryGroups, categoryIcons } from './categories';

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
        <Link to="/oficios">Ver todos <ArrowRight size={16} /></Link>
      </div>
      <div className={styles.categoryGroups}>
        {categoryGroups.map((group) => (
          <section key={group.title}>
            <h3>{group.title}</h3>
            {group.categories.map((category) => {
              const Icon = categoryIcons[category];
              return (
                <Link key={category} to={'/oficios/' + category} className={styles.category}>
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
  return (
    <article className={styles.worker}>
      {worker.sponsored && <span className={styles.sponsored}><Megaphone size={14} /> Patrocinado</span>}
      <div className={styles.person}>
        {worker.photo ? <img className={styles.avatar} src={worker.photo} alt="" />
          : <span className={styles.avatar} aria-hidden="true">{worker.initials}</span>}
        <div><h2>{worker.name}</h2><p>{worker.headline}</p></div>
      </div>
      <p className={styles.workerBio}>{worker.bio}</p>
      <div className={styles.tags}>{worker.categories.map((item) => <span key={item}>{CATEGORY_LABELS[item]}</span>)}</div>
      <div className={styles.stats}>
        <span><MapPin size={16} /> {worker.zone}</span>
        <span><Star size={16} /> {worker.rating === null ? 'Sin reseñas' : worker.rating.toFixed(1)}</span>
        <span><BriefcaseBusiness size={16} /> {worker.completed} {worker.completed === 1 ? 'trabajo' : 'trabajos'}</span>
      </div>
      <footer className={styles.cardActions}>
        <Link to={'/prestadores/' + worker.userId + (category ? '?category=' + category : '')}>Ver perfil <ArrowRight size={16} /></Link>
        {worker.phone ? <a className={styles.secondary} href={'tel:+591' + worker.phone}><Phone size={16} /> {worker.phone}</a>
          : <span className={styles.small}>{worker.demo ? 'Contacto de demostración' : 'Sin celular publicado'}</span>}
      </footer>
    </article>
  );
}

export function DirectoryPage() {
  const params = useParams<{ category: string }>();
  const category = SERVICE_CATEGORIES.find((item) => item === params.category);
  const [sort, setSort] = useState<WorkerSort>('rating');
  const { currentUser, ad } = useAuth();
  const workers = useQuery({
    queryKey: ['directory', category, sort],
    queryFn: () => accountApi.directory(category, sort)
  });

  return (
    <div className={styles.flow}>
      <Link className={styles.back} to="/empleador"><ArrowLeft size={17} /> Oficios</Link>
      <div className={styles.sectionHead}>
        <h1>{category ? CATEGORY_LABELS[category] : 'Directorio de trabajadores'}</h1>
        <label className={styles.sort}>Ordenar por
          <select value={sort} onChange={(event) => setSort(event.target.value as WorkerSort)}>
            <option value="rating">Mejor calificación</option>
            <option value="completed">Más trabajos realizados</option>
          </select>
        </label>
      </div>
      {workers.isPending && <StateFeedback kind="loading" title="Buscando trabajadores…" />}
      {workers.isError && <StateFeedback kind="error" title="No pudimos cargar el directorio" onRetry={() => void workers.refetch()} />}
      {workers.data?.length === 0 && <StateFeedback kind="empty" title="Aún no hay trabajadores en este oficio"
        description="Publica una solicitud para recibir ofertas." />}
      <div className={styles.workerList}>
        {workers.data?.map((worker, index) => (
          <Fragment key={worker.userId}>
            <WorkerCard worker={worker} category={category} />
            {index === Math.min(1, workers.data.length - 2) && (ad || currentUser?.demo) && (
              <aside className={styles.ad} aria-label="Anuncio">
                <Megaphone size={20} />
                <div><small>Anuncio</small><strong>{ad?.title ?? 'Destaca tus servicios'}</strong></div>
                {ad ? <a href={ad.url} target="_blank" rel="noopener noreferrer sponsored">Ver anuncio <ArrowRight size={16} /></a>
                  : <Link to="/?destino=boost">Probar como trabajador <ArrowRight size={16} /></Link>}
              </aside>
            )}
          </Fragment>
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
      <div className={styles.requestGrid}>{own.map((request) => <RequestCard key={request.id} request={request} actionLabel="Ver ofertas y asignaciones" />)}</div>
    </section>
  );
}
