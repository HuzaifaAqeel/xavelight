// Real booking via Cal.com (official inline embed, calLink
// xavelight/30min). The visitor picks a time and books inside Cal.com
// itself, so the booking lands in Cal.com automatically. The embed UI is
// themed with the site colours through Cal's cssVarsPerTheme so it sits
// in the page design instead of looking like a foreign iframe. If the
// script cannot load, the fallback link opens the same Cal.com page.
import { useEffect, useRef, useState } from 'react';
import { contactConfig } from '../content';

declare global {
  interface Window {
    Cal?: ((...args: unknown[]) => void) & {
      loaded?: boolean;
      ns?: Record<string, (...args: unknown[]) => void>;
      q?: unknown[];
      config?: Record<string, unknown>;
    };
  }
}

const EMBED_SCRIPT = 'https://app.cal.com/embed/embed.js';
const NAMESPACE = '30min';
const CAL_LINK = 'xavelight/30min';

function loadCalScript() {
  if (window.Cal?.loaded) return;
  const cal = ((...args: unknown[]) => {
    const c = window.Cal as NonNullable<Window['Cal']>;
    if (!c.loaded) {
      c.ns = {};
      c.q = c.q || [];
      const script = document.createElement('script');
      script.src = EMBED_SCRIPT;
      document.head.appendChild(script);
      c.loaded = true;
    }
    if (args[0] === 'init') {
      const api = ((...apiArgs: unknown[]) => {
        (api as { q: unknown[] }).q.push(apiArgs);
      }) as ((...a: unknown[]) => void) & { q: unknown[] };
      const namespace = args[1];
      api.q = api.q || [];
      if (typeof namespace === 'string') {
        c.ns = c.ns || {};
        c.ns[namespace] = c.ns[namespace] || api;
        (c.ns[namespace] as unknown as { q: unknown[] }).q.push(args);
        (c.q as unknown[]).push(['initNamespace', namespace]);
      } else {
        (c.q as unknown[]).push(args);
      }
      return;
    }
    (c.q as unknown[]).push(args);
  }) as NonNullable<Window['Cal']>;
  window.Cal = window.Cal || cal;
}

export default function CalEmbed() {
  const hostRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    try {
      loadCalScript();
      const Cal = window.Cal as NonNullable<Window['Cal']>;
      Cal('init', NAMESPACE, { origin: 'https://app.cal.com' });
      Cal.config = Cal.config || {};
      Cal.config.forwardQueryParams = true;
      const ns = Cal.ns?.[NAMESPACE];
      if (!ns) throw new Error('Cal namespace unavailable');
      ns('inline', {
        elementOrSelector: host,
        config: { layout: 'month_view', useSlotsViewOnSmallScreen: 'true', theme: 'light' },
        calLink: CAL_LINK,
      });
      ns('ui', {
        theme: 'light',
        hideEventTypeDetails: false,
        layout: 'month_view',
        cssVarsPerTheme: {
          light: {
            'cal-brand': '#0F3D1E',
            'cal-brand-emphasis': '#0B2716',
            'cal-brand-text': '#DAFE6A',
            'cal-text': '#0D0F0D',
            'cal-text-emphasis': '#0F3D1E',
            'cal-text-muted': '#636A66',
            'cal-bg': '#FFFFFF',
            'cal-bg-emphasis': '#EEFFBB',
            'cal-bg-muted': '#F5F8EF',
            'cal-border': '#E6EDE3',
            'cal-border-emphasis': '#C8D4C5',
            'cal-border-muted': '#E6EDE3',
          },
        },
      });
    } catch {
      setFailed(true);
    }
  }, []);

  return (
    <div className="hx-cal">
      <div ref={hostRef} className="hx-cal-host" style={{ width: '100%', height: '700px', overflow: 'auto' }} />
      <p className="hx-cal-fallback">
        {failed ? 'The booking calendar could not be loaded here. ' : 'Prefer a new tab? '}
        <a href={contactConfig.bookingUrl} target="_blank" rel="noopener noreferrer">
          Open the booking calendar on Cal.com ↗
        </a>
      </p>
    </div>
  );
}
