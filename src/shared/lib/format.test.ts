import { describe, expect, it } from 'vitest';
import { formatCurrency, formatNumber } from '@/shared/lib/format';

describe('business formatters', () => {
  it('formats CNY values consistently', () => {
    expect(formatCurrency(1280.5)).toContain('1,280.50');
  });

  it('formats large integers with grouping', () => {
    expect(formatNumber(12450)).toBe('12,450');
  });
});
