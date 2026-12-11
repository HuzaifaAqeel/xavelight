import { describe, it, expect } from 'vitest';
import { calculateMissedCalls } from '@/site/calculator';

describe('Missed-call revenue loss calculator', () => {
  const base = { missedPerDay: 5, conversionRate: 30, averagePrice: 200, period: 'monthly' as const };
  it('matches the supplied tool defaults: 5 x 30% x $200 x 30 days', () => {
    expect(calculateMissedCalls(base)).toEqual({ missedCalls: 150, revenueLost: 9000 });
  });
  it('scales by period days', () => {
    expect(calculateMissedCalls({ ...base, period: 'daily' }).revenueLost).toBe(300);
    expect(calculateMissedCalls({ ...base, period: 'weekly' }).revenueLost).toBe(2100);
    expect(calculateMissedCalls({ ...base, period: 'annually' }).revenueLost).toBe(109500);
  });
  it('handles zero and blank numerical input', () => {
    expect(calculateMissedCalls({ ...base, missedPerDay: NaN }).revenueLost).toBe(0);
    expect(calculateMissedCalls({ ...base, averagePrice: 0 }).revenueLost).toBe(0);
  });
  it('caps conversion at 100 percent', () => {
    expect(calculateMissedCalls({ ...base, conversionRate: 140 }).revenueLost).toBe(30000);
  });
});
