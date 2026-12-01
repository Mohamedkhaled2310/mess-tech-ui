import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Module-level cached formatters to eliminate expensive Intl reconstructions per render
const arFormatter = new Intl.NumberFormat('ar-EG');
const enFormatter = new Intl.NumberFormat('en-US');

export function formatPrice(price: number, locale: 'ar' | 'en' = 'ar'): string {
  if (typeof price !== 'number' || isNaN(price)) return '0';
  const formatted = (locale === 'ar' ? arFormatter : enFormatter).format(price);
  return locale === 'ar' ? `${formatted} ج.م` : `EGP ${formatted}`;
}
