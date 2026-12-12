// Custom Xavelight booking calendar: our own design, real Cal.com data.
// Availability comes from Cal.com through cal-booking.server.ts and the
// form creates the booking in Cal.com, which emails the confirmation.
// If Cal.com is not connected yet, no slots are invented: the visitor gets
// a link to the Cal.com booking page instead.
import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Clock3, CheckCircle2, Video } from 'lucide-react';
import { getCalAvailability, createCalBooking } from '../cal-booking.server';
import { contactConfig } from '../content';

type Slots = Record<string, string[]>;

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function dayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function BookingCalendar() {
  const timeZone = useMemo(
    () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
    [],
  );
  const today = useMemo(() => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    return now;
  }, []);
  const [month, setMonth] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [slots, setSlots] = useState<Slots>({});
  const [lengthInMinutes, setLengthInMinutes] = useState<number | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'unavailable'>('loading');
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [booked, setBooked] = useState<{ start: string } | null>(null);

  useEffect(() => {
    let cancelled = false;
    setState('loading');
    const start = new Date(month.getFullYear(), month.getMonth(), 1);
    const end = new Date(month.getFullYear(), month.getMonth() + 1, 1);
    getCalAvailability({
      data: { start: start.toISOString(), end: end.toISOString(), timeZone },
    })
      .then((res) => {
        if (cancelled) return;
        if (res.ok) {
          setSlots(res.slots);
          setLengthInMinutes(res.lengthInMinutes);
          setState('ready');
          const firstDay = Object.keys(res.slots)
            .filter((day) => res.slots[day].length > 0 && day >= dayKey(today))
            .sort()[0];
          setSelectedDay((prev) => (prev && res.slots[prev]?.length ? prev : firstDay ?? null));
        } else {
          setState('unavailable');
        }
      })
      .catch(() => {
        if (!cancelled) setState('unavailable');
      });
    return () => {
      cancelled = true;
    };
  }, [month, timeZone, today]);

  const cells = useMemo(() => {
    const first = new Date(month.getFullYear(), month.getMonth(), 1);
    const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    const list: (Date | null)[] = Array.from({ length: first.getDay() }, () => null);
    for (let d = 1; d <= daysInMonth; d += 1) {
      list.push(new Date(month.getFullYear(), month.getMonth(), d));
    }
    return list;
  }, [month]);

  const canGoBack = month > new Date(today.getFullYear(), today.getMonth(), 1);
  const daySlots = selectedDay ? slots[selectedDay] ?? [] : [];

  const formatTime = (iso: string) =>
    new Intl.DateTimeFormat(undefined, {
      hour: 'numeric',
      minute: '2-digit',
      timeZone,
    }).format(new Date(iso));

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedSlot || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await createCalBooking({
        data: { start: selectedSlot, name, email, timeZone, notes },
      });
      if (res.ok) {
        setBooked({ start: res.start });
      } else {
        setError(
          res.reason === 'not_configured'
            ? 'Online booking is not connected yet. Use the Cal.com link below.'
            : 'That time could not be booked. It may have just been taken, please pick another slot.',
        );
      }
    } catch {
      setError('Something went wrong while booking. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (booked) {
    const when = new Intl.DateTimeFormat(undefined, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      hour: 'numeric',
      minute: '2-digit',
      timeZone,
      timeZoneName: 'short',
    }).format(new Date(booked.start));
    return (
      <div className="hx-bookcal hx-bookcal--done">
        <CheckCircle2 size={44} aria-hidden="true" />
        <h3>You&rsquo;re booked.</h3>
        <p>
          Your strategy call is confirmed for <strong>{when}</strong>. A confirmation
          email is on its way from Cal.com with the meeting link.
        </p>
      </div>
    );
  }

  return (
    <div className="hx-bookcal">
      <div className="hx-bookcal-info">
        <p className="hx-bookcal-brand"><img src="/xavelight-logo-trim.png" alt="" aria-hidden="true" />Xavelight</p>
        <h3>Strategy Call</h3>
        <ul>
          <li><Clock3 size={16} aria-hidden="true" /> {lengthInMinutes ? `${lengthInMinutes} min` : '30 min'}</li>
          <li><Video size={16} aria-hidden="true" /> Cal Video</li>
          <li><CalendarDays size={16} aria-hidden="true" /> {timeZone.replace(/_/g, ' ')}</li>
        </ul>
        <p className="hx-bookcal-note">
          Pick a time that works for you. Your booking is confirmed straight
          away and added to our calendar.
        </p>
      </div>

      <div className="hx-bookcal-main">
        {state === 'unavailable' ? (
          <div className="hx-bookcal-fallback">
            <p>The calendar could not be loaded here right now.</p>
            <a href={contactConfig.bookingUrl} target="_blank" rel="noopener noreferrer">
              Book your call on Cal.com ↗
            </a>
          </div>
        ) : (
          <>
            <div className="hx-bookcal-month">
              <div className="hx-bookcal-month-head">
                <strong>
                  {month.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
                </strong>
                <div>
                  <button
                    type="button"
                    aria-label="Previous month"
                    disabled={!canGoBack}
                    onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    type="button"
                    aria-label="Next month"
                    onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
              <div className="hx-bookcal-weekdays" aria-hidden="true">
                {WEEKDAYS.map((d) => (
                  <span key={d}>{d}</span>
                ))}
              </div>
              <div className="hx-bookcal-grid" aria-busy={state === 'loading'}>
                {cells.map((date, i) => {
                  if (!date) return <span key={`blank-${i}`} />;
                  const key = dayKey(date);
                  const available = (slots[key]?.length ?? 0) > 0 && date >= today;
                  return (
                    <button
                      key={key}
                      type="button"
                      disabled={!available}
                      aria-pressed={selectedDay === key}
                      className={selectedDay === key ? 'is-selected' : ''}
                      onClick={() => {
                        setSelectedDay(key);
                        setSelectedSlot(null);
                      }}
                    >
                      {date.getDate()}
                    </button>
                  );
                })}
              </div>
              {state === 'loading' && <p className="hx-bookcal-loading">Loading availability…</p>}
            </div>

            <div className="hx-bookcal-side">
              {selectedSlot ? (
                <form className="hx-bookcal-form" onSubmit={submit}>
                  <p className="hx-bookcal-chosen">
                    {new Intl.DateTimeFormat(undefined, {
                      weekday: 'short',
                      day: 'numeric',
                      month: 'short',
                      timeZone,
                    }).format(new Date(selectedSlot))}{' '}
                    · {formatTime(selectedSlot)}
                    <button type="button" onClick={() => setSelectedSlot(null)}>
                      Change
                    </button>
                  </p>
                  <label>
                    Your name
                    <input
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      autoComplete="name"
                    />
                  </label>
                  <label>
                    Email address
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      autoComplete="email"
                    />
                  </label>
                  <label>
                    Anything we should know? <span>(optional)</span>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      rows={3}
                      placeholder="Tell us about your business and what you want from the call."
                    />
                  </label>
                  {error && <p className="hx-bookcal-error" role="alert">{error}</p>}
                  <button type="submit" className="hx-bookcal-submit" disabled={submitting}>
                    {submitting ? 'Booking…' : 'Confirm booking'}
                  </button>
                </form>
              ) : (
                <div className="hx-bookcal-slots">
                  <p>
                    {selectedDay
                      ? new Intl.DateTimeFormat(undefined, {
                          weekday: 'long',
                          day: 'numeric',
                          month: 'long',
                        }).format(new Date(`${selectedDay}T12:00:00`))
                      : 'Select a day'}
                  </p>
                  <div>
                    {daySlots.length === 0 && state === 'ready' && (
                      <span className="hx-bookcal-none">No times available this day.</span>
                    )}
                    {daySlots.map((slot) => (
                      <button key={slot} type="button" onClick={() => setSelectedSlot(slot)}>
                        {formatTime(slot)}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
