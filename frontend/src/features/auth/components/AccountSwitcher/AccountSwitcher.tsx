import { UserCheck } from 'lucide-react';
import { Select } from '@/shared/components/ui/Select';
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
      <Select
        id="demo-account-select"
        compact
        className={styles.select}
        value={currentUser.id}
        disabled={switching}
        onValueChange={(val) => void handleChange(val)}
        options={accounts.map((acc) => ({
          value: acc.id,
          label: `${acc.name} (${acc.role === 'CLIENT' ? 'Cliente' : 'Prestador'})`
        }))}
      />
    </div>
  );
}
