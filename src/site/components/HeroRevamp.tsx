import { useEffect, useLayoutEffect, useRef } from 'react';

// Position the cards before paint on the client so the orb is never
// seen empty after hydration; a no-op effect during server rendering.
const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CTA } from './Design';
import { useCms } from '../contexts/CmsContext';
import { brands as defaultBrands } from '../data';

// The four problem cards. They start scattered in the hero orb and fly
// into the problem section slots as the visitor scrolls (the design in
// xavelight-scroll-fixed.html). The card visuals are that file's inline
// SVGs, with gradient ids prefixed so they cannot collide with the page.
const CARD_VISUALS = [
  `<svg viewBox="0 0 296 222" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <linearGradient id="rv-g1" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#eff8dd"/><stop offset="1" stop-color="#d7ebb1"/></linearGradient>
                  <linearGradient id="rv-g2" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#192117"/><stop offset="1" stop-color="#2f3b25"/></linearGradient>
                </defs>
                <rect x="20" y="28" width="182" height="122" rx="20" fill="url(#rv-g2)"/>
                <rect x="34" y="44" width="88" height="8" rx="4" fill="#7d896d" opacity=".75"/>
                <rect x="34" y="60" width="56" height="6" rx="3" fill="#5f6a52" opacity=".8"/>
                <path d="M34 122H184" stroke="#45503c" stroke-dasharray="4 6"/>
                <path d="M35 127 61 102 87 82 110 94 133 88 159 122 182 66" fill="none" stroke="#c5e66b" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
                <circle cx="182" cy="66" r="7" fill="#fff"/>
                <circle cx="182" cy="66" r="4" fill="#c5e66b"/>
                <g transform="translate(154 28)">
                  <rect width="116" height="70" rx="18" fill="#fff" fill-opacity=".94"/>
                  <text x="16" y="24" fill="#728067" font-size="11" font-weight="700">FOLLOW-UP STATUS</text>
                  <text x="16" y="49" fill="#171d15" font-size="16" font-weight="800">Cold leads</text>
                  <rect x="84" y="16" width="18" height="18" rx="9" fill="#eef5df"/>
                  <path d="M89 25h8" stroke="#6d8f2b" stroke-width="1.8" stroke-linecap="round"/>
                </g>
                <g transform="translate(30 160)">
                  <rect width="236" height="42" rx="17" fill="#ffffff" fill-opacity=".84" stroke="#dce7cf"/>
                  <circle cx="24" cy="21" r="10" fill="#e9f4d3"/><path d="M19 21h10M24 16v10" stroke="#6f8a2f" stroke-width="1.8" stroke-linecap="round"/>
                  <text x="44" y="18" fill="#3d4a37" font-size="11" font-weight="700">Ad clicks are coming in</text>
                  <text x="44" y="31" fill="#798573" font-size="10">but leads are not getting contacted fast enough</text>
                  <rect x="184" y="11" width="40" height="20" rx="10" fill="#1b2417"/>
                  <text x="204" y="24" fill="#fff" font-size="10" text-anchor="middle" font-weight="700">Alert</text>
                </g>
              </svg>`,
  `<svg viewBox="0 0 296 222" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <linearGradient id="rv-p1" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fbfcf9"/><stop offset="1" stop-color="#edf6df"/></linearGradient>
                  <linearGradient id="rv-p2" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#1a2118"/><stop offset="1" stop-color="#35432b"/></linearGradient>
                </defs>
                <rect x="36" y="20" width="122" height="180" rx="26" fill="url(#rv-p2)" transform="rotate(-8 97 110)"/>
                <g transform="rotate(-8 97 110)">
                  <rect x="46" y="30" width="102" height="160" rx="18" fill="url(#rv-p1)"/>
                  <rect x="58" y="44" width="36" height="36" rx="12" fill="#e7f2cf"/>
                  <path d="M70 67c10-3 17-11 18-22" stroke="#6e8b2d" stroke-width="3" fill="none" stroke-linecap="round"/>
                  <rect x="58" y="92" width="78" height="10" rx="5" fill="#34442b"/>
                  <rect x="58" y="108" width="62" height="7" rx="3.5" fill="#a8b49b"/>
                  <rect x="58" y="123" width="74" height="32" rx="12" fill="#dceec0"/>
                  <rect x="58" y="162" width="52" height="10" rx="5" fill="#c0c8b5"/>
                </g>
                <g transform="translate(150 58)">
                  <rect width="118" height="86" rx="19" fill="#fff" fill-opacity=".95" stroke="#dce6d1"/>
                  <text x="16" y="24" fill="#798573" font-size="11" font-weight="700">ENGAGEMENT</text>
                  <text x="16" y="57" fill="#161a14" font-size="13" font-weight="800">Views ≠ Sales</text>
                </g>
                <g transform="translate(166 152)">
                  <rect width="88" height="34" rx="17" fill="#1b2417"/>
                  <circle cx="17" cy="17" r="6" fill="#c5e66b"/>
                  <text x="33" y="21" fill="#fff" font-size="8" font-weight="700">No buyers yet</text>
                </g>
              </svg>`,
  `<svg viewBox="0 0 296 222" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <linearGradient id="rv-w1" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffffff"/><stop offset="1" stop-color="#eff6e2"/></linearGradient>
                </defs>
                <rect x="22" y="28" width="252" height="146" rx="20" fill="url(#rv-w1)" stroke="#d9e4cd"/>
                <rect x="22" y="28" width="252" height="24" rx="20" fill="#1a2118"/>
                <circle cx="40" cy="40" r="3" fill="#c5e66b"/><circle cx="50" cy="40" r="3" fill="#a7b593"/><circle cx="60" cy="40" r="3" fill="#a7b593"/>
                <rect x="90" y="36" width="110" height="8" rx="4" fill="#4b5741"/>
                <rect x="40" y="70" width="90" height="12" rx="6" fill="#253022"/>
                <rect x="40" y="92" width="74" height="8" rx="4" fill="#b1bbab"/>
                <rect x="40" y="106" width="92" height="8" rx="4" fill="#b1bbab"/>
                <rect x="40" y="127" width="64" height="24" rx="12" fill="#c5e66b"/>
                <text x="72" y="143" fill="#182112" font-size="12" font-weight="800" text-anchor="middle">Book now</text>
                <rect x="160" y="69" width="92" height="62" rx="14" fill="#e7f1d8"/>
                <circle cx="206" cy="101" r="22" fill="#b9d28a"/>
                <path d="M194 101h24M206 89v24" stroke="#f7faef" stroke-width="4" stroke-linecap="round"/>
                <g transform="translate(126 148)">
                  <rect width="146" height="46" rx="18" fill="#fff" stroke="#dce6d1"/>
                  <text x="16" y="19" fill="#748070" font-size="11" font-weight="700">CONVERSION RATE</text>
                  <text x="16" y="35" fill="#171c15" font-size="12" font-weight="800">Weak conversion</text>
                </g>
              </svg>`,
  `<svg viewBox="0 0 296 222" xmlns="http://www.w3.org/2000/svg">
                <circle cx="148" cy="104" r="76" fill="none" stroke="#d0dec2" stroke-width="2" stroke-dasharray="5 8"/>
                <circle cx="148" cy="104" r="58" fill="none" stroke="#c5e66b" stroke-width="15" stroke-dasharray="124 240" transform="rotate(-95 148 104)" stroke-linecap="round"/>
                <circle cx="148" cy="104" r="58" fill="none" stroke="#31402a" stroke-width="15" stroke-dasharray="66 298" transform="rotate(62 148 104)" stroke-linecap="round"/>
                <circle cx="148" cy="104" r="39" fill="#fff" stroke="#e2ead8"/>
                <path d="M137 99h22l-3 16h-16zM141 98v-5a7 7 0 0 1 14 0v5" fill="none" stroke="#506449" stroke-width="2.5" stroke-linecap="round"/>
                <text x="148" y="128" fill="#7b8678" font-size="10" text-anchor="middle">one purchase</text>
                <g transform="translate(22 34)">
                  <rect width="92" height="42" rx="16" fill="#fff" stroke="#dbe5d1"/>
                  <circle cx="18" cy="21" r="9" fill="#e7f3cf"/>
                  <path d="M14 21h8M18 17v8" stroke="#72902f" stroke-width="1.8" stroke-linecap="round"/>
                  <text x="34" y="19" fill="#3f4c38" font-size="11" font-weight="800">Order placed</text>
                  <text x="34" y="31" fill="#81907f" font-size="9">Customer joined</text>
                </g>
                <g transform="translate(181 143)">
                  <rect width="94" height="44" rx="17" fill="#1c2419"/>
                  <circle cx="17" cy="22" r="6" fill="#c5e66b"/>
                  <text x="31" y="20" fill="#fff" font-size="10" font-weight="700">No return</text>
                  <text x="31" y="31" fill="#c1cbb6" font-size="8">No nurture or reactivation</text>
                </g>
                <path d="M216 80c-8 4-13 9-16 18" stroke="#6c7f64" stroke-width="2.2" fill="none" stroke-linecap="round"/>
                <path d="M78 138c6 8 11 13 19 16" stroke="#6c7f64" stroke-width="2.2" fill="none" stroke-linecap="round"/>
              </svg>`
];

const CARDS = [
  { badge: 'Lead flow', num: '01 / 04', title: 'You run ads, but the leads go cold.' },
  { badge: 'Social media', num: '02 / 04', title: 'Your social pages are active, but nobody buys.' },
  { badge: 'Website funnel', num: '03 / 04', title: "Your website looks fine, but it doesn't convert." },
  { badge: 'Retention', num: '04 / 04', title: 'Customers buy once and disappear.' },
];

const WORDS = ['Attract', 'Convert', 'Retain', 'Scale'];

export default function HeroRevamp() {
  const { cms } = useCms();
  const brands = cms.brands.length
    ? cms.brands
    : defaultBrands.map(([letter, name], i) => ({ id: 'default-' + i, letter, name }));
  const stageRef = useRef<HTMLDivElement>(null);
  const artRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const rotatorRef = useRef<HTMLSpanElement>(null);

  useIsoLayoutEffect(() => {
    const stage = stageRef.current;
    const art = artRef.current;
    const layer = layerRef.current;
    const hero = heroRef.current;
    const rotator = rotatorRef.current;
    if (!stage || !art || !layer || !hero || !rotator) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

    // Headline word rotator.
    const words = Array.from(rotator.children) as HTMLElement[];
    let word = 0;
    let rotatorTimer = 0;
    const outTimers: number[] = [];
    if (!reduce.matches && words.length > 1) {
      rotatorTimer = window.setInterval(() => {
        const old = words[word];
        old.classList.remove('active');
        old.classList.add('out');
        word = (word + 1) % words.length;
        words[word].classList.add('active');
        outTimers.push(window.setTimeout(() => old.classList.remove('out'), 680));
      }, 2700);
    }

    // Scroll-driven problem cards: scattered in the hero orb, settling
    // into the problem section slots as the visitor scrolls.
    const cards = Array.from(layer.children) as HTMLElement[];
    const slots = Array.from(stage.querySelectorAll('.rv-slot')) as HTMLElement[];
    const clamp = (v: number) => Math.max(0, Math.min(1, v));
    const mix = (a: number, b: number, t: number) => a + (b - a) * t;
    const ease = (t: number) => 1 - Math.pow(1 - t, 3);
    type Geo = { sx: number; sy: number; ss: number; rot: number; ex: number; ey: number; es: number };
    let geometry: Geo[] = [];
    let end = 1;
    let current = 0;
    let goal = 0;
    let raf = 0;

    const draw = () => {
      geometry.forEach((g, i) => {
        const t = reduce.matches ? 1 : ease(clamp((current - i * 0.02) / (1 - i * 0.02)));
        const x = mix(g.sx, g.ex, t);
        const y = mix(g.sy, g.ey, t);
        const s = mix(g.ss, g.es, t);
        const r = mix(g.rot, 0, t);
        cards[i].style.transform = `translate3d(${x - 148}px,${y - 178}px,0) rotate(${r}deg) scale(${s})`;
        cards[i].style.zIndex = String(10 - i);
        const lift = mix(36, 14, t);
        const blur = mix(65, 28, t);
        cards[i].style.boxShadow = `0 ${lift}px ${blur}px rgba(20,24,15,${mix(0.14, 0.08, t)}), 0 8px 18px rgba(20,24,15,${mix(0.06, 0.04, t)})`;
      });
    };

    const frame = () => {
      current += (goal - current) * 0.14;
      if (Math.abs(goal - current) < 0.0005) current = goal;
      draw();
      raf = current !== goal ? requestAnimationFrame(frame) : 0;
    };

    const update = () => {
      goal = reduce.matches ? 1 : clamp(window.scrollY / end);
      if (!raf) raf = requestAnimationFrame(frame);
    };

    const measure = () => {
      const stageRect = stage.getBoundingClientRect();
      const artRect = art.getBoundingClientRect();
      const w = artRect.width;
      const h = artRect.height;
      const cx = artRect.left - stageRect.left + w / 2;
      const cy = artRect.top - stageRect.top + h / 2 - 6;
      const mobile = window.innerWidth <= 900;
      const base = Math.min(w / 540, h / 520, mobile ? 0.93 : 1.03);
      const positions = mobile
        ? [[-72, -64, -13], [70, -60, 11], [-64, 84, -9], [72, 86, 10]]
        : [[-136, -90, -14], [122, -76, 12], [-120, 94, -9], [133, 108, 10]];
      geometry = slots.map((slot, i) => {
        const r = slot.getBoundingClientRect();
        const [dx, dy, rot] = positions[i];
        return {
          sx: cx + dx * base,
          sy: cy + dy * base,
          ss: base * (mobile ? 0.78 : 0.88),
          rot,
          ex: r.left - stageRect.left + r.width / 2,
          ey: r.top - stageRect.top + r.height / 2,
          es: r.width / 296,
        };
      });
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      end = Math.max(160, Math.min(hero.offsetHeight * 0.95, maxScroll * 0.84));
      goal = reduce.matches ? 1 : clamp(window.scrollY / end);
      current = goal;
      draw();
      layer.classList.add('ready');
    };

    measure();
    if (document.fonts?.ready) document.fonts.ready.then(measure);
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', measure);
    reduce.addEventListener('change', measure);
    return () => {
      window.clearInterval(rotatorTimer);
      outTimers.forEach((t) => window.clearTimeout(t));
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', measure);
      reduce.removeEventListener('change', measure);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="hx-revamp" ref={stageRef}>
      <section className="rv-hero" ref={heroRef}>
        <div className="rv-wrap">
          <div className="rv-copy">
            <div className="rv-eyebrow"><b aria-hidden="true">✦</b> Connected growth systems for service businesses</div>
            <h1 className="rv-h1" aria-label="Attract more customers, on autopilot.">
              <span className="rv-rotator" ref={rotatorRef} aria-hidden="true">
                {WORDS.map((w, i) => (
                  <span key={w} className={i === 0 ? 'active' : undefined}>{w}</span>
                ))}
              </span>{' '}
              more customers, on autopilot.
            </h1>
            <p className="rv-lead">Xavelight builds the complete growth system behind your business: ads, leads, website and follow-up, all working together.</p>
            <div className="rv-actions">
              <CTA />
              <Button asChild variant="outline" className="hx-button hx-secondary">
                <a href="#problem">See How It Works <ArrowRight aria-hidden="true" /></a>
              </Button>
            </div>
          </div>
          <div className="rv-hero-side" ref={artRef}>
            <div className="rv-hero-orb" aria-hidden="true" />
            <div className="rv-hero-caption">Scroll to watch the cards connect</div>
          </div>
        </div>
      </section>
      <section className="rv-logos">
        <div className="rv-wrap">
          <div className="rv-logo-label"><b>Client work</b> Companies and brands from the Xavelight portfolio.</div>
          <div className="rv-marquee" aria-label="Companies and brands Xavelight has worked with">
            <div className="rv-track">
              {[0, 1].map((copy) => (
                <div className="rv-logo-group" key={copy} aria-hidden={copy === 1 ? true : undefined}>
                  {brands.map((b) => (
                    <span className="rv-logo-item" key={b.id}>{b.name}</span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
      <section className="rv-problem" id="problem">
        <div className="rv-wrap">
          <div className="rv-problem-head">
            <div className="rv-kicker">Problem Section</div>
            <h2 className="rv-h2">Sound familiar?</h2>
            <p>Four common problems. One disconnected system.</p>
          </div>
          <div className="rv-slots" aria-hidden="true">
            <div className="rv-slot" />
            <div className="rv-slot" />
            <div className="rv-slot" />
            <div className="rv-slot" />
          </div>
          <p className="rv-closing">The problem isn&rsquo;t effort. It&rsquo;s that none of these pieces are connected. <strong className="rv-fix">We fix that.</strong></p>
        </div>
      </section>
      <div className="rv-card-layer" ref={layerRef}>
        {CARDS.map((c, i) => (
          <article className="rv-problem-card" key={c.num}>
            <div className="rv-card-shell">
              <div className="rv-visual">
                <div className="rv-glow rv-glow-one" aria-hidden="true" />
                <div className="rv-glow rv-glow-two" aria-hidden="true" />
                <div className="rv-visual-svg" dangerouslySetInnerHTML={{ __html: CARD_VISUALS[i] }} />
              </div>
              <div className="rv-card-copy">
                <div className="rv-card-meta"><span className="rv-badge">{c.badge}</span><span>{c.num}</span></div>
                <h3>{c.title}</h3>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
