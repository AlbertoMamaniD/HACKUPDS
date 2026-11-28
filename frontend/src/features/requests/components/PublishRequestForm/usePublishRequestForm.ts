import { zodResolver } from '@hookform/resolvers/zod';
import { useFieldArray, useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { SERVICE_CATEGORIES, TARIJA_ZONES } from '@/core/domain/types';
import { useCreateRequest } from '../../hooks/useRequestsQueries';

const publishSchema = z.object({
  title: z.string().trim().min(5, 'Describe el trabajo en al menos 5 caracteres.'),
  description: z.string().trim().min(10, 'Agrega un poco más de detalle (mín. 10 caracteres).'),
  category: z.enum(SERVICE_CATEGORIES),
  isRemote: z.boolean(),
  zone: z.enum(TARIJA_ZONES),
  exactAddress: z.string().optional(),
  preferredSchedule: z.string().trim().min(2, 'Indica fecha o plazo deseado.'),
  budgetBs: z.string().optional(),
  tasks: z.array(z.object({ title: z.string().trim().min(3, 'Describe la tarea.'), category: z.enum(SERVICE_CATEGORIES) }))
});

export type PublishFormValues = z.infer<typeof publishSchema>;

/** Manages state, validation, and submission for publishing a single or multi-task request. */
export function usePublishRequestForm() {
  const navigate = useNavigate();
  const mutation = useCreateRequest();
  const form = useForm<PublishFormValues>({
    resolver: zodResolver(publishSchema),
    defaultValues: {
      title: '',
      description: '',
      category: 'errands',
      isRemote: false,
      zone: 'Central',
      exactAddress: '',
      preferredSchedule: 'Esta tarde',
      budgetBs: '',
      tasks: []
    }
  });
  const tasksArray = useFieldArray({ control: form.control, name: 'tasks' });
  const isRemote = form.watch('isRemote');

  const onSubmit = form.handleSubmit(async (values) => {
    const parsedBudget = values.budgetBs?.trim() ? Number(values.budgetBs) : undefined;
    const created = await mutation.mutateAsync({
      title: values.title,
      description: values.description,
      category: values.category,
      isRemote: values.isRemote,
      zone: values.isRemote ? 'Remoto' : values.zone,
      exactAddress: values.exactAddress?.trim() || undefined,
      preferredSchedule: values.preferredSchedule,
      budgetBs: parsedBudget && parsedBudget > 0 ? parsedBudget : undefined,
      tasks: values.tasks.length > 0 ? values.tasks : undefined
    });
    navigate(`/solicitudes/${created.id}`);
  });

  return {
    register: form.register,
    control: form.control,
    errors: form.formState.errors,
    isRemote,
    tasks: tasksArray.fields,
    addTask: () => tasksArray.append({ title: '', category: form.getValues('category') }),
    removeTask: (index: number) => tasksArray.remove(index),
    onSubmit,
    isPending: mutation.isPending,
    submitError: mutation.error instanceof Error ? mutation.error.message : null
  };
}
