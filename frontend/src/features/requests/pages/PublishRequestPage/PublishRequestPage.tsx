import { PublishRequestForm } from '../../components/PublishRequestForm';
import styles from './PublishRequestPage.module.css';

export function PublishRequestPage() {
  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1>Publica lo que necesitas resolver</h1>
        <p className={styles.subtitle}>
          Describe un encargo sencillo o agrega varias tareas para recibir ofertas integrales y por partes.
        </p>
      </div>
      <PublishRequestForm />
    </div>
  );
}
