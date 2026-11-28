import { useEffect, useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowRight, Bell, BriefcaseBusiness, Megaphone, Pencil } from 'lucide-react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { CATEGORY_LABELS, SERVICE_CATEGORIES, TARIJA_ZONES, type ServiceCategory, type ServiceZone } from '@/core/domain/types';
import { accountApi, type Services } from '@/core/infrastructure/accountApi';
import { ApiRequestError } from '@/core/infrastructure/httpClient';
import { marketplaceApi } from '@/core/infrastructure/marketplaceApi';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { RequestCard } from '@/features/requests/components/RequestCard';
import { StateFeedback } from '@/shared/components/ui/StateFeedback';
import styles from '@/shared/styles/marketplace.module.css';

function ServicesForm({ services, zone, onSave, onCancel, pending }: {
  services?: Services;
  zone: ServiceZone;
  onSave: (services: Services) => void;
  onCancel?: () => void;
  pending: boolean;
}) {
  const [selected, setSelected] = useState<ServiceCategory[]>(services?.categories ?? []);
  const [failure, setFailure] = useState('');

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected.length) return setFailure('Selecciona al menos un oficio.');
    const fields = new FormData(event.currentTarget);
    onSave({
      headline: String(fields.get('headline')), bio: String(fields.get('bio')),
      zone: String(fields.get('zone')) as ServiceZone, categories: selected
    });
  }

  return (
    <form className={styles.form} onSubmit={save} id="servicios">
      <label>¿Qué servicios ofreces?<input name="headline" required minLength={8} maxLength={90}
        placeholder="Ej. Instalaciones eléctricas a domicilio" defaultValue={services?.headline} /></label>
      <label>Cuéntanos qué puedes hacer<textarea name="bio" required minLength={12} maxLength={500}
        rows={3} placeholder="Ej. Reparo enchufes e instalo luminarias." defaultValue={services?.bio} /></label>
      <label>Zona<select name="zone" defaultValue={services?.zone ?? zone}>
        {TARIJA_ZONES.map((item) => <option key={item}>{item}</option>)}
      </select></label>
      <fieldset className={styles.checks}>
        <legend>Tus oficios</legend>
        {SERVICE_CATEGORIES.map((item) => (
          <label key={item}>
            <input type="checkbox" checked={selected.includes(item)} onChange={(event) => {
              setFailure('');
              setSelected(event.currentTarget.checked ? [...selected, item] : selected.filter((value) => value !== item));
            }} /> {CATEGORY_LABELS[item]}
          </label>
        ))}
      </fieldset>
      {failure && <p className={styles.error} role="alert">{failure}</p>}
      <div className={styles.actions}>
        <button className={styles.primary} disabled={pending}>{pending ? 'Guardando…' : 'Guardar servicios'} <ArrowRight size={18} /></button>
        {onCancel && <button className={styles.secondary} type="button" onClick={onCancel}>Cancelar</button>}
      </div>
    </form>
  );
}

export function WorkerWorkspace() {
  const { currentUser } = useAuth();
  const id = currentUser!.id;
  const queries = useQueryClient();
  const [params, setParams] = useSearchParams();
  const { hash } = useLocation();
  const notices = params.get('vista') === 'avisos';
  const seenKey = 'primera_chamba_seen_' + id;
  const [seen, setSeen] = useState(() => new Set((localStorage.getItem(seenKey) ?? '').split(',').filter(Boolean)));
  const [filter, setFilter] = useState<ServiceCategory | ''>('');
  const [editing, setEditing] = useState(false);
  const profile = useQuery({
    queryKey: ['worker-services', id],
    queryFn: async () => {
      try {
        return (await marketplaceApi.getProviderProfile(id)).profile;
      } catch (error) {
        if (error instanceof ApiRequestError && error.status === 404) return null;
        throw error;
      }
    }
  });
  useEffect(() => {
    if (hash === '#boost' && profile.data && !editing) {
      document.getElementById('boost')?.scrollIntoView({ block: 'center' });
    }
  }, [hash, profile.data, editing]);

  const jobs = useQuery({
    queryKey: ['requests', 'all'],
    queryFn: () => marketplaceApi.listRequests(),
    enabled: Boolean(profile.data),
    refetchInterval: 25_000
  });
  const save = useMutation({
    mutationFn: accountApi.saveServices,
    onSuccess: async () => {
      await queries.invalidateQueries({ queryKey: ['worker-services', id] });
      void queries.invalidateQueries({ queryKey: ['directory'] });
      setEditing(false);
    }
  });
  const boost = useMutation({
    mutationFn: accountApi.demoBoost,
    onSuccess: () => queries.invalidateQueries({ queryKey: ['directory'] })
  });
  const available = (jobs.data ?? []).filter((job) =>
    job.clientId !== id && job.tasks.some(({ status }) => status === 'PENDING')
  );
  const matching = available.filter(({ tasks }) =>
    tasks.some(({ status, category }) => status === 'PENDING' && profile.data?.categories.includes(category))
  );
  const unread = matching.filter(({ id: requestId }) => !seen.has(requestId)).length;
  const visible = notices ? matching : available.filter(({ tasks }) =>
    !filter || tasks.some(({ status, category }) => status === 'PENDING' && category === filter)
  );

  function markSeen() {
    const next = new Set([...seen, ...matching.map(({ id: requestId }) => requestId)]);
    localStorage.setItem(seenKey, [...next].slice(-500).join(','));
    setSeen(next);
  }

  if (profile.isPending) return <StateFeedback kind="loading" title="Cargando tus servicios…" />;
  if (profile.isError) return <StateFeedback kind="error" title="No pudimos cargar tus servicios" onRetry={() => void profile.refetch()} />;

  if (!profile.data || editing) {
    return (
      <section className={styles.formPanel}>
        <h1>{profile.data ? 'Edita tus servicios' : '¿Qué sabes hacer?'}</h1>
        <p>Publica tus oficios para aparecer en el directorio y recibir avisos de chambas que encajen contigo.</p>
        {save.isError && <p className={styles.error} role="alert">{save.error.message}</p>}
        <ServicesForm services={profile.data ?? undefined} zone={currentUser!.zone} pending={save.isPending}
          onSave={(data) => save.mutate(data)} onCancel={profile.data ? () => setEditing(false) : undefined} />
      </section>
    );
  }

  return (
    <div className={styles.flow}>
      <section className={styles.hero}>
        <div><h1>Aquí hay chamba.</h1><p>Explora solicitudes o revisa las que coinciden con tus oficios.</p></div>
        <button className={styles.darkButton} onClick={() => setEditing(true)}><Pencil size={17} /> Mis servicios</button>
      </section>
      <nav className={styles.tabs} aria-label="Trabajos y avisos">
        <button aria-pressed={!notices} onClick={() => setParams({})}><BriefcaseBusiness size={18} /> Trabajos</button>
        <button aria-pressed={notices} onClick={() => setParams({ vista: 'avisos' })}><Bell size={18} /> Avisos {unread > 0 && <b>{unread}</b>}</button>
      </nav>
      <section className={styles.flow} aria-label={notices ? 'Avisos' : 'Trabajos disponibles'}>
        <div className={styles.sectionHead}>
          <h2>{notices ? 'Para tus oficios' : 'Chambas disponibles'}</h2>
          {notices ? (
            unread > 0 && <button className={styles.secondary} onClick={markSeen}>Marcar como leídos</button>
          ) : <label className={styles.sort}>Oficio
            <select value={filter} onChange={(event) => setFilter(event.target.value as ServiceCategory | '')}>
              <option value="">Todos los oficios</option>
              {SERVICE_CATEGORIES.map((item) => <option key={item} value={item}>{CATEGORY_LABELS[item]}</option>)}
            </select>
          </label>}
        </div>
        {jobs.isPending && <StateFeedback kind="loading" title="Buscando chambas…" />}
        {jobs.isError && <StateFeedback kind="error" title="No pudimos cargar las chambas" onRetry={() => void jobs.refetch()} />}
        {jobs.isSuccess && !visible.length && <StateFeedback kind="empty"
          title={notices ? 'Aún no hay avisos para tus oficios' : 'No hay chambas disponibles para este filtro'} />}
        <div className={styles.requestGrid}>
          {visible.map((job) => <RequestCard key={job.id} request={job} actionLabel="Ver y ofrecer mi servicio" />)}
        </div>
      </section>
      {currentUser?.demo && (
        <aside className={styles.ad} id="boost">
          <Megaphone size={21} />
          <div><strong>Boost de prueba</strong><small>Destaca tu perfil durante 24 horas en tus oficios.</small></div>
          <button className={styles.secondary} disabled={boost.isPending} onClick={() => boost.mutate()}>
            {boost.isPending ? 'Activando…' : 'Activar boost'}
          </button>
          {boost.isSuccess && <p role="status">Tu perfil ya aparece como patrocinado. <Link to="/">Cambiar de modo</Link></p>}
          {boost.isError && <p role="alert" className={styles.error}>{boost.error.message}</p>}
        </aside>
      )}
    </div>
  );
}
