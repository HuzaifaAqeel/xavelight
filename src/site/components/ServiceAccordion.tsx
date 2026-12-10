import { useEffect, useRef, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { services } from '../content';

// Alloy Accordion service section, ported from the supplied
// Alloy_Accordion.html. Same animation, text style, format and CSS
// behaviour as the file; only the content changed: the six Xavelight
// services Huzaifa kept, each with its own 3D icon in the site's green
// theme, and the panel link goes to that service's own page. The page
// background colour change is scoped to this section (not the whole body).

type Theme = { pc: string; ink: string; bg: string };

// The six services shown in the accordion (2026-12-11, Huzaifa's word):
// AI Follow-Up Funnels, Ad Audit, Web Design and Chatbot Development
// are not shown here. Each kept service keeps its own theme and icon.
const KEPT: Record<string, { theme: Theme; icon: string }> = {
  'performance-marketing': { theme: { pc: '#DAFE6A', ink: '#0F3D1E', bg: '#4c6b1d' }, icon: 'bars' },
  'ai-voice-agents': { theme: { pc: '#C8FA43', ink: '#0F3D1E', bg: '#3d5c17' }, icon: 'mic' },
  'social-media-management': { theme: { pc: '#7ED491', ink: '#0B2716', bg: '#2e5d43' }, icon: 'nodes' },
  'gohighlevel': { theme: { pc: '#4ADE80', ink: '#0B2716', bg: '#1f5138' }, icon: 'funnel' },
  'aeo-geo-optimization': { theme: { pc: '#D9F99D', ink: '#1A2E05', bg: '#557a25' }, icon: 'globe' },
  'web-development': { theme: { pc: '#A3E635', ink: '#1A2E05', bg: '#3f6212' }, icon: 'code' },
};

const shown = services.filter((s) => KEPT[s.slug]);

// 3D icons: bold gradient shapes in the file's sculptural style, all in
// greens. Each is drawn in a 200x200 viewBox.
function Icon({ kind }: { kind: string }) {
  const common = { 'aria-hidden': true } as const;
  switch (kind) {
    case 'bars': // Performance Marketing: rising bars + trend arrow
      return <svg viewBox="0 0 200 200" {...common}><rect x="34" y="118" width="30" height="48" rx="4" fill="url(#xg1)" /><rect x="82" y="88" width="30" height="78" rx="4" fill="url(#xg1)" /><rect x="130" y="56" width="30" height="110" rx="4" fill="url(#xg1)" /><path d="M30 96 L86 58 L118 78 L172 30" fill="none" stroke="url(#xg1)" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" /><path d="M150 28 h22 v22" fill="none" stroke="url(#xg1)" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" /></svg>;
    case 'mic': // AI Voice Agents: microphone + sound waves
      return <svg viewBox="0 0 200 200" {...common}><rect x="82" y="30" width="36" height="76" rx="18" fill="none" stroke="url(#xg2)" strokeWidth="24" /><path d="M64 84 a36 36 0 0 0 72 0" fill="none" stroke="url(#xg2)" strokeWidth="24" strokeLinecap="round" /><path d="M100 122 v22" fill="none" stroke="url(#xg2)" strokeWidth="24" strokeLinecap="round" /><path d="M82 166 h36" fill="none" stroke="url(#xg2)" strokeWidth="24" strokeLinecap="round" /><path d="M28 74 v22 M172 74 v22" fill="none" stroke="#eafff0" strokeOpacity=".45" strokeWidth="10" strokeLinecap="round" /></svg>;
    case 'nodes': // Social Media Management: connected nodes
      return <svg viewBox="0 0 200 200" {...common}><circle cx="100" cy="52" r="26" fill="none" stroke="url(#xg5)" strokeWidth="22" /><circle cx="52" cy="142" r="26" fill="none" stroke="url(#xg5)" strokeWidth="22" /><circle cx="148" cy="142" r="26" fill="none" stroke="url(#xg5)" strokeWidth="22" /><path d="M88 74 L64 120 M112 74 L136 120 M78 142 h44" fill="none" stroke="url(#xg5)" strokeWidth="14" strokeLinecap="round" /></svg>;
    case 'funnel': // GoHighLevel: funnel
      return <svg viewBox="0 0 200 200" {...common}><path d="M40 46 h120 L118 92 H82 Z" fill="url(#xg1)" /><path d="M82 92 h36 L110 128 H90 Z" fill="url(#xg1)" opacity=".85" /><path d="M90 128 h20 L104 156 H96 Z" fill="url(#xg1)" opacity=".7" /><path d="M100 156 v14" fill="none" stroke="url(#xg1)" strokeWidth="12" strokeLinecap="round" /></svg>;
    case 'globe': // AEO/GEO Optimization: globe + spark
      return <svg viewBox="0 0 200 200" {...common}><circle cx="100" cy="104" r="56" fill="none" stroke="url(#xg4)" strokeWidth="24" /><ellipse cx="100" cy="104" rx="24" ry="56" fill="none" stroke="url(#xg4)" strokeWidth="14" /><path d="M44 104 h112" fill="none" stroke="url(#xg4)" strokeWidth="14" /><path d="M156 30 l6 14 14 6 -14 6 -6 14 -6 -14 -14 -6 14 -6 z" fill="url(#xg4)" /><path d="M52 62 A56 56 0 0 1 96 50" fill="none" stroke="#eafff0" strokeOpacity=".45" strokeWidth="8" strokeLinecap="round" /></svg>;
    default: // Web Development: code brackets
      return <svg viewBox="0 0 200 200" {...common}><path d="M78 62 L38 100 L78 138" fill="none" stroke="url(#xg5)" strokeWidth="26" strokeLinecap="round" strokeLinejoin="round" /><path d="M122 62 L162 100 L122 138" fill="none" stroke="url(#xg5)" strokeWidth="26" strokeLinecap="round" strokeLinejoin="round" /><path d="M110 52 L90 148" fill="none" stroke="url(#xg5)" strokeWidth="20" strokeLinecap="round" /></svg>;
  }
}

function ButtonIcons() {
  return <>
    <svg className="ic ic-plus" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M10 3v14M3 10h14" /></svg>
    <svg className="ic ic-pause" width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><rect x="5.5" y="4" width="2.6" height="12" rx="1" /><rect x="11.9" y="4" width="2.6" height="12" rx="1" /></svg>
    <svg className="ic ic-play" width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><path d="M6.5 4l9 6-9 6z" /></svg>
    <svg className="xa-ring" viewBox="0 0 48 48"><circle cx="24" cy="24" r="23" /></svg>
  </>;
}

export default function ServiceAccordion() {
  const [cur, setCur] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hov, setHov] = useState(false);
  const hoverTimer = useRef<number | undefined>(undefined);
  const hoverCapable = useRef(false);

  useEffect(() => {
    hoverCapable.current = window.matchMedia('(hover:hover) and (min-width:761px)').matches;
    if (window.matchMedia('(prefers-reduced-motion:reduce)').matches) setPaused(true);
  }, []);

  const open = (i: number) => {
    if (i !== cur) setCur(i);
  };

  const onAnimationEnd = (e: React.AnimationEvent) => {
    if ((e.target as Element).tagName === 'circle' && !paused) {
      setCur((c) => (c + 1) % shown.length);
    }
  };

  const onItemMouseEnter = (i: number) => {
    if (!hoverCapable.current) return;
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => open(i), 140);
  };

  const onItemMouseLeave = () => {
    window.clearTimeout(hoverTimer.current);
  };

  return (
    <div className="hx-service-acc" style={{ '--xa-bg': KEPT[shown[cur].slug].theme.bg } as React.CSSProperties}>
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true"><defs>
        <linearGradient id="xg1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#1a2e05" /><stop offset=".45" stopColor="#a3e635" /><stop offset=".6" stopColor="#d9f99d" /><stop offset="1" stopColor="#65a30d" /></linearGradient>
        <linearGradient id="xg2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#052e16" /><stop offset=".45" stopColor="#16a34a" /><stop offset=".6" stopColor="#bbf7d0" /><stop offset="1" stopColor="#15803d" /></linearGradient>
        <linearGradient id="xg3" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#0f3d1e" /><stop offset=".45" stopColor="#4ade80" /><stop offset=".6" stopColor="#ecfdf5" /><stop offset="1" stopColor="#22c55e" /></linearGradient>
        <linearGradient id="xg4" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#022c22" /><stop offset=".45" stopColor="#34d399" /><stop offset=".6" stopColor="#d1fae5" /><stop offset="1" stopColor="#059669" /></linearGradient>
        <linearGradient id="xg5" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#1a2e22" /><stop offset=".45" stopColor="#86efac" /><stop offset=".6" stopColor="#f0fdf4" /><stop offset="1" stopColor="#4ade80" /></linearGradient>
      </defs></svg>
      <div className="xa-wrap">
        <section
          className={`acc${paused ? ' paused' : ''}${hov ? ' hov' : ''}`}
          aria-label="Services"
          onAnimationEnd={onAnimationEnd}
          onMouseEnter={() => setHov(true)}
          onMouseLeave={() => setHov(false)}
        >
          {shown.map((s, i) => {
            const t = KEPT[s.slug].theme;
            return (
              <article
                key={s.slug}
                className={`item${i === cur ? ' open' : ''}`}
                style={{ '--pc': t.pc, '--ink': t.ink } as React.CSSProperties}
                onClick={(e) => { if (!(e.target as Element).closest('a')) open(i); }}
                onMouseEnter={() => onItemMouseEnter(i)}
                onMouseLeave={onItemMouseLeave}
                onFocus={() => open(i)}
              >
                <span className="num">{String(i + 1).padStart(2, '0')}</span>
                <button
                  className="btn"
                  aria-label={s.title}
                  onClick={(e) => { e.stopPropagation(); if (i === cur) setPaused((p) => !p); else open(i); }}
                >
                  <ButtonIcons />
                </button>
                <span className="ttl">{s.title}</span>
                <div className="obj"><Icon kind={KEPT[s.slug].icon} /></div>
                <div className="panel">
                  <div className="pin">
                    <p>{s.hook}</p>
                    <Link to="/services/$slug" params={{ slug: s.slug }}>{s.button}</Link>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      </div>
    </div>
  );
}
