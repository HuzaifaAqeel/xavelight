import { useEffect, useRef } from 'react';
import { Link } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { useCms } from '../contexts/CmsContext';
import { brands as defaultBrands } from '../data';

// Homepage hero, ported from the supplied Xavelight_Hero.html
// (2026-12-11). Same design, text, cycling words and glossy 3D icons
// as the file: the first word cycles Attract, Convert, Retain, Scale,
// each with its own 3D-style icon, while the grainy pastel gradient
// panel changes colour. The site header is untouched (the file's own
// nav is not used). The animation is the file's own loop, ported
// verbatim, driving the word/icon/background layers by direct style
// updates so it never re-renders.

const WORDS = ['Attract', 'Convert', 'Retain', 'Scale'];
const TINT = ['#E9C22E', '#F2772F', '#3FB874', '#C564C4'];

function mx(h: string, t: number, w: boolean): string {
  const n = parseInt(h.slice(1), 16);
  const c = w ? 255 : 0;
  return 'rgb(' + [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(v + (c - v) * t)).join(',') + ')';
}

// Glossy 3D-style icon for one word, as an SVG string (same shapes and
// gradients as the file). Rendered through innerHTML, so the SVG
// attribute names stay exactly as the file wrote them.
function ico(k: number): string {
  const c = TINT[k];
  const g = 'url(#g' + k + ')';
  const hl = '<ellipse cx="72" cy="62" rx="16" ry="7" transform="rotate(-35 72 62)" fill="#fff" opacity=".6" filter="url(#b' + k + ')"/>';
  const d = '<defs><radialGradient id="g' + k + '" cx=".35" cy=".28" r=".85"><stop offset="0" stop-color="' + mx(c, .62, true) + '"/><stop offset=".42" stop-color="' + c + '"/><stop offset="1" stop-color="' + mx(c, .45, false) + '"/></radialGradient><filter id="b' + k + '"><feGaussianBlur stdDeviation="2.5"/></filter></defs>';
  let s = '';
  if (k === 0) s = '<path d="M100 18C106 68 132 94 182 100C132 106 106 132 100 182C94 132 68 106 18 100C68 94 94 68 100 18Z" fill="' + g + '"/><circle cx="168" cy="38" r="12" fill="' + g + '"/><circle cx="34" cy="164" r="10" fill="' + g + '"/>' + hl;
  if (k === 1) s = '<circle cx="100" cy="100" r="44" fill="' + g + '"/><circle cx="100" cy="100" r="34" fill="none" stroke="' + mx(c, .3, false) + '" stroke-opacity=".35" stroke-width="3"/><text x="100" y="119" font-size="54" font-weight="800" text-anchor="middle" fill="' + mx(c, .38, false) + '" font-family="Arial,sans-serif">$</text><path d="M36 100A64 64 0 0 1 100 36" fill="none" stroke="' + g + '" stroke-width="16" stroke-linecap="round"/><polygon points="98,16 128,36 98,58" fill="' + g + '"/><path d="M164 100A64 64 0 0 1 100 164" fill="none" stroke="' + g + '" stroke-width="16" stroke-linecap="round"/><polygon points="102,142 72,164 102,184" fill="' + g + '"/>' + hl;
  if (k === 2) s = '<path d="M100 172C40 128 24 94 38 62C50 36 86 34 100 62C114 34 150 36 162 62C176 94 160 128 100 172Z" fill="' + g + '"/>' + hl.replace('cx="72"', 'cx="66"');
  if (k === 3) s = [[32, 112, 62], [80, 80, 94], [128, 44, 130]].map((b) => '<rect x="' + b[0] + '" y="' + b[1] + '" width="42" height="' + b[2] + '" rx="15" fill="' + g + '"/><rect x="' + (b[0] + 8) + '" y="' + (b[1] + 7) + '" width="10" height="' + Math.min(b[2] - 20, 30) + '" rx="5" fill="#fff" opacity=".5" filter="url(#b3)"/>').join('');
  return '<svg viewBox="0 0 200 200" aria-hidden="true">' + d + s + '</svg>';
}

const LAYERS = [
  { b1: '#F2ECDF', b2: '#F4EBC6', g: '246,222,104' },
  { b1: '#F8DCC7', b2: '#F9CBA9', g: '249,150,84' },
  { b1: '#E9EBE0', b2: '#DFE9D4', g: '150,206,150' },
  { b1: '#F0E4E6', b2: '#ECD6E2', g: '222,150,200' },
];

export default function XavelightHero() {
  const rootRef = useRef<HTMLElement>(null);
  const slotsRef = useRef<HTMLSpanElement>(null);
  const { cms } = useCms();
  // Brand logos for the scrolling strip, from the CMS Brand Strip
  // (admin-editable); fall back to the defaults if the list is empty.
  const brands = cms.brands.length
    ? cms.brands
    : defaultBrands.map(([letter, name], i) => ({ id: 'default-' + i, letter, name }));

  useEffect(() => {
    const root = rootRef.current;
    const host = slotsRef.current;
    if (!root || !host) return;
    host.innerHTML = WORDS.map((w, k) => '<span class="xh-slot"><span class="xh-ico">' + ico(k) + '</span><span class="xh-w">' + w + '</span></span>').join('');
    const W = Array.from(host.querySelectorAll<HTMLElement>('.xh-w'));
    const I = Array.from(host.querySelectorAll<HTMLElement>('.xh-ico'));
    const L = Array.from(root.querySelectorAll<HTMLElement>('.xh-layer'));
    const S = 1.75;
    let t = 0;
    let last = 0;
    let raf = 0;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cl = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
    const eo = (x: number) => { x = cl(x); return 1 - Math.pow(1 - x, 3); };
    const ei = (x: number) => { x = cl(x); return x * x * x; };
    const ss = (x: number) => { x = cl(x); return x * x * (3 - 2 * x); };
    const render = (tt: number) => {
      const p = tt / S;
      const i = Math.floor(p) % 4;
      const l = tt % S;
      const lv = ei((l - (S - .42)) / .42);
      for (let k = 0; k < 4; k++) {
        let o = 0, y = .32, bl = 10, sc = .96, io = 0, is = .7, ir = -14;
        if (k === i) {
          const e = eo(l / .5); o = e; y = .32 * (1 - e); bl = 10 * (1 - e); sc = .96 + .04 * e;
          const ie = eo((l - .06) / .5); io = ie; is = .7 + .3 * ie; ir = -14 * (1 - ie);
          if (lv > 0) { o *= 1 - lv; io *= 1 - lv; y = -.16 * lv; bl = 8 * lv; sc = 1; }
        }
        const fl = reduce ? 0 : Math.sin(tt * 1.6 + k * 1.3);
        const wEl = W[k]; const iEl = I[k]; const lEl = L[k];
        if (wEl) {
          wEl.style.opacity = String(o);
          wEl.style.transform = 'translateY(' + y + 'em) scale(' + sc + ')';
          wEl.style.filter = bl > .05 ? 'blur(' + bl + 'px)' : 'none';
        }
        if (iEl) {
          iEl.style.opacity = String(io);
          iEl.style.transform = 'translateY(' + (fl * .028) + 'em) rotate(' + (ir + fl * 3) + 'deg) scale(' + is + ')';
        }
        const pl = tt < S ? Math.max(p, .22) : p;
        let u = ((pl - k) % 4 + 4) % 4;
        if (u > 3.78) u -= 4;
        let lo: number;
        if (u < -.22) lo = 0;
        else if (u < .22) lo = ss((u + .22) / .44);
        else if (u < .78) lo = 1;
        else if (u < 1.22) lo = 1 - ss((u - .78) / .44);
        else lo = 0;
        if (lEl) {
          lEl.style.opacity = String(lo);
          lEl.style.transform = reduce ? 'scale(1.08)' : 'translate(' + (Math.sin(tt * .35 + k * 1.7) * 2.2) + '%,' + (Math.cos(tt * .28 + k) * 1.6) + '%) scale(1.08)';
        }
      }
    };
    const frame = (n: number) => {
      if (!last) last = n;
      const dt = Math.min((n - last) / 1000, .1);
      last = n;
      t += dt;
      render(t);
      raf = requestAnimationFrame(frame);
    };
    if (reduce) render(S + .9);
    else { render(0); raf = requestAnimationFrame(frame); }
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <section className="hx-xh" ref={rootRef} aria-label="Xavelight hero">
      <div className="xh-hero">
        {LAYERS.map((l, i) => (
          <div key={i} className="xh-layer" style={{ '--b1': l.b1, '--b2': l.b2, '--g': l.g } as React.CSSProperties} />
        ))}
        <div className="xh-grain" />
        <h1 className="xh-h1" aria-label="Attract more customers, on autopilot.">
          <span className="xh-r xh-r1" ref={slotsRef} aria-hidden="true" />
          <span className="xh-r" aria-hidden="true">more customers,</span>
          <span className="xh-r" aria-hidden="true">on autopilot.</span>
        </h1>
        <div className="xh-row">
          <Button asChild variant="default" className="hx-button hx-primary"><Link to="/contact">Book a Free Strategy Call</Link></Button>
          <Button asChild variant="outline" className="hx-button hx-secondary"><a href="#process">See how it works</a></Button>
          <p className="xh-cap">Xavelight builds the complete growth system behind your business:<br />ads, leads, website and follow-up, all working together.</p>
        </div>
      </div>
      <div className="xh-strip">
        <svg className="xh-notch" viewBox="0 0 1440 62" preserveAspectRatio="none" aria-hidden="true"><path d="M0 62 H1062 C1092 62 1098 54 1116 34 C1138 9 1146 1 1178 1 H1440 V62 Z" fill="#FBF6EF" /></svg>
        <div className="xh-hint">↓ Scroll to learn more</div>
        <div className="xh-marquee" aria-label="Brands Xavelight works with">
          <div className="xh-track">
            {[...brands, ...brands].map((b, i) => (
              <span className="xh-brand" key={b.id + '-' + i} aria-hidden={i >= brands.length || undefined}>
                <span className="xh-brand-mark">{b.letter}</span>
                <span className="xh-brand-name">{b.name}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
