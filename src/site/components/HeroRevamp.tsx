import { useEffect, useLayoutEffect, useRef } from 'react';
import { ArrowRight, PhoneMissed, Share2, MousePointerClick, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CTA } from './Design';
import { useCms } from '../contexts/CmsContext';
import { brands as defaultBrands } from '../data';

// Position the cards before paint on the client so the orb is never
// seen empty after hydration; a no-op effect during server rendering.
const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

// Black and white company logos extracted from each company's own
// website, shown before the name in the marquee. Companies without a
// public website (or with the site down) fall back to a monogram tile.
const LOGOS: Record<string, string> = {
  'Club X': '/brand-logos/club-x.png',
  DishLens: '/brand-logos/dishlens.png',
  Triminage: '/brand-logos/triminage.png',
  'Social Directions Agency': '/brand-logos/social-directions-agency.png',
  'Recovery Buddy': '/brand-logos/recovery-buddy.png',
  Rafold: '/brand-logos/rafold.png',
  'Ripped Grandpa': '/brand-logos/ripped-grandpa.png',
  HaloHouse: '/brand-logos/halohouse.png',
  Buzful: '/brand-logos/buzful.png',
  'AA Recovery and Transport': '/brand-logos/aa-recovery-and-transport.png',
  'Celestial Spring Real Estate': '/brand-logos/celestial-spring-real-estate.png',
  Gemuro: '/brand-logos/gemuro.png',
  'Pure Joy': '/brand-logos/pure-joy.png',
  'Endura Paint': '/brand-logos/endura-paint.png',
  'Guardian NorthWest': '/brand-logos/guardian-northwest.png',
  'Texas Tulsa Connection': '/brand-logos/texas-tulsa-connection.png',
  'Access Medical and Health Clinic': '/brand-logos/access-medical.png',
  'Lifetime Family Dental': '/brand-logos/lifetime-family-dental.png',
  'Vision Express Eye Clinic': '/brand-logos/vision-express.png',
};

// Logos that already contain the company's full name: show the logo
// only, with no name text beside it.
const LOGO_ONLY = new Set([
  'Buzful',
  'Social Directions Agency',
  'HaloHouse',
  'AA Recovery and Transport',
  'Gemuro',
]);

// The four problem cards. They start scattered in the hero orb and fly
// into the problem section slots as the visitor scrolls.
const CARDS = [
  {
    badge: 'Lead flow',
    num: '01 / 04',
    title: 'You run ads, but the leads go cold.',
    support: 'Clicks come in, but slow follow-up lets ready buyers slip away.',
    status: 'Follow-up too slow',
    Icon: PhoneMissed,
  },
  {
    badge: 'Social media',
    num: '02 / 04',
    title: 'Your social pages are active, but nobody buys.',
    support: 'Posts get views and likes, yet few turn into enquiries or sales.',
    status: 'Views, not sales',
    Icon: Share2,
  },
  {
    badge: 'Website funnel',
    num: '03 / 04',
    title: "Your website looks fine, but it doesn't convert.",
    support: 'Visitors land, look around, and leave without booking or buying.',
    status: 'Weak conversion',
    Icon: MousePointerClick,
  },
  {
    badge: 'Retention',
    num: '04 / 04',
    title: 'Customers buy once and disappear.',
    support: 'No follow-up or nurture brings them back for the next purchase.',
    status: 'No repeat purchase',
    Icon: RefreshCw,
  },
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
        cards[i].style.boxShadow = `0 ${lift}px ${blur}px rgba(15,61,30,${mix(0.16, 0.09, t)}), 0 8px 18px rgba(15,61,30,${mix(0.07, 0.04, t)})`;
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
            <h1 className="rv-h1" aria-label="Attract more customers, on autopilot.">
              <span className="rv-rotator" ref={rotatorRef} aria-hidden="true">
                {WORDS.map((w, i) => (
                  <span key={w} className={i === 0 ? 'active' : undefined}>{w}</span>
                ))}
              </span>
              <span className="rv-h1-line">more customers,</span>
              <span className="rv-h1-line">on autopilot.</span>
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
                    <span className="rv-logo-item" key={b.id}>
                      {LOGOS[b.name] ? (
                        <img
                          className={LOGO_ONLY.has(b.name) ? 'rv-logo-img rv-logo-img-only' : 'rv-logo-img'}
                          src={LOGOS[b.name]}
                          alt={LOGO_ONLY.has(b.name) ? b.name : ''}
                        />
                      ) : (
                        <span className="rv-logo-mono" aria-hidden="true">{b.letter}</span>
                      )}
                      {!LOGO_ONLY.has(b.name) && <span className="rv-logo-name">{b.name}</span>}
                    </span>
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
            <div className="rv-kicker">The problem</div>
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
        {CARDS.map((c) => (
          <article className="rv-problem-card" key={c.num}>
            <div className="rv-card-visual">
              <span className="rv-card-icon"><c.Icon aria-hidden="true" /></span>
              <span className="rv-card-status"><i aria-hidden="true" />{c.status}</span>
            </div>
            <div className="rv-card-copy">
              <div className="rv-card-meta"><span className="rv-badge">{c.badge}</span><span>{c.num}</span></div>
              <h3>{c.title}</h3>
              <p>{c.support}</p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
