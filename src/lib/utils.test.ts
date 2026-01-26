import { describe, it, expect } from 'vitest';
import { formatCurrency, getBadgeColorClasses, cn } from './utils';

describe('formatCurrency', () => {
  it('should format a number into BRL currency format', () => {
    expect(formatCurrency(1000)).toBe('R$\xa01.000,00');
    expect(formatCurrency(1234.56)).toBe('R$\xa01.234,56');
    expect(formatCurrency(0)).toBe('R$\xa00,00');
  });

  it('should handle negative numbers', () => {
    expect(formatCurrency(-500)).toBe('-R$\xa0500,00');
  });

  it('should return R$ 0,00 for null, undefined, or NaN values', () => {
    expect(formatCurrency(null)).toBe('R$\xa00,00');
    expect(formatCurrency(undefined)).toBe('R$\xa00,00');
    expect(formatCurrency(NaN)).toBe('R$\xa00,00');
  });
});

describe('getBadgeColorClasses', () => {
  const slateClasses = "text-slate-300 border-slate-500/30 bg-slate-500/20";

  it('should return the correct classes for a valid color name', () => {
    const greenClasses = "text-green-400 border-green-500/30 bg-green-500/20";
    expect(getBadgeColorClasses('green')).toBe(greenClasses);
  });

  it('should return the correct classes for a priority string', () => {
    const altaClasses = "text-red-400 border-red-500/30 bg-red-500/20";
    expect(getBadgeColorClasses('Alta')).toBe(altaClasses);
  });

  it('should return default (slate) classes for an unknown color name', () => {
    expect(getBadgeColorClasses('unknown-color')).toBe(slateClasses);
  });

  it('should return default (slate) classes for null or undefined input', () => {
    expect(getBadgeColorClasses(null)).toBe(slateClasses);
    expect(getBadgeColorClasses(undefined)).toBe(slateClasses);
  });
});
