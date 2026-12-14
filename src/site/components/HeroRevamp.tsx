import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Plus } from 'lucide-react';
import iconLeadflow from '@/assets/problem-icon-leadflow.png';
import iconSocial from '@/assets/problem-icon-social.png';
import iconFunnel from '@/assets/problem-icon-funnel.png';
import iconRetention from '@/assets/problem-icon-retention.png';
import { Button } from '@/components/ui/button';
import { CTA } from './Design';
import { useCms } from '../contexts/CmsContext';
import { brands as defaultBrands } from '../data';
import GlobePreloader, { getEnergy } from './GlobePreloader';

// White versions of each company's own logo, extracted from their
// website and converted to black and white, then inverted for the
// dark strip. Shown before the name; companies without a logo fall
// back to a monogram tile.
const LOGOS: Record<string, string> = {
  'Brand North': '/brand-logos-light/brand-north.png',
  'Club X': '/brand-logos-light/club-x.png',
  DishLens: '/brand-logos-light/dishlens.png',
  Triminage: '/brand-logos-light/triminage.png',
  'Social Directions Agency': '/brand-logos-light/social-directions-agency.png',
  'Recovery Buddy': '/brand-logos-light/recovery-buddy.png',
  Rafold: '/brand-logos-light/rafold.png',
  'Ripped Grandpa': '/brand-logos-light/ripped-grandpa.png',
  HaloHouse: '/brand-logos-light/halohouse.png',
  Buzful: '/brand-logos-light/buzful.png',
  'AA Recovery and Transport': '/brand-logos-light/aa-recovery-and-transport.png',
  'Celestial Spring Real Estate': '/brand-logos-light/celestial-spring-real-estate.png',
  Gemuro: '/brand-logos-light/gemuro.png',
  'Pure Joy': '/brand-logos-light/pure-joy.png',
  'Endura Paint': '/brand-logos-light/endura-paint.png',
  'Guardian NorthWest': '/brand-logos-light/guardian-northwest.png',
  'Texas Tulsa Connection': '/brand-logos-light/texas-tulsa-connection.png',
  'Access Medical': '/brand-logos-light/access-medical.png',
  'Lifetime Family Dental': '/brand-logos-light/lifetime-family-dental.png',
  'Vision Express Eye Clinic': '/brand-logos-light/vision-express.png',
};

// Logos that already contain the company's full name: show the logo
// only, with no name text beside it.
const LOGO_ONLY = new Set([
  'Brand North',
  'Buzful',
  'Social Directions Agency',
  'HaloHouse',
  'AA Recovery and Transport',
  'Gemuro',
]);

const CARDS = [
  {
    badge: 'Lead flow',
    num: '01 / 04',
    title: 'You run ads, but the leads go cold.',
    support: 'Clicks come in, but slow follow-up lets ready buyers slip away.',
    status: 'Follow-up too slow',
    img: iconLeadflow,
  },
  {
    badge: 'Social media',
    num: '02 / 04',
    title: 'Your social pages are active, but nobody buys.',
    support: 'Posts get views and likes, yet few turn into enquiries or sales.',
    status: 'Views, not sales',
    img: iconSocial,
  },
  {
    badge: 'Website funnel',
    num: '03 / 04',
    title: "Your website looks fine, but it doesn't convert.",
    support: 'Visitors land, look around, and leave without booking or buying.',
    status: 'Weak conversion',
    img: iconFunnel,
  },
  {
    badge: 'Retention',
    num: '04 / 04',
    title: 'Customers buy once and disappear.',
    support: 'No follow-up or nurture brings them back for the next purchase.',
    status: 'No repeat purchase',
    img: iconRetention,
  },
];

const WORDS = ['Attract', 'Convert', 'Retain', 'Scale'];

type Star = {
  left: string;
  top: string;
  size: string;
  opacity: number;
  duration: string;
  delay: string;
  bright: boolean;
};

function makeStars(): Star[] {
  let seed = 123;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  return Array.from({ length: 420 }, () => {
    const bright = rand() > 0.975;
    const size = bright ? 1.6 + rand() * 1.2 : 0.45 + Math.pow(rand(), 2) * 1.2;
    return {
      left: `${rand() * 100}%`,
      top: `${rand() * 94}%`,
      size: `${size}px`,
      opacity: bright ? 0.72 + rand() * 0.25 : 0.14 + rand() * 0.48,
      duration: `${4 + rand() * 8}s`,
      delay: `-${rand() * 12}s`,
      bright,
    };
  });
}

const VERT = `attribute vec2 position;varying vec2 v;void main(){v=position*.5+.5;gl_Position=vec4(position,0.,1.);}`;
const FRAG = `precision highp float;varying vec2 v;uniform float time;uniform sampler2D earth,cloud;uniform float charge;uniform vec2 strikeAt;
vec2 uv(vec3 n,float a){vec3 p=vec3(n.x,n.y*.9744-n.z*.22495,n.y*.22495+n.z*.9744);return vec2(fract(atan(p.x,p.z)/6.2831853+.5+a),.5-asin(clamp(p.y,-1.,1.))/3.14159265);}
float cm(float c){return smoothstep(.09,.79,c)*.73;}
void main(){
 vec2 xy=vec2((v.x-.5)/.473,(.505-(1.-v.y)*.66)/.473);
 float r=length(xy);
 if(r>1.06){gl_FragColor=vec4(0.);return;}
 float cap=smoothstep(-.24,.78,xy.y-.24*xy.x);
 float dist=length(xy-strikeAt);
 float waveFront=charge*2.8;
 float on=smoothstep(dist-.09,dist+.16,waveFront)*step(0.,charge);
 float pd=(dist-waveFront)*12.;
 float pulse=exp(-pd*pd)*step(0.,charge)*(1.-smoothstep(.70,1.,charge));
 if(charge>=1.){on=1.;pulse=0.;}
 if(r>=1.){
   float halo=(.82*exp(-(r-1.)*250.)+.18*exp(-(r-1.)*52.))*cap;
   gl_FragColor=vec4(mix(vec3(.46,.49,.52),vec3(.73,.93,.58),on),halo*mix(.20,1.,on)+pulse*.13*cap);
   return;
 }
 vec3 n=vec3(xy,sqrt(max(0.,1.-r*r)));
 vec2 eu=uv(n,.96+time*.0028);
 vec2 texel=vec2(.00034,.00068);
 vec3 e0=texture2D(earth,eu).rgb;
 vec3 e1=texture2D(earth,eu+vec2(texel.x,0.)).rgb;
 vec3 e2=texture2D(earth,eu-vec2(texel.x,0.)).rgb;
 vec3 e3=texture2D(earth,eu+vec2(0.,texel.y)).rgb;
 vec3 e4=texture2D(earth,eu-vec2(0.,texel.y)).rgb;
 vec3 e=clamp(e0*1.92-(e1+e2+e3+e4)*0.23,0.,1.);
 float q=pow(dot(e,vec3(.27,.60,.13)),.67);
 vec2 cu=uv(n,.22+time*.00355);
 float c=texture2D(cloud,cu).r;
 float c2=texture2D(cloud,vec2(fract(cu.x+.00265),cu.y)).r;
 float m=cm(c);
 float sh=.92+.20*clamp((c-c2)*2.9+.5,0.,1.);
 float shadow=1.-.19*cm(texture2D(cloud,vec2(fract(cu.x+.0043),cu.y)).r);
 float sun=dot(n,vec3(-.22,.97,-.11));
 float L=pow(smoothstep(-.06,.90,sun),1.08);
 float A=pow(1.-n.z,2.35)*smoothstep(-.18,.78,sun);
 float R=pow(1.-n.z,10.6)*cap;
 vec3 surface=(vec3(.038,.059,.071)+vec3(.82,.90,.72)*q)*(1.-m)*shadow+vec3(.91,.96,.90)*sh*m;
 vec3 col=vec3(.006,.010,.010)+surface*L*vec3(1.09,1.10,1.03)+vec3(.24,.37,.24)*A+vec3(.34,.56,.29)*R;
 col=mix(col,col*vec3(1.0,1.03,.98),.18);
 // Cold globe: actual rotating texture, neutral light, visible curved longitude/latitude.
 float lon=atan(n.x,n.z);float lat=asin(clamp(n.y,-1.,1.));
 float lonLine=1.-smoothstep(.013,.039,abs(sin(lon*9.)));
 float latLine=1.-smoothstep(.013,.040,abs(sin(lat*9.)));
 float grid=max(lonLine,latLine);
 float gray=dot(col,vec3(.299,.587,.114));
 vec3 cold=vec3(.010,.012,.014)+vec3(gray*.23)+vec3(.095,.105,.115)*grid*(.28+.72*n.z)*(.45+.55*L);
 vec3 powered=mix(cold,col,on)+vec3(.50,.85,.20)*pulse*.48;
 gl_FragColor=vec4(powered,1.-smoothstep(.9982,1.00035,r));
}`;

export default function HeroRevamp() {
  const { cms } = useCms();
  const brands = cms.brands.length
    ? cms.brands
    : defaultBrands.map(([letter, name], i) => ({ id: 'default-' + i, letter, name }));
  const stars = useMemo(makeStars, []);
  const rotatorRef = useRef<HTMLSpanElement>(null);
  const [openRow, setOpenRow] = useState(0);
  const planetRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Headline word rotator. The slot is fixed width and the word is
  // right-aligned in it, so "more customers," never moves and the gap
  // between the rotating word and it stays the same for every word.
  useEffect(() => {
    const rotator = rotatorRef.current;
    if (!rotator) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const words = Array.from(rotator.children) as HTMLElement[];
    if (words.length < 2) return;
    let word = 0;
    const outTimers: number[] = [];
    const timer = window.setInterval(() => {
      const old = words[word];
      old.classList.remove('active');
      old.classList.add('out');
      word = (word + 1) % words.length;
      words[word].classList.add('active');
      outTimers.push(window.setTimeout(() => old.classList.remove('out'), 680));
    }, 2700);
    return () => {
      window.clearInterval(timer);
      outTimers.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  // Cinematic Earth: WebGL rendering of the supplied design (NASA Blue
  // Marble earth texture plus procedural clouds), with the CSS gradient
  // planet left in place if WebGL or the textures are unavailable.
  useEffect(() => {
    const canvas = canvasRef.current;
    const planet = planetRef.current;
    if (!canvas || !planet) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let disposed = false;
    let visible = true;

    const gl = canvas.getContext('webgl', {
      alpha: true,
      antialias: false,
      premultipliedAlpha: false,
      powerPreference: 'high-performance',
    }) as WebGLRenderingContext | null;
    if (!gl) return;

    const compile = (type: number, code: string) => {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, code);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) || 'shader');
      return sh;
    };

    let program: WebGLProgram;
    try {
      program = gl.createProgram()!;
      gl.attachShader(program, compile(gl.VERTEX_SHADER, VERT));
      gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('link');
    } catch {
      return;
    }
    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const pos = gl.getAttribLocation(program, 'position');
    gl.enableVertexAttribArray(pos);
    gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
    const timeLoc = gl.getUniformLocation(program, 'time');
    const chargeLoc = gl.getUniformLocation(program, 'charge');
    const strikeLoc = gl.getUniformLocation(program, 'strikeAt');

    const loadTexture = (src: string, unit: number, name: string) =>
      new Promise<void>((resolve, reject) => {
        const im = new Image();
        im.onload = () => {
          const tx = gl.createTexture();
          gl.activeTexture(gl.TEXTURE0 + unit);
          gl.bindTexture(gl.TEXTURE_2D, tx);
          const max = gl.getParameter(gl.MAX_TEXTURE_SIZE) as number;
          let image: TexImageSource = im;
          if (im.width > max || im.height > max) {
            const cv = document.createElement('canvas');
            cv.width = max;
            cv.height = Math.round((im.height * max) / im.width);
            cv.getContext('2d')!.drawImage(im, 0, 0, cv.width, cv.height);
            image = cv;
          }
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          gl.uniform1i(gl.getUniformLocation(program, name), unit);
          resolve();
        };
        im.onerror = reject;
        im.src = src;
      });

    const resize = () => {
      const scale = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.min(2560, Math.round(canvas.clientWidth * scale));
      canvas.height = Math.round(canvas.width * 0.66);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const start = performance.now();
    const render = (now: number) => {
      if (disposed) return;
      gl.uniform1f(timeLoc, reduce ? 0 : (now - start) / 1000);
      const energy = getEnergy();
      gl.uniform1f(chargeLoc, energy.charge);
      gl.uniform2f(strikeLoc, energy.x, energy.y);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (!reduce && visible) raf = requestAnimationFrame(render);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const wasVisible = visible;
        visible = entries[0]?.isIntersecting ?? true;
        if (visible && !wasVisible && !reduce && !disposed) {
          cancelAnimationFrame(raf);
          raf = requestAnimationFrame(render);
        }
      },
      { threshold: 0 },
    );
    observer.observe(planet);

    const onResize = () => {
      resize();
      if (reduce) render(performance.now());
    };

    Promise.all([
      loadTexture('/earth-texture.jpg', 0, 'earth'),
      loadTexture('/cloud-texture.jpg', 1, 'cloud'),
    ])
      .then(() => {
        if (disposed) return;
        resize();
        planet.classList.add('ready');
        render(start);
        window.addEventListener('resize', onResize);
      })
      .catch(() => {
        // Keep the CSS gradient planet.
      });

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener('resize', onResize);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, []);

  return (
    <div className="hx-revamp">
      <GlobePreloader />
      <section className="rv-hero cold" aria-label="Hero" style={{ '--power': 0 } as React.CSSProperties}>
        <div className="rv-space" aria-hidden="true">
          {stars.map((s, i) => (
            <i
              key={i}
              className={s.bright ? 'rv-star rv-star-bright' : 'rv-star'}
              style={
                {
                  left: s.left,
                  top: s.top,
                  width: s.size,
                  height: s.size,
                  '--o': s.opacity,
                  '--duration': s.duration,
                  animationDelay: s.delay,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
        <div className="rv-planet" ref={planetRef} aria-hidden="true">
          <div className="rv-planet-fallback" />
          <canvas ref={canvasRef} id="hx-globe-canvas" />
        </div>
        <div className="rv-vignette" aria-hidden="true" />
        <div className="rv-hero-copy">
          <h1 className="rv-h1" aria-label="Attract more customers, on autopilot.">
            <span className="rv-h1-line">
              <span className="rv-rotator" ref={rotatorRef} aria-hidden="true">
                {WORDS.map((w, i) => (
                  <span key={w} className={i === 0 ? 'active' : undefined}>{w}</span>
                ))}
              </span>{' '}
              more customers,
            </span>
            <span className="rv-h1-line">on autopilot.</span>
          </h1>
          <p className="rv-lead">Xavelight builds the complete growth system behind your business: ads, leads, website and follow-up, all working together.</p>
          <div className="rv-actions">
            <CTA />
            <Button asChild variant="outline" className="hx-button rv-btn-light">
              <a href="#problem">See How It Works <ArrowRight aria-hidden="true" /></a>
            </Button>
          </div>
        </div>
      </section>
      <section className="rv-logos">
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
      </section>
      <section className="rv-problem" id="problem">
        <div className="rv-wrap">
          <div className="rv-problem-head">
            <h2 className="rv-h2">Sound familiar?</h2>
            <p>Four common problems. One disconnected system.</p>
          </div>
          <div className="rv-list">
            {CARDS.map((c, i) => {
              const open = openRow === i;
              return (
                <article
                  key={c.num}
                  className={open ? 'rv-row is-open' : 'rv-row'}
                  onMouseEnter={() => {
                    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) setOpenRow(i);
                  }}
                  onClick={() => setOpenRow(i)}
                  onFocus={() => setOpenRow(i)}
                  tabIndex={0}
                  role="button"
                  aria-expanded={open}
                  aria-label={c.title}
                >
                  <span className="rv-row-num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                  <div className="rv-row-main">
                    <h3>{c.title}</h3>
                    <div className="rv-row-body">
                      <div className="rv-row-body-inner">
                        <p>{c.support}</p>
                      </div>
                    </div>
                  </div>
                  <div className="rv-row-visual" aria-hidden="true">
                    <img className="rv-row-icon3d" src={c.img} alt="" />
                  </div>
                  <span className="rv-row-toggle" aria-hidden="true"><Plus /></span>
                  <span className="rv-row-line" aria-hidden="true" />
                </article>
              );
            })}
          </div>
          <p className="rv-closing">The problem isn&rsquo;t effort. It&rsquo;s that none of these pieces are connected. <strong className="rv-fix">We fix that.</strong></p>
        </div>
      </section>
    </div>
  );
}
