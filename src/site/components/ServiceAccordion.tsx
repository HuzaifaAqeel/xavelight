import { useEffect, useRef, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { services } from '../content';
import iconPerformance from '@/assets/svc-icon-performance.png';
import iconVoice from '@/assets/svc-icon-voice.png';
import iconSocial from '@/assets/svc-icon-social.png';
import iconGhl from '@/assets/svc-icon-ghl.png';
import iconAeo from '@/assets/svc-icon-aeo.png';
import iconWebdev from '@/assets/svc-icon-webdev.png';

// Alloy Accordion service section, ported from the supplied
// Alloy_Accordion.html. Same animation, text style, format and CSS
// behaviour as the file; only the content changed: the six Xavelight
// services Huzaifa kept, each with its own 3D icon image he supplied
// (transparent PNGs in the site's green theme), and the panel link goes
// to that service's own page. The page background colour change is
// scoped to this section (not the whole body).

type Theme = { pc: string; ink: string; bg: string };

// The six services shown in the accordion (2026-12-11, Huzaifa's word):
// AI Follow-Up Funnels, Ad Audit, Web Design and Chatbot Development
// are not shown here. Each kept service keeps its own theme and icon.
const KEPT: Record<string, { theme: Theme; img: string }> = {
  'performance-marketing': { theme: { pc: '#DAFE6A', ink: '#0F3D1E', bg: '#4c6b1d' }, img: iconPerformance },
  'ai-voice-agents': { theme: { pc: '#C8FA43', ink: '#0F3D1E', bg: '#3d5c17' }, img: iconVoice },
  'social-media-management': { theme: { pc: '#7ED491', ink: '#0B2716', bg: '#2e5d43' }, img: iconSocial },
  'gohighlevel': { theme: { pc: '#4ADE80', ink: '#0B2716', bg: '#1f5138' }, img: iconGhl },
  'aeo-geo-optimization': { theme: { pc: '#D9F99D', ink: '#1A2E05', bg: '#557a25' }, img: iconAeo },
  'web-development': { theme: { pc: '#A3E635', ink: '#1A2E05', bg: '#3f6212' }, img: iconWebdev },
};

const shown = services.filter((s) => KEPT[s.slug]);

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
                style={{ '--pc': t.pc, '--ink': t.ink, '--ttl-len': s.title.length } as React.CSSProperties}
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
                <div className="obj"><img src={KEPT[s.slug].img} alt="" draggable={false} /></div>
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
