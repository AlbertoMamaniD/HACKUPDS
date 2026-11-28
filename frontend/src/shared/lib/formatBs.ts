/** Formats a Bolivianos (Bs) monetary value cleanly for Tarija UI. */
export function formatBs(amount: number): string {
  const formatted = Number.isInteger(amount) ? String(amount) : amount.toFixed(2);
  return `${formatted} Bs`;
}
