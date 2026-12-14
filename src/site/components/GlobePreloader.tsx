import { useEffect, useRef } from 'react';

// Direct Globe Ignition V9 preloader (supplied by Huzaifa 2026-12-14):
// logo pieces assemble over a diagonal shutter, the shutter opens, the
// green bolt strikes the cold grey globe and the green light spreads
// across it. Plays once per browser session on the homepage. The old
// hero design is saved on the backup/pre-v9-hero-2026-12-14 branch.

type Energy = { charge: number; x: number; y: number };

export function getEnergy(): Energy {
  const w = window as unknown as { xaveEnergy?: Energy };
  if (!w.xaveEnergy) w.xaveEnergy = { charge: -1, x: 0.08, y: 0.66 };
  return w.xaveEnergy;
}

const SPARKS: [number, number][] = [
  [100.0, 0.0], [-106.8, 98.0], [16.2, -189.3], [143.5, 186.1], [-98.5, -17.0],
  [122.0, -78.4], [-48.3, 183.8], [-109.7, -207.8], [94.2, 33.6], [-133.5, 56.5],
  [78.9, -172.9], [72.7, 223.5], [-87.1, -49.1], [141.2, -32.9], [-107.2, 156.9],
];

export default function GlobePreloader() {
  const overlayRef = useRef<HTMLDivElement>(null);
  const flightRef = useRef<HTMLCanvasElement>(null);
  const impactRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const overlay = overlayRef.current;
    const flight = flightRef.current;
    const impact = impactRef.current;
    if (!overlay || !flight || !impact) return;
    const centerMark = overlay.querySelector('.hx-pre-mark') as HTMLElement;
    const green = centerMark.querySelector('.two') as HTMLImageElement;
    const ctx = flight.getContext('2d')!;
    const ic = impact.getContext('2d')!;
    const BASE = 560;
    const PAD = 920;
    flight.width = flight.height = PAD;
    const drawBolt = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, PAD, PAD);
      ctx.drawImage(green, (PAD - BASE) / 2, (PAD - BASE) / 2, BASE, BASE);
    };
    let timer = 0;
    let phaseTimer = 0;
    let raf = 0;
    let run = 0;
    let phase = 'idle';
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const slope = 1.06;
    const hero = document.querySelector('.rv-hero') as HTMLElement | null;
    const energy = getEnergy();
    const clamp = (t: number) => Math.max(0, Math.min(1, t));
    const smooth = (t: number) => { t = clamp(t); return t * t * (3 - 2 * t); };
    const mix = (a: number, b: number, t: number) => a + (b - a) * t;

    function geometry() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const g = document.getElementById('hx-globe-canvas')!.getBoundingClientRect();
      const desiredY = Math.min(h / 2 - 18, g.top + g.width * 0.48);
      (centerMark.parentElement as HTMLElement).style.transform = `translateY(${desiredY - h / 2}px)`;
      const r = centerMark.getBoundingClientRect();
      const cx = r.width ? r.left + r.width / 2 : w / 2;
      const cy = r.height ? r.top + r.height / 2 : desiredY;
      const pad = Math.ceil(Math.hypot(w, h) * 1.3);
      const side = (p: number[]) => p[1] - (cy + pad) - slope * (p[0] - (cx + pad));
      const corners = [[0, 0], [w + 2 * pad, 0], [w + 2 * pad, h + 2 * pad], [0, h + 2 * pad]];
      function clip(sign: number) {
        const pts: number[][] = [];
        for (let i = 0; i < 4; i++) {
          const a = corners[i];
          const b = corners[(i + 1) % 4];
          const fa = side(a) * sign;
          const fb = side(b) * sign;
          if (fa >= 0) pts.push(a);
          if ((fa >= 0) !== (fb >= 0)) {
            const t = fa / (fa - fb);
            pts.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
          }
        }
        return 'polygon(' + pts.map((p) => p.map((v) => v.toFixed(2) + 'px').join(' ')).join(',') + ')';
      }
      const n = Math.hypot(slope, 1);
      const d = Math.hypot(w, h) * 1.13;
      const vars: Record<string, string> = {
        '--panel-pad': pad + 'px',
        '--clip-a': clip(-1),
        '--clip-b': clip(1),
        '--shutter-dx': (d * slope) / n + 'px',
        '--shutter-dy': -d / n + 'px',
        '--seam-angle': (Math.atan(slope) * 180) / Math.PI + 'deg',
        '--seam-w': Math.hypot(w + 2 * pad, h + 2 * pad) * 2 + 'px',
        '--seam-x': cx + pad + 'px',
        '--seam-y': cy + pad + 'px',
      };
      for (const [k, v] of Object.entries(vars)) overlay!.style.setProperty(k, v);
    }

    function power(q: number) {
      energy.charge = q;
      if (!hero) return;
      hero.style.setProperty('--power', String(Math.max(0, Math.min(1, q))));
      if (q >= 0.12) hero.classList.remove('cold');
      else hero.classList.add('cold');
    }
    function clear() {
      window.clearTimeout(timer);
      window.clearTimeout(phaseTimer);
      cancelAnimationFrame(raf);
      raf = 0;
    }
    function complete() {
      clear();
      phase = 'idle';
      flight!.style.display = 'none';
      impact!.style.display = 'none';
      green.style.visibility = '';
      overlay!.classList.remove('active', 'exiting');
      overlay!.setAttribute('aria-hidden', 'true');
      power(1);
      document.body.style.overflow = '';
      document.documentElement.classList.remove('hx-preloading');
      try { sessionStorage.setItem('hx-preloader-played', '1'); } catch { /* ignore */ }
    }
    function hitPoint(): [number, number] {
      const r = document.getElementById('hx-globe-canvas')!.getBoundingClientRect();
      return [r.left + (0.5 + 0.473 * energy.x) * r.width, r.top + (0.505 - 0.473 * energy.y) * r.width];
    }
    function impactFX(x: number, y: number, t: number) {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (impact!.width !== Math.round(w * dpr) || impact!.height !== Math.round(h * dpr)) {
        impact!.width = Math.round(w * dpr);
        impact!.height = Math.round(h * dpr);
      }
      impact!.style.display = 'block';
      ic.setTransform(dpr, 0, 0, dpr, 0, 0);
      ic.clearRect(0, 0, w, h);
      const u = clamp(t);
      const f = Math.exp(-u * 7);
      const radius = 12 + Math.min(w * 0.19, 185) * smooth(u);
      if (f > 0.001) {
        const glow = ic.createRadialGradient(x, y, 0, x, y, radius);
        glow.addColorStop(0, `rgba(247,255,213,${f * 0.98})`);
        glow.addColorStop(0.1, `rgba(208,255,91,${f * 0.88})`);
        glow.addColorStop(0.34, `rgba(157,228,48,${f * 0.35})`);
        glow.addColorStop(1, 'rgba(118,200,35,0)');
        ic.fillStyle = glow;
        ic.fillRect(x - radius, y - radius, radius * 2, radius * 2);
      }
      if (u < 0.58) {
        const q = u / 0.58;
        ic.save();
        ic.translate(x, y);
        ic.globalAlpha = (1 - q) * 0.9;
        ic.strokeStyle = '#d8ff8c';
        ic.shadowColor = '#a9f345';
        ic.shadowBlur = 7;
        ic.lineWidth = 1.4;
        for (let i = 0; i < 13; i++) {
          const a = i * 2.39996 + 0.3;
          const length = 15 + (i % 5) * 9;
          const from = 7 + q * 37;
          const to = from + length * (1 - q);
          ic.beginPath();
          ic.moveTo(Math.cos(a) * from, Math.sin(a) * from);
          ic.lineTo(Math.cos(a + 0.035) * ((from + to) / 2), Math.sin(a + 0.035) * ((from + to) / 2));
          ic.lineTo(Math.cos(a) * to, Math.sin(a) * to);
          ic.stroke();
        }
        ic.restore();
      }
    }
    function open() {
      if (phase !== 'intro') return;
      window.clearTimeout(timer);
      if (reduced.matches) { complete(); return; }
      phase = 'opening';
      geometry();
      const id = run;
      const r = centerMark.getBoundingClientRect();
      const sx = r.left + r.width / 2;
      const sy = r.top + r.height / 2;
      const baseSize = r.width;
      const canvasSize = (baseSize * PAD) / BASE;
      const g = document.getElementById('hx-globe-canvas')!.getBoundingClientRect();
      energy.x = ((sx - g.left) / g.width - 0.5) / 0.473;
      energy.y = (0.505 - (sy - g.top) / g.width) / 0.473;
      const [tx, ty] = hitPoint();
      flight!.style.cssText = `display:block;left:${sx - canvasSize / 2}px;top:${sy - canvasSize / 2}px;width:${canvasSize}px;height:${canvasSize}px;transform:scale(1);opacity:1;filter:drop-shadow(0 0 12px #b3ee3a66);`;
      drawBolt();
      green.style.visibility = 'hidden';
      overlay!.classList.add('exiting');
      const opening = 1050;
      const hold = 80;
      const strikeMs = 270;
      const absorb = 95;
      const powerMs = 850;
      const start = performance.now();
      function tick(now: number) {
        if (id !== run || phase === 'idle') return;
        const elapsed = now - start;
        if (elapsed < opening) { raf = requestAnimationFrame(tick); return; }
        if (phase === 'opening') {
          phase = 'flying';
          overlay!.classList.remove('active', 'exiting');
          overlay!.setAttribute('aria-hidden', 'true');
        }
        const f = elapsed - opening - hold;
        if (f < 0) { raf = requestAnimationFrame(tick); return; }
        if (f < strikeMs) {
          const t = clamp(f / strikeMs);
          const k = t * t * t;
          const scale = mix(1, 0.095, k);
          flight!.style.transform = `scale(${scale})`;
          flight!.style.filter = `brightness(${1 + 0.55 * k}) drop-shadow(0 0 ${12 + 9 * k}px #c5ff5388)`;
        } else {
          phase = 'impact';
          const dt = f - strikeMs;
          const q = clamp(dt / absorb);
          if (q < 1) {
            flight!.style.transform = `scale(${mix(0.095, 0.012, smooth(q))})`;
            flight!.style.opacity = String(1 - smooth(q));
          } else {
            flight!.style.display = 'none';
          }
          power(clamp(dt / powerMs));
          impactFX(tx, ty, clamp(dt / 560));
          if (dt >= powerMs) { complete(); return; }
        }
        raf = requestAnimationFrame(tick);
      }
      raf = requestAnimationFrame(tick);
      phaseTimer = window.setTimeout(() => { if (id === run) complete(); }, opening + hold + strikeMs + powerMs + 600);
    }
    function play() {
      clear();
      run++;
      phase = 'intro';
      power(-1);
      impact!.style.display = 'none';
      flight!.style.display = 'none';
      flight!.style.opacity = '1';
      green.style.visibility = '';
      if (!overlay!.classList.contains('active')) {
        overlay!.classList.add('active');
      }
      geometry();
      overlay!.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      window.scrollTo(0, 0);
      if (reduced.matches) { complete(); return; }
      timer = window.setTimeout(open, Math.max(350, Math.min(1510, 1900 - performance.now())));
    }

    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && phase !== 'idle') complete(); };
    const onResize = () => {
      if (phase === 'flying' || phase === 'opening' || phase === 'impact') complete();
      else if (phase === 'intro') geometry();
    };
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);

    let played = false;
    try { played = sessionStorage.getItem('hx-preloader-played') === '1'; } catch { /* ignore */ }
    if (played || reduced.matches) {
      power(1);
    } else {
      const imgs = Array.from(overlay.querySelectorAll('img'));
      Promise.race([
        Promise.all(imgs.map((i) => i.decode().catch(() => undefined))),
        new Promise((r) => setTimeout(r, 350)),
      ]).then(play).catch(complete);
    }

    return () => {
      clear();
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
      document.body.style.overflow = '';
      power(1);
    };
  }, []);

  return (
    <>
      <div className="hx-pre-overlay active" ref={overlayRef} aria-label="Xavelight introduction" aria-hidden="false">
        <div className="hx-pre-panel top" />
        <div className="hx-pre-panel bottom" />
        <div className="hx-pre-stage" aria-hidden="true">
          <div className="hx-pre-center">
            <div className="hx-pre-flare" />
            <div className="hx-pre-beam" />
            <div className="hx-pre-mark">
              <img className="piece one" src="/preloader-piece-one.png" alt="" draggable={false} fetchPriority="high" />
              <img className="piece two" src="/preloader-piece-two.png" alt="" draggable={false} fetchPriority="high" />
              <img className="piece three" src="/preloader-piece-three.png" alt="" draggable={false} fetchPriority="high" />
            </div>
            <div className="hx-pre-scan" />
            {SPARKS.map(([x, y], i) => (
              <i key={i} className="hx-pre-spark" style={{ '--x': `${x}px`, '--y': `${y}px` } as React.CSSProperties} />
            ))}
          </div>
        </div>
      </div>
      <canvas className="hx-pre-flight" ref={flightRef} aria-hidden="true" />
      <canvas className="hx-pre-impact" ref={impactRef} aria-hidden="true" />
    </>
  );
}
