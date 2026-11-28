import { Download, WifiOff } from 'lucide-react';
import { Button } from '../ui/Button';
import { usePwaStatusBanner } from './usePwaStatusBanner';
import styles from './PwaStatusBanner.module.css';

export function PwaStatusBanner({ showInstall = true }: { showInstall?: boolean }) {
  const { isOnline, canInstall, triggerInstall } = usePwaStatusBanner();
  const showInstallPrompt = showInstall && canInstall;
  if (isOnline && !showInstallPrompt) return null;

  return (
    <div className={styles.stack}>
      {!isOnline && (
        <div className={styles.offline} role="status">
          <WifiOff size={18} aria-hidden="true" />
          <span>Sin conexión. Las cotizaciones nuevas requieren internet para actualizarse.</span>
        </div>
      )}
      {showInstallPrompt && (
        <div className={styles.install}>
          <span>Instala Primera Chamba en tu celular o computadora para abrirla más rápido.</span>
          <Button variant="secondary" onClick={triggerInstall}>
            <Download size={16} aria-hidden="true" />
            Instalar app
          </Button>
        </div>
      )}
    </div>
  );
}
