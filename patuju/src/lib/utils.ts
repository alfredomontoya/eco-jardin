import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function formatBs(value: number | string): string {
  const numeric = typeof value === 'string' ? Number.parseFloat(value) : value;
  return Number.isFinite(numeric)
    ? `Bs ${numeric.toLocaleString('es-BO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    : 'Bs 0,00';
}

export function formatNumber(value: number | string, maxFractionDigits = 2): string {
  const numeric = typeof value === 'string' ? Number.parseFloat(value) : value;
  return Number.isFinite(numeric)
    ? numeric.toLocaleString('es-BO', { maximumFractionDigits: maxFractionDigits })
    : '0';
}

export function truncate(value: string, max = 42): string {
  return value.length > max ? `${value.slice(0, max - 1)}…` : value;
}
