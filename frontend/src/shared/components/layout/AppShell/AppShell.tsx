import { useEffect, useState, type ReactNode } from 'react';
import { ArrowLeftRight, Bell, BriefcaseBusiness, ClipboardList, DoorOpen, LayoutGrid, Moon, Sun } from 'lucide-react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { PwaStatusBanner } from '@/shared/components/pwa';
import styles from '@/shared/styles/marketplace.module.css';

export function AppShell({ children }: { children: ReactNode }) {
  const { currentUser, logout } = useAuth();
  const { pathname, search } = useLocation();
  const [theme, setTheme] = useState(() => localStorage.getItem('chamba_theme') ??
    (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  const [failure, setFailure] = useState(false);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('chamba_theme', theme);
  }, [theme]);
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  const isWorker = currentUser?.role === 'PROVIDER';
  const inWorkspace = pathname !== '/' && !currentUser?.needsProfile;
  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link to="/" className={styles.brand}><img src="/favicon.svg" width={32} height={32} alt="" /> Primera Chamba</Link>
          <div className={styles.headerActions}>
            {currentUser?.demo && <span className={styles.demo}>Demo</span>}
            <button className={styles.icon} type="button" aria-label={theme === 'dark' ? 'Activar modo claro' : 'Activar modo oscuro'}
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
              {theme === 'dark' ? <Sun size={21} /> : <Moon size={21} />}
            </button>
            <button className={styles.icon} type="button" aria-label="Cerrar sesión" onClick={() => {
              setFailure(false);
              void logout().catch(() => setFailure(true));
            }}><DoorOpen size={21} /></button>
          </div>
        </div>
      </header>
      <main className={styles.main}>
        {failure && <p className={styles.error} role="alert">No pudimos cerrar tu sesión. Inténtalo de nuevo.</p>}
        <PwaStatusBanner />
        {children}
      </main>
      {inWorkspace && <nav className={styles.nav} aria-label="Navegación principal">
        {isWorker ? <>
          <Link to="/prestador" aria-current={pathname === '/prestador' && !search ? 'page' : undefined}><BriefcaseBusiness size={19} /> Trabajos</Link>
          <Link to="/prestador?vista=avisos" aria-current={pathname === '/prestador' && search.includes('vista=avisos') ? 'page' : undefined}><Bell size={19} /> Avisos</Link>
        </> : <>
          <Link to="/empleador" aria-current={pathname === '/empleador' || pathname.startsWith('/oficios') ? 'page' : undefined}><LayoutGrid size={19} /> Oficios</Link>
          <NavLink to="/mis-solicitudes"><ClipboardList size={19} /> Mis solicitudes</NavLink>
        </>}
        <Link to="/"><ArrowLeftRight size={19} /> Cambiar modo</Link>
      </nav>}
    </div>
  );
}
