// Missed-call revenue loss calculator, matching Huzaifa's supplied
// revenue-rescue-tool: missed calls per day, share that would convert to
// customers, average service price, and a daily/weekly/monthly/annually
// period. Revenue lost = missed calls x conversion x price x period days.
export type CalcPeriod = 'daily' | 'weekly' | 'monthly' | 'annually';

export const PERIOD_DAYS: Record<CalcPeriod, number> = {
  daily: 1,
  weekly: 7,
  monthly: 30,
  annually: 365,
};

export const PERIOD_LABEL: Record<CalcPeriod, string> = {
  daily: 'Day',
  weekly: 'Week',
  monthly: 'Month',
  annually: 'Year',
};

export interface MissedCallInput {
  missedPerDay: number;
  conversionRate: number;
  averagePrice: number;
  period: CalcPeriod;
}

export function calculateMissedCalls(input: MissedCallInput) {
  const finite = (n: number) => (Number.isFinite(n) ? Math.max(0, n) : 0);
  const days = PERIOD_DAYS[input.period] ?? 30;
  const conversion = Math.min(100, finite(input.conversionRate)) / 100;
  const missedCalls = finite(input.missedPerDay) * days;
  const revenueLost = Math.round(
    finite(input.missedPerDay) * conversion * finite(input.averagePrice) * days,
  );
  return { missedCalls, revenueLost };
}
