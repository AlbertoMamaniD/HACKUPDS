import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { marketplaceApi } from '@/core/infrastructure/marketplaceApi';

/** Handles job completion confirmation and review submission for an assignment. */
export function useJobAssignmentCard(requestId: string, assignmentId: string) {
  const client = useQueryClient();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [reviewed, setReviewed] = useState(false);

  const completeMutation = useMutation({
    mutationFn: () => marketplaceApi.confirmCompletion(assignmentId),
    onSuccess: () => client.invalidateQueries({ queryKey: ['request', requestId] })
  });

  const reviewMutation = useMutation({
    mutationFn: () => marketplaceApi.createReview(assignmentId, { rating, comment }),
    onSuccess: () => {
      setReviewed(true);
      void client.invalidateQueries({ queryKey: ['request', requestId] });
      void client.invalidateQueries({ queryKey: ['directory'] });
    }
  });

  return {
    rating,
    setRating,
    comment,
    setComment,
    reviewed,
    confirmCompletion: () => completeMutation.mutate(),
    isCompleting: completeMutation.isPending,
    submitReview: (e: React.FormEvent) => {
      e.preventDefault();
      if (!rating) return;
      reviewMutation.mutate();
    },
    isReviewing: reviewMutation.isPending,
    error:
      (completeMutation.error instanceof Error && completeMutation.error.message) ||
      (reviewMutation.error instanceof Error && reviewMutation.error.message) ||
      null
  };
}
