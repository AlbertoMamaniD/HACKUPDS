import { PRICE_TYPE_LABELS, type RequestTask } from '@/core/domain/types';
import { Button } from '@/shared/components/ui/Button';
import { Card } from '@/shared/components/ui/Card';
import { useSubmitQuoteForm } from './useSubmitQuoteForm';
import styles from './SubmitQuoteForm.module.css';

export function SubmitQuoteForm({ requestId, tasks }: { requestId: string; tasks: RequestTask[] }) {
  const {
    pendingTasks,
    selectedTaskIds,
    toggleTask,
    register,
    errors,
    onSubmit,
    isPending,
    submittedOk,
    submitError
  } = useSubmitQuoteForm(requestId, tasks);

  if (pendingTasks.length === 0) return null;

  return (
    <Card>
      <form className={styles.form} onSubmit={onSubmit} noValidate>
        <h3>Enviar mi cotización</h3>
        <fieldset className={styles.fieldset}>
          <legend>¿Qué tareas cubres?</legend>
          {pendingTasks.map((task) => (
            <label key={task.id} className={styles.taskCheck}>
              <input
                type="checkbox"
                checked={selectedTaskIds.includes(task.id)}
                onChange={() => toggleTask(task.id)}
              />
              <span>{task.title}</span>
            </label>
          ))}
        </fieldset>
        <div className={styles.row}>
          <div className={styles.field}>
            <label htmlFor="quote-total">Precio total (Bs)</label>
            <input id="quote-total" type="number" min="1" step="1" placeholder="Ej. 120" {...register('totalBs')} />
            {errors.totalBs && <span className={styles.error}>{errors.totalBs.message}</span>}
          </div>
          <div className={styles.field}>
            <label htmlFor="quote-type">Tipo de monto</label>
            <select id="quote-type" {...register('priceType')}>
              {(['CONFIRMED', 'ESTIMATE', 'DIAGNOSTIC_VISIT'] as const).map((pt) => (
                <option key={pt} value={pt}>{PRICE_TYPE_LABELS[pt]}</option>
              ))}
            </select>
          </div>
        </div>
        <div className={styles.row}>
          <div className={styles.field}>
            <label htmlFor="quote-avail">¿Cuándo puedes atender?</label>
            <input id="quote-avail" placeholder="Ej. Sábado de 09:00 a 11:00" {...register('availabilityText')} />
            {errors.availabilityText && <span className={styles.error}>{errors.availabilityText.message}</span>}
          </div>
          <div className={styles.field}>
            <label htmlFor="quote-materials">Materiales en Bs (opcional)</label>
            <input id="quote-materials" type="number" min="0" placeholder="Ej. 20" {...register('materialsBs')} />
          </div>
        </div>
        <div className={styles.field}>
          <label htmlFor="quote-summary">Qué incluye tu propuesta</label>
          <textarea id="quote-summary" rows={2} placeholder="Explica herramientas, materiales o entrega incluida" {...register('includedSummary')} />
          {errors.includedSummary && <span className={styles.error}>{errors.includedSummary.message}</span>}
        </div>
        {submitError && <p className={styles.error} role="alert">{submitError}</p>}
        {submittedOk && <p className={styles.ok}>Cotización enviada correctamente.</p>}
        <Button type="submit" disabled={isPending || selectedTaskIds.length === 0}>
          {isPending ? 'Enviando...' : 'Enviar cotización'}
        </Button>
      </form>
    </Card>
  );
}
