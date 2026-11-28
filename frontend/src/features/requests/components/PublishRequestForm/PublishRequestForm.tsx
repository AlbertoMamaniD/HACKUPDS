import { Plus, Trash2 } from 'lucide-react';
import { Controller } from 'react-hook-form';
import { CATEGORY_LABELS, SERVICE_CATEGORIES, TARIJA_ZONES } from '@/core/domain/types';
import { Button } from '@/shared/components/ui/Button';
import { Card } from '@/shared/components/ui/Card';
import { Select } from '@/shared/components/ui/Select';
import { usePublishRequestForm } from './usePublishRequestForm';
import styles from './PublishRequestForm.module.css';

const CATEGORY_OPTIONS = SERVICE_CATEGORIES.map((c) => ({ value: c, label: CATEGORY_LABELS[c] }));
const ZONE_OPTIONS = TARIJA_ZONES.filter((z) => z !== 'Remoto').map((z) => ({ value: z, label: z }));

export function PublishRequestForm() {
  const { register, control, errors, isRemote, tasks, addTask, removeTask, onSubmit, isPending, submitError } =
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
            <Controller
              control={control}
              name="category"
              render={({ field }) => (
                <Select
                  id="req-cat"
                  value={field.value}
                  onValueChange={field.onChange}
                  options={CATEGORY_OPTIONS}
                />
              )}
            />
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
              <Controller
                control={control}
                name="zone"
                render={({ field }) => (
                  <Select
                    aria-label="Zona en Tarija"
                    value={field.value}
                    onValueChange={field.onChange}
                    options={ZONE_OPTIONS}
                  />
                )}
              />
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
          <div key={task.id} className={styles.taskRow} data-motion-enter>
            <input aria-label={`Tarea ${idx + 1}`} placeholder="Ej. Reparar fuga en baño" {...register(`tasks.${idx}.title`)} />
            <Controller
              control={control}
              name={`tasks.${idx}.category`}
              render={({ field }) => (
                <Select
                  aria-label={`Oficio tarea ${idx + 1}`}
                  value={field.value}
                  onValueChange={field.onChange}
                  options={CATEGORY_OPTIONS}
                />
              )}
            />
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
