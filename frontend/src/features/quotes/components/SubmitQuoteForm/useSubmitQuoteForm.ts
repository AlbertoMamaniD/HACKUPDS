import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import type { RequestTask } from '@/core/domain/types';
import { useSubmitQuote } from '@/features/requests/hooks/useRequestsQueries';

const quoteSchema = z.object({
  totalBs: z.string().min(1, 'Ingresa el precio en Bs.'),
  priceType: z.enum(['CONFIRMED', 'ESTIMATE', 'DIAGNOSTIC_VISIT']),
  availabilityText: z.string().trim().min(3, 'Indica cuándo puedes atender.'),
  includedSummary: z.string().trim().min(5, 'Detalla qué incluye tu oferta.'),
  laborBs: z.string().optional(),
  materialsBs: z.string().optional()
});

type QuoteFormValues = z.infer<typeof quoteSchema>;

/** Handles provider task selection, breakdown fields, and quote submission. */
export function useSubmitQuoteForm(requestId: string, tasks: RequestTask[]) {
  const pendingTasks = tasks.filter((t) => t.status === 'PENDING');
  const [selectedTaskIds, setSelectedTaskIds] = useState<string[]>(() => pendingTasks.map((t) => t.id));
  const [submittedOk, setSubmittedOk] = useState(false);
  const mutation = useSubmitQuote(requestId);

  const form = useForm<QuoteFormValues>({
    resolver: zodResolver(quoteSchema),
    defaultValues: {
      totalBs: '',
      priceType: 'CONFIRMED',
      availabilityText: 'Mañana por la mañana',
      includedSummary: '',
      laborBs: '',
      materialsBs: ''
    }
  });

  function toggleTask(taskId: string) {
    setSelectedTaskIds((prev) =>
      prev.includes(taskId) ? prev.filter((id) => id !== taskId) : [...prev, taskId]
    );
  }

  const onSubmit = form.handleSubmit(async (values) => {
    setSubmittedOk(false);
    const total = Number(values.totalBs);
    if (!Number.isFinite(total) || total <= 0 || selectedTaskIds.length === 0) return;
    const labor = values.laborBs?.trim() ? Number(values.laborBs) : undefined;
    const materials = values.materialsBs?.trim() ? Number(values.materialsBs) : undefined;
    await mutation.mutateAsync({
      taskIds: selectedTaskIds,
      totalBs: total,
      priceType: values.priceType,
      availabilityText: values.availabilityText,
      includedSummary: values.includedSummary,
      includedTags: selectedTaskIds.length === pendingTasks.length ? ['Oferta integral'] : ['Por tarea'],
      breakdown: labor !== undefined || materials !== undefined ? { laborBs: labor, materialsBs: materials } : undefined
    });
    form.reset();
    setSubmittedOk(true);
  });

  return {
    pendingTasks,
    selectedTaskIds,
    toggleTask,
    register: form.register,
    control: form.control,
    errors: form.formState.errors,
    onSubmit,
    isPending: mutation.isPending,
    submittedOk,
    submitError: mutation.error instanceof Error ? mutation.error.message : null
  };
}
