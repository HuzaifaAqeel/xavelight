import { useState } from 'react';
import type { CSSProperties } from 'react';
import { ArrowUpRight, PhoneMissed, Percent, DollarSign } from 'lucide-react';
import {
  calculateMissedCalls,
  PERIOD_LABEL,
  type CalcPeriod,
  type MissedCallInput,
} from '../calculator';
import { Eyebrow } from './Design';

// Revenue loss calculator: fields and maths from Huzaifa's supplied
// revenue-rescue-tool (missed calls per day, conversion share, average
// service price, daily/weekly/monthly/annually), in the site design.
const PERIODS: CalcPeriod[] = ['daily', 'weekly', 'monthly', 'annually'];

type FieldKey = 'missedPerDay' | 'conversionRate' | 'averagePrice';

const FIELDS: {
  key: FieldKey;
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  Icon: typeof PhoneMissed;
}[] = [
  { key: 'missedPerDay', label: 'Missed Calls Per Day', unit: 'calls', min: 1, max: 50, step: 1, Icon: PhoneMissed },
  { key: 'conversionRate', label: 'Calls That Convert to Customers', unit: '%', min: 5, max: 80, step: 5, Icon: Percent },
  { key: 'averagePrice', label: 'Average Service Price', unit: '$', min: 25, max: 2000, step: 25, Icon: DollarSign },
];

export default function Opportunity() {
  const [input, setInput] = useState<MissedCallInput>({
    missedPerDay: 5,
    conversionRate: 30,
    averagePrice: 200,
    period: 'monthly',
  });
  const result = calculateMissedCalls(input);

  const update = (key: FieldKey, value: number, min: number, max: number) =>
    setInput((previous) => ({
      ...previous,
      [key]: Math.min(max, Math.max(min, Number.isFinite(value) ? value : min)),
    }));

  return (
    <section className="hx-section hx-calculator">
      <div className="hx-container">
        <div className="hx-heading" data-reveal>
          <Eyebrow>REVENUE LOSS CALCULATOR</Eyebrow>
          <h2>How much are missed calls<br /><em>costing your business?</em></h2>
          <p>Put your own numbers in. See what unanswered calls could be costing you.</p>
        </div>
        <div className="hx-calc-layout">
          <div className="hx-calc-inputs">
            {FIELDS.map((f) => (
              <div className="hx-calc-field" key={f.key}>
                <div className="hx-calc-field-top">
                  <label htmlFor={`missed-${f.key}`}>
                    <f.Icon size={18} aria-hidden="true" /> {f.label}
                  </label>
                  <div className="hx-calc-value">
                    <input
                      id={`missed-${f.key}`}
                      type="number"
                      aria-label={f.label}
                      min={f.min}
                      max={f.max}
                      step={f.step}
                      value={input[f.key]}
                      onChange={(e) => update(f.key, Number(e.target.value), f.min, f.max)}
                    />
                    <span>{f.unit}</span>
                  </div>
                </div>
                <input
                  className="hx-calc-slider"
                  type="range"
                  aria-label={`Adjust ${f.label.toLowerCase()}`}
                  min={f.min}
                  max={f.max}
                  step={f.step}
                  value={input[f.key]}
                  style={{ '--hx-slider-fill': `${((input[f.key] - f.min) / (f.max - f.min)) * 100}%` } as CSSProperties}
                  onChange={(e) => update(f.key, Number(e.target.value), f.min, f.max)}
                />
                <div className="hx-calc-scale" aria-hidden="true">
                  <span>{f.unit === '$' ? `$${f.min}` : f.min}</span>
                  <span>{f.unit === '$' ? `$${f.max.toLocaleString()}` : `${f.max}${f.unit === '%' ? '%' : ''}`}</span>
                </div>
              </div>
            ))}
            <div className="hx-calc-periods" role="group" aria-label="Period">
              {PERIODS.map((p) => (
                <button
                  key={p}
                  type="button"
                  className={input.period === p ? 'is-active' : ''}
                  aria-pressed={input.period === p}
                  onClick={() => setInput((previous) => ({ ...previous, period: p }))}
                >
                  {p}
                </button>
              ))}
            </div>
            <details className="hx-formulas">
              <summary>Assumptions &amp; calculations</summary>
              <p>
                Estimated revenue lost = missed calls per day × calls that convert
                to customers × average service price × days in the period
                (daily 1, weekly 7, monthly 30, annually 365).
              </p>
              <p>
                Example inputs are editable assumptions, not Xavelight results.
                Revenue is not profit and excludes advertising, service, and
                operating costs.
              </p>
            </details>
          </div>
          <div className="hx-calc-result hx-glass" aria-live="polite">
            <div className="hx-result-top">
              <span>ESTIMATED REVENUE LOST PER {PERIOD_LABEL[input.period].toUpperCase()}</span>
              <ArrowUpRight />
            </div>
            <strong>
              {result.revenueLost.toLocaleString('en-US', {
                style: 'currency',
                currency: 'USD',
                maximumFractionDigits: 0,
              })}
            </strong>
            <p>
              That&rsquo;s {result.missedCalls.toLocaleString()} missed calls per{' '}
              {PERIOD_LABEL[input.period].toLowerCase()}.
            </p>
            <small>Illustrative estimate only. Actual outcomes vary. This is not a revenue guarantee.</small>
          </div>
        </div>
      </div>
    </section>
  );
}
