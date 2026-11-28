import { Plus, Trash2 } from 'lucide-react';
import { CATEGORY_LABELS, SERVICE_CATEGORIES, TARIJA_ZONES } from '@/core/domain/types';
import { Button } from '@/shared/components/ui/Button';
import { Card } from '@/shared/components/ui/Card';
import { usePublishRequestForm } from './usePublishRequestForm';
import styles from './PublishRequestForm.module.css';

export function PublishRequestForm() {
  const { register, errors, isRemote, tasks, addTask, removeTask, onSubmit, isPending, submitError } =
    usePublishRequestForm();

  return (
    <Card>
      <form className={styles.form} onSubmit={onSubmit} noValidate>
        <div className={styles.field}>
          <label htmlFor="req-title">¿Qué necesitas resolver?</label>
          <input id="req-title" placeholder="Ej. Recoger un paquete o entregar departamento" {...register('title')} />
          {errors.title && <span className={styles.error}>{errors.title.message}</span>}
        </div>
        <div className={styles.field}>
          <label htmlFor="req-desc">Cuéntanos los detalles</label>
          <textarea id="req-desc" rows={3} placeholder="Qué hay que hacer, medidas, horarios o entregas" {...register('description')} />
          {errors.description && <span className={styles.error}>{errors.description.message}</span>}
        </div>
        <div className={styles.row}>
          <div className={styles.field}>
            <label htmlFor="req-cat">Categoría</label>
            <select id="req-cat" {...register('category')}>
              {SERVICE_CATEGORIES.map((c) => (
                <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>
              ))}
            </select>
          </div>
          <div className={styles.field}>
            <label htmlFor="req-schedule">¿Cuándo lo necesitas?</label>
            <input id="req-schedule" placeholder="Ej. Hoy por la tarde / Sábado" {...register('preferredSchedule')} />
            {errors.preferredSchedule && <span className={styles.error}>{errors.preferredSchedule.message}</span>}
          </div>
        </div>
        <div className={styles.row}>
          <div className={styles.field}>
            <label className={styles.checkbox}>
              <input type="checkbox" {...register('isRemote')} />
              <span>Es un servicio remoto</span>
            </label>
            {!isRemote && (
              <select aria-label="Zona en Tarija" {...register('zone')}>
                {TARIJA_ZONES.filter((z) => z !== 'Remoto').map((z) => (
                  <option key={z} value={z}>{z}</option>
                ))}
              </select>
            )}
          </div>
          <div className={styles.field}>
            <label htmlFor="req-budget">Presupuesto estimado en Bs (opcional)</label>
            <input id="req-budget" type="number" min="1" step="1" placeholder="Ej. 150" {...register('budgetBs')} />
          </div>
        </div>
        <div className={styles.field}>
          <label htmlFor="req-address">Dirección exacta (oculta hasta elegir oferta)</label>
          <input id="req-address" placeholder="Calle y número (solo se comparte al contratar)" {...register('exactAddress')} />
        </div>
        <div className={styles.tasksHeader}>
          <span>¿Incluye varias tareas o distintos oficios?</span>
          <Button variant="secondary" onClick={addTask}>
            <Plus size={16} aria-hidden="true" />
            Agregar tarea
          </Button>
        </div>
        {tasks.map((task, idx) => (
          <div key={task.id} className={styles.taskRow}>
            <input aria-label={`Tarea ${idx + 1}`} placeholder="Ej. Reparar fuga en baño" {...register(`tasks.${idx}.title`)} />
            <select aria-label={`Oficio tarea ${idx + 1}`} {...register(`tasks.${idx}.category`)}>
              {SERVICE_CATEGORIES.map((c) => (
                <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>
              ))}
            </select>
            <Button variant="ghost" aria-label="Quitar tarea" onClick={() => removeTask(idx)}>
              <Trash2 size={16} aria-hidden="true" />
            </Button>
          </div>
        ))}
        {submitError && <p className={styles.error} role="alert">{submitError}</p>}
        <Button type="submit" fullWidth disabled={isPending}>
          {isPending ? 'Publicando...' : 'Publicar solicitud y recibir ofertas'}
        </Button>
      </form>
    </Card>
  );
}
