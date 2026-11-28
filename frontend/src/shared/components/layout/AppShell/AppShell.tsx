import type { ReactNode } from 'react';
import { BarChart3, Briefcase, Compass, PlusCircle } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { AccountSwitcher } from '@/features/auth/components/AccountSwitcher';
import { PwaStatusBanner } from '@/shared/components/pwa';
import styles from './AppShell.module.css';

interface NavItem {
  to: string;
  label: string;
  icon: typeof Compass;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Explorar', icon: Compass },
  { to: '/publicar', label: 'Publicar', icon: PlusCircle },
  { to: '/prestador', label: 'Prestador', icon: Briefcase },
  { to: '/metricas', label: 'Métricas', icon: BarChart3 }
];

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <NavLink to="/" className={styles.brand}>
            <img src="/favicon.svg" alt="" width={28} height={28} />
            <span>Primera Chamba</span>
          </NavLink>
          <nav className={styles.desktopNav} aria-label="Navegación principal">
            {NAV_ITEMS.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) => (isActive ? styles.activeLink : styles.navLink)}
              >
                {label}
              </NavLink>
            ))}
          </nav>
          <AccountSwitcher />
        </div>
      </header>
      <main className={styles.main}>
        <PwaStatusBanner />
        {children}
      </main>
      <footer className={styles.footer}>
        <span>Primera Chamba · Piloto Tarija, Bolivia · Cotizaciones claras en Bs</span>
      </footer>
      <nav className={styles.mobileNav} aria-label="Navegación móvil">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) => (isActive ? styles.mobileActive : styles.mobileLink)}
          >
            <Icon size={20} aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
