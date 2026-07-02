import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** priceCents (e.g. 4500) -> "$45.00" */
export function formatMoney(cents: number, currency = 'USD') {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(cents / 100);
}

/** "$45.00" style input -> integer cents, safe against float rounding */
export function dollarsToCents(dollars: string | number) {
  const value = typeof dollars === 'string' ? parseFloat(dollars || '0') : dollars;
  if (Number.isNaN(value)) return 0;
  return Math.round(value * 100);
}

export function centsToDollarsInput(cents: number) {
  return (cents / 100).toFixed(2);
}
