import { useState, type FormEvent } from 'react';
import { ArrowRight, BriefcaseBusiness, Camera, MapPin, UsersRound } from 'lucide-react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import styles from '@/shared/styles/marketplace.module.css';

export function LoginPage() {
  const { accounts, demoEnabled, googleEnabled, error, switchUser } = useAuth();
  const [params] = useSearchParams();
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState('');
  const navigate = useNavigate();

  async function enterDemo() {
    const demo = accounts.find(({ id }) => id === 'client-lucia') ?? accounts[0];
    if (!demo) return;
    setBusy(true);
    setFailure('');
    try {
      await switchUser(demo.id);
      navigate('/', { replace: true });
    } catch {
      setFailure('No pudimos abrir la demo. Vuelve a intentarlo.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className={styles.login}>
      <div className={styles.loginHero}>
        <img className={styles.brandMark} src="/favicon.svg" alt="" width={56} height={56} />
        <strong>Primera Chamba</strong>
        <h1>La chamba<br />está cerca.</h1>
        <span><MapPin size={17} /> Tarija, Bolivia</span>
      </div>
      <section className={styles.loginActions}>
        <h2>Entra a Primera Chamba</h2>
        <p>Encuentra a quien te dé una mano u ofrece lo que sabes hacer.</p>
        {googleEnabled ? (
          <a className={styles.google} href="/api/v1/auth/google">
            <span aria-hidden="true">G</span> Continuar con Google <ArrowRight size={18} />
          </a>
        ) : (
          <>
            <button className={styles.google} disabled><span aria-hidden="true">G</span> Continuar con Google</button>
            <p className={styles.small}>El acceso con Google aún no está configurado.</p>
          </>
        )}
        {demoEnabled && <button className={styles.secondary} disabled={busy || !accounts.length} onClick={enterDemo}>
          {busy ? 'Abriendo demo…' : 'Probar el modo demo'}
        </button>}
        {(error || failure || params.get('acceso') === 'google') && (
          <p role="alert" className={styles.error}>{error || failure || 'No pudimos iniciar sesión con Google. Inténtalo de nuevo.'}</p>
        )}
      </section>
    </main>
  );
}

export function RegistrationPage() {
  const { currentUser, register } = useAuth();
  const [photo, setPhoto] = useState<string>();
  const [photoReading, setPhotoReading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState('');
  const [photoFailure, setPhotoFailure] = useState('');

  async function choosePhoto(file?: File) {
    setPhoto(undefined);
    setPhotoFailure('');
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 12_000_000) {
      setPhotoFailure('Elige una imagen JPG, PNG o WebP de hasta 12 MB.');
      return;
    }
    setPhotoReading(true);
    const url = URL.createObjectURL(file);
    try {
      const source = new Image();
      source.src = url;
      await source.decode();
      const scale = Math.min(1, 384 / Math.max(source.naturalWidth, source.naturalHeight));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(source.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(source.naturalHeight * scale));
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Canvas unavailable');
      context.fillStyle = '#fff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(source, 0, 0, canvas.width, canvas.height);
      setPhoto(canvas.toDataURL('image/jpeg', .85));
    } catch {
      setPhotoFailure('No pudimos leer la foto. Elige otra imagen.');
    } finally {
      URL.revokeObjectURL(url);
      setPhotoReading(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setBusy(true);
    setFailure('');
    try {
      await register({
        name: String(fields.get('name')), phone: String(fields.get('phone')).replace(/\s/g, ''),
        identity: String(fields.get('identity')), photo
      });
    } catch (error) {
      setFailure(error instanceof Error ? error.message : 'No pudimos guardar tu registro.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className={styles.formPanel}>
      <h1>Completa tu perfil</h1>
      <p>Tu carnet es privado. Tu celular y tu foto se muestran en el directorio cuando publicas tus servicios.</p>
      <form className={styles.form} onSubmit={submit}>
        <label className={styles.photo}>
          {photo ? <img src={photo} alt="Vista previa" /> : <Camera size={24} />}
          <span>Foto de perfil (opcional)</span>
          <input type="file" accept="image/png,image/jpeg,image/webp" disabled={photoReading || busy}
            onChange={(event) => void choosePhoto(event.currentTarget.files?.[0])} />
        </label>
        {photoFailure && <p className={styles.error} role="alert">{photoFailure}</p>}
        <label>Nombre completo<input autoComplete="name" name="name" defaultValue={currentUser?.name}
          required minLength={3} maxLength={100} /></label>
        <label>Celular<input type="tel" autoComplete="tel" name="phone" required placeholder="70123456"
          title="Celular boliviano de 8 dígitos, con +591 opcional" pattern="(\+?591\s*)?[67][0-9\s]{7,13}" /></label>
        <label>Carnet de identidad<input name="identity" required maxLength={17} placeholder="1234567"
          title="Número de carnet y complemento opcional, por ejemplo 1234567-1A" /></label>
        {failure && <p className={styles.error} role="alert">{failure}</p>}
        <button className={styles.primary} disabled={busy || photoReading}>{busy ? 'Guardando…' : 'Guardar y continuar'} <ArrowRight size={18} /></button>
      </form>
    </section>
  );
}

export function RolePage() {
  const { currentUser, chooseRole } = useAuth();
  const [params] = useSearchParams();
  const boost = params.get('destino') === 'boost';
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState('');
  const navigate = useNavigate();
  if (!currentUser) return <Navigate to="/" replace />;

  async function choose(role: 'CLIENT' | 'PROVIDER') {
    setBusy(true);
    setFailure('');
    try {
      await chooseRole(role);
      navigate(role === 'CLIENT' ? '/empleador' : boost ? '/prestador#boost' : '/prestador');
    } catch (error) {
      setFailure(error instanceof Error ? error.message : 'No pudimos cambiar de modo.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className={styles.rolePage}>
      <div className={styles.hero}>
        <h1>¿Qué chamba toca hoy?</h1>
        <p>{boost ? 'Entra como trabajador para activar el boost de prueba de 24 horas.' :
          `Hola, ${currentUser.name.split(' ')[0]}. Elige cómo quieres usar Primera Chamba.`}</p>
      </div>
      <div className={styles.roles}>
        <button className={styles.role} onClick={() => void choose('CLIENT')} disabled={busy}>
          <UsersRound size={26} />
          <span><strong>Soy empleador</strong><small>Necesito una mano con una chamba.</small></span>
          <ArrowRight size={20} />
        </button>
        <button className={styles.role} onClick={() => void choose('PROVIDER')} disabled={busy}>
          <BriefcaseBusiness size={26} />
          <span><strong>Soy trabajador</strong><small>¡Tengo oficio y busco chamba!</small></span>
          <ArrowRight size={20} />
        </button>
      </div>
      {failure && <p className={styles.error} role="alert">{failure}</p>}
    </section>
  );
}
