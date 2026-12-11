// Server-side Cal.com booking for the custom on-site calendar.
//
// The calendar UI is our own design (BookingCalendar.tsx), but availability
// and bookings are real: slots come from the Cal.com API and a submitted
// form creates the booking in Cal.com (event xavelight/30min), which sends
// the confirmation email. Nothing is faked: without the API key the UI
// shows a link to the Cal.com page instead of invented slots.
//
// Required Vercel environment variable (set in the Vercel project
// dashboard, never committed to the repo):
//   CAL_API_KEY — a Cal.com API key (Cal.com Settings > Developer > API keys)
// Optional:
//   CAL_EVENT_TYPE_ID — numeric event type id; resolved from the
//   xavelight/30min slug when not set.

import { createServerFn } from '@tanstack/react-start';

const CAL_API = 'https://api.cal.com/v2';
const USERNAME = 'xavelight';
const EVENT_SLUG = '30min';

function env(name: string): string | undefined {
  const proc = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process;
  return proc?.env?.[name];
}

function clean(value: unknown, max: number): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

async function calFetch(path: string, version: string, init?: RequestInit) {
  const key = env('CAL_API_KEY');
  if (!key) return null;
  const res = await fetch(`${CAL_API}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${key}`,
      'cal-api-version': version,
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
  });
  const body = (await res.json().catch(() => null)) as
    | { status?: string; data?: unknown; error?: { message?: string } }
    | null;
  return { ok: res.ok, status: res.status, body };
}

let cachedEventType: { id: number; lengthInMinutes?: number; title?: string } | null = null;

async function resolveEventType() {
  if (cachedEventType) return cachedEventType;
  const fromEnv = Number(env('CAL_EVENT_TYPE_ID'));
  if (Number.isFinite(fromEnv) && fromEnv > 0) {
    cachedEventType = { id: fromEnv };
    return cachedEventType;
  }
  const res = await calFetch(`/event-types?username=${USERNAME}`, '2024-06-14');
  const list = (res?.body?.data ?? []) as Array<{
    id: number;
    slug?: string;
    lengthInMinutes?: number;
    length?: number;
    title?: string;
  }>;
  const match = Array.isArray(list) ? list.find((e) => e.slug === EVENT_SLUG) : undefined;
  if (match) {
    cachedEventType = {
      id: match.id,
      lengthInMinutes: match.lengthInMinutes ?? match.length,
      title: match.title,
    };
    return cachedEventType;
  }
  return null;
}

export interface CalAvailabilityInput {
  start: string;
  end: string;
  timeZone: string;
}

export const getCalAvailability = createServerFn({ method: 'GET' }).handler(
  async ({ data }: { data: CalAvailabilityInput }) => {
    if (!env('CAL_API_KEY')) return { ok: false, reason: 'not_configured' as const };
    const start = clean(data.start, 40);
    const end = clean(data.end, 40);
    const timeZone = clean(data.timeZone, 60) || 'UTC';
    if (!start || !end) return { ok: false, reason: 'invalid_input' as const };

    const eventType = await resolveEventType();
    if (!eventType) return { ok: false, reason: 'event_not_found' as const };

    const query = new URLSearchParams({
      eventTypeId: String(eventType.id),
      start,
      end,
      timeZone,
    });
    const res = await calFetch(`/slots?${query.toString()}`, '2024-09-04');
    if (!res?.ok) return { ok: false, reason: 'cal_error' as const };

    // Cal returns either { "2026-12-14": [{ start }] } or { slots: {...} }.
    const raw = res.body?.data as
      | Record<string, Array<{ start: string }>>
      | { slots?: Record<string, Array<{ start: string }>> }
      | undefined;
    const byDay =
      raw && 'slots' in raw && raw.slots
        ? raw.slots
        : (raw as Record<string, Array<{ start: string }>> | undefined);
    const slots: Record<string, string[]> = {};
    if (byDay) {
      for (const [day, list] of Object.entries(byDay)) {
        if (Array.isArray(list)) {
          slots[day] = list.map((s) => s.start).filter(Boolean);
        }
      }
    }
    return {
      ok: true as const,
      slots,
      lengthInMinutes: eventType.lengthInMinutes ?? null,
      title: eventType.title ?? null,
    };
  },
);

export interface CalBookingInput {
  start: string;
  name: string;
  email: string;
  timeZone: string;
  notes?: string;
}

export const createCalBooking = createServerFn({ method: 'POST' }).handler(
  async ({ data }: { data: CalBookingInput }) => {
    if (!env('CAL_API_KEY')) return { ok: false, reason: 'not_configured' as const };
    const start = clean(data.start, 40);
    const name = clean(data.name, 120);
    const email = clean(data.email, 254);
    const timeZone = clean(data.timeZone, 60) || 'UTC';
    const notes = clean(data.notes, 1000);
    if (!start || !name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { ok: false, reason: 'invalid_input' as const };
    }

    const eventType = await resolveEventType();
    if (!eventType) return { ok: false, reason: 'event_not_found' as const };

    const res = await calFetch('/bookings', '2024-08-13', {
      method: 'POST',
      body: JSON.stringify({
        start,
        eventTypeId: eventType.id,
        attendee: { name, email, timeZone, language: 'en' },
        ...(notes ? { bookingFieldsResponses: { notes } } : {}),
        metadata: { source: 'xavelight.com' },
      }),
    });
    if (!res?.ok) {
      return {
        ok: false,
        reason: 'cal_error' as const,
        message: res?.body?.error?.message || 'Cal.com could not create the booking.',
      };
    }
    const booking = res.body?.data as
      | { uid?: string; start?: string; end?: string; status?: string }
      | undefined;
    return {
      ok: true as const,
      uid: booking?.uid ?? null,
      start: booking?.start ?? start,
      end: booking?.end ?? null,
      status: booking?.status ?? null,
    };
  },
);
