import { ValidationError } from '../errors/DomainError.js';

export const PRICE_TYPES = [
  'CONFIRMED',
  'ESTIMATE',
  'DIAGNOSTIC_VISIT'
] as const;

export type PriceType = (typeof PRICE_TYPES)[number];

export interface QuoteBreakdown {
  visitFeeBs?: number;
  laborBs?: number;
  materialsBs?: number;
  extraExpensesBs?: number;
}

/** Validates that a Bolivianos (Bs) monetary amount is positive and finite. */
export function assertValidBsAmount(amount: number, fieldName = 'monto'): number {
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new ValidationError(`El ${fieldName} en Bs debe ser mayor a cero.`);
  }
  return Math.round(amount * 100) / 100;
}
