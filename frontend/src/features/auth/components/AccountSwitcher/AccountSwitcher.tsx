import { UserCheck } from 'lucide-react';
import { useAccountSwitcher } from './useAccountSwitcher';
import styles from './AccountSwitcher.module.css';

export function AccountSwitcher() {
  const { currentUser, accounts, switching, handleChange } = useAccountSwitcher();
  if (!currentUser) return null;

  return (
    <div className={styles.wrapper}>
      <UserCheck size={16} aria-hidden="true" className={styles.icon} />
      <label htmlFor="demo-account-select" className={styles.srOnly}>
        Cambiar cuenta de demostración
      </label>
      <select
        id="demo-account-select"
        className={styles.select}
        value={currentUser.id}
        disabled={switching}
        onChange={(e) => void handleChange(e.target.value)}
      >
        {accounts.map((acc) => (
          <option key={acc.id} value={acc.id}>
            {acc.name} ({acc.role === 'CLIENT' ? 'Cliente' : 'Prestador'})
          </option>
        ))}
      </select>
    </div>
  );
}
