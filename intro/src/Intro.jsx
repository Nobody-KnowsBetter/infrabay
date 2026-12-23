import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  motion, AnimatePresence, animate, useScroll, useTransform, useSpring, useMotionValue,
  useVelocity, useAnimationFrame, useInView, useReducedMotion
} from 'framer-motion';
import { ease, easeInOut, useIB, useMedia, inr, Lines, RevealTitle, Rise, Count, Magnetic, Stars, Arrow, Check, wrap } from './ui.jsx';

/* ---------- loader ---------- */
function Loader({ onDone }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const c = animate(0, 100, { duration: 1.25, ease: [0.65, 0, 0.35, 1], onUpdate: v => setN(Math.round(v)), onComplete: () => setTimeout(onDone, 120) });
    return () => c.stop();
  }, []);
  return (
    <motion.div className="loader" aria-hidden="true" exit={{ y: '-100%', transition: { duration: 0.95, ease: easeInOut } }}>
      <div className="ld-word">
        {'InfraBay'.split('').map((c, i) => (
          <span className="mask" key={i}><motion.span className="mask-in" initial={{ y: '110%' }} animate={{ y: '0%' }} transition={{ delay: 0.08 + i * 0.045, duration: 0.8, ease }}>{c}</motion.span></span>
        ))}
      </div>
      <div className="ld-foot"><span>Loading the work</span><span className="tnum">{n}%</span></div>
      <div className="ld-bar"><i style={{ transform: `scaleX(${n / 100})` }} /></div>
    </motion.div>
  );
}

/* ---------- hero ---------- */
const COLS = [['plumber', 'tiler', 'structural', 'mason'], ['interior', 'electrician', 'carpenter', 'brick'], ['painter', 'fabricator', 'civil', 'architect']];

function Hero({ play }) {
  const ref = useRef(null);
  const ib = useIB();
  const reduce = useReducedMotion();
  const best = ib.top(1)[0];
  const wide = useMedia('(min-width: 901px)');
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const ys = [
    useTransform(scrollYProgress, [0, 1], ['0%', '-22%']),
    useTransform(scrollYProgress, [0, 1], ['-14%', '4%']),
    useTransform(scrollYProgress, [0, 1], ['-4%', '-34%'])
  ];
  const copyY = useTransform(scrollYProgress, [0, 1], ['0%', '26%']);
  const copyO = useTransform(scrollYProgress, [0, 0.75], [1, 0]);
  const show = (d, y = 24) => ({ initial: reduce ? false : { opacity: 0, y }, animate: play ? { opacity: 1, y: 0 } : undefined, transition: { delay: d, duration: 1, ease } });

  return (
    <section className="hero" ref={ref} aria-labelledby="hero-t">
      <motion.div className="h-copy" style={reduce || !wide ? undefined : { y: copyY, opacity: copyO }}>
        <h1 id="hero-t" className="h-title"><Lines lines={['Built by', 'hands you', 'can rate.']} play={play} delay={0.05} /></h1>
        <motion.p className="h-lead" {...show(0.45)}>
          Hire local plumbers, electricians, masons and more by their own rating and hourly rate. Buy the materials and rent the machines for the same house, with every rupee in one budget.
        </motion.p>
        <motion.div className="h-cta" {...show(0.55)}>
          <Magnetic><a className="btn pri lg" href="#hire">Find a worker <Arrow /></a></Magnetic>
          <a className="btn lg ghost" href="#register">Register for work</a>
        </motion.div>
        {best && (
          <motion.a className="h-chip" href="#hire" {...show(0.7, 12)}>
            <span className="dot" aria-hidden="true" />
            <span>Top rated now</span>
            <b>{best.name}</b>
            <span className="mute">{best.tradeName}</span>
            <Stars r={best.rt} n={best.n} />
            <span className="tnum">{inr(best.rate)}/h</span>
            {best.sample && <span className="tag">Sample</span>}
          </motion.a>
        )}
      </motion.div>
      <div className="h-cols" aria-hidden="true" data-cursor="Scroll">
        {COLS.map((c, i) => (
          <motion.div className="h-col" key={i} style={reduce ? undefined : { y: ys[i] }}>
            <motion.div initial={reduce ? false : { y: '30%', opacity: 0 }} animate={play ? { y: '0%', opacity: 1 } : undefined} transition={{ delay: 0.15 + i * 0.12, duration: 1.4, ease }}>
              {c.map(id => <figure key={id}><img src={`img/${id}.jpg`} alt="" /></figure>)}
            </motion.div>
          </motion.div>
        ))}
      </div>
      <motion.div className="h-scroll" {...show(1)} aria-hidden="true"><span>Scroll to see the work</span><i /></motion.div>
    </section>
  );
}

/* ---------- manifesto: words light up as you scroll ---------- */
const MANI = 'Most building goes wrong in the gaps between people. A [plumber] plumber nobody vetted. A [cement] price nobody wrote down. A [tile] finish that cracks in a year. InfraBay puts a name, a rating and an hourly rate on every pair of hands, so you can see the quality before the work starts.'.split(' ');

function Word({ t, p, i, n }) {
  const o = useTransform(p, [i / n, (i + 1) / n], [0.16, 1]);
  const s = useTransform(p, [i / n, (i + 1) / n], [0.6, 1]);
  if (t[0] === '[') {
    return <motion.span className="pic" style={{ opacity: o, scale: s }} aria-hidden="true"><img src={`img/${t.slice(1, -1)}.jpg`} alt="" /></motion.span>;
  }
  return <><motion.span style={{ opacity: o }}>{t}</motion.span>{' '}</>;
}

function Manifesto() {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.6'] });
  return (
    <section className="band mani" ref={ref}>
      <p className="mani-p">
        {reduce ? MANI.filter(t => t[0] !== '[').join(' ') : MANI.map((t, i) => <Word key={i} t={t} i={i} n={MANI.length} p={scrollYProgress} />)}
      </p>
    </section>
  );
}

/* ---------- stages: pinned horizontal scroll ---------- */
const STAGES = [
  { img: 'excavator', t: 'Ground and foundations', trades: ['mason'], alt: 'Excavator digging a foundation trench', checks: ['Dug to the depth on the structural drawing', 'Footings cast on a level lean-concrete bed', 'Anti-termite treatment before backfilling'] },
  { img: 'mason', t: 'Walls and frame', trades: ['mason', 'fabricator'], alt: 'Mason laying a brick wall', checks: ['Bricks soaked before laying, every joint filled', 'Courses checked with a level and plumb line as they rise', 'Concrete kept wet and cured for days, not hours'] },
  { img: 'plumber', t: 'Water and power', trades: ['plumber', 'electrician'], alt: 'Plumber fitting pipes under a sink', checks: ['Pipes pressure-tested before walls are closed', 'Wire sized to the load, with earthing on every circuit', 'Concealed lines marked on a drawing you keep'] },
  { img: 'tiler', t: 'Floors, walls and finish', trades: ['tiler', 'painter', 'carpenter'], alt: 'Tiler setting floor tiles with spacers', checks: ['Tiles set with spacers and tapped for hollow spots', 'Putty, primer and two coats, sanded between', 'Wet-area joints sealed against seepage'] },
  { img: 'interior', t: 'Handover', trades: [], alt: 'Finished living room with timber and soft light', checks: ['You walk the snag list with the worker', 'The job is marked done only when you are satisfied', 'Your stars go on that worker’s own record'] }
];

function StageCard({ s, i, n, p, trades }) {
  const reduce = useReducedMotion();
  const ix = useTransform(p, [Math.max(0, (i - 1.2) / n), Math.min(1, (i + 1.2) / n)], ['-6%', '6%']);
  const by = Object.fromEntries(trades.map(t => [t.id, t]));
  return (
    <article className="stg">
      <figure className="stg-ph" data-cursor="View">
        <motion.img src={`img/${s.img}.jpg`} alt={s.alt} loading="lazy" style={reduce ? undefined : { x: ix }} />
        <figcaption>Stage {i + 1} of {n}</figcaption>
      </figure>
      <div className="stg-tx">
        <h3>{s.t}</h3>
        <ul className="stg-ck">{s.checks.map(c => <li key={c}><Check />{c}</li>)}</ul>
        {s.trades.length > 0 && (
          <div className="stg-tr">
            {s.trades.map(id => { const t = by[id]; return t && (
              <button type="button" className="tchip" data-trade={id} key={id}>
                <b>{t.name}s</b><span className="tnum">from {inr(t.from)}/h</span>{t.best > 0 && <span className="tnum">★ {t.best.toFixed(1)}</span>}
              </button>
            ); })}
          </div>
        )}
        {!s.trades.length && <a className="btn inv-btn" href="#how">How ratings work <Arrow /></a>}
      </div>
    </article>
  );
}

function Stages() {
  const ib = useIB();
  const trades = ib.trades();
  const reduce = useReducedMotion();
  const ref = useRef(null), track = useRef(null);
  const [dist, setDist] = useState(0);
  const d = useMotionValue(0);
  useLayoutEffect(() => {
    const m = () => { const v = Math.max(0, track.current.scrollWidth - document.documentElement.clientWidth); setDist(v); d.set(v); };
    m();
    const ro = new ResizeObserver(m);
    ro.observe(track.current);
    return () => ro.disconnect();
  }, []);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const x = useTransform([scrollYProgress, d], ([p, v]) => -p * v);
  return (
    <section className={'stages inv' + (reduce ? ' still' : '')} ref={ref} style={reduce ? undefined : { height: `calc(${dist}px + 100svh)` }} aria-labelledby="stg-t">
      <div className="stg-pin">
        <motion.div className="stg-track" ref={track} style={reduce ? undefined : { x }}>
          <div className="stg-intro">
            <RevealTitle id="stg-t" className="big" lines={['Quality you', 'can check at', 'every stage']} />
            <Rise as="p" delay={0.2}>What a careful worker does at each step of a house, and who on InfraBay does it. Keep scrolling to walk the build.</Rise>
          </div>
          {STAGES.map((s, i) => <StageCard key={s.t} s={s} i={i} n={STAGES.length} p={scrollYProgress} trades={trades} />)}
        </motion.div>
        {!reduce && <div className="stg-prog" aria-hidden="true"><motion.i style={{ scaleX: scrollYProgress }} /></div>}
      </div>
    </section>
  );
}

/* ---------- trades: velocity marquee + hover list ---------- */
function Marquee({ items, speed = 2.2 }) {
  const reduce = useReducedMotion();
  const base = useMotionValue(0);
  const { scrollY } = useScroll();
  const vel = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const boost = useTransform(vel, [-1500, 0, 1500], [-5, 0, 5], { clamp: false });
  const dir = useRef(1);
  const x = useTransform(base, v => `${wrap(-50, 0, v)}%`);
  const skew = useTransform(vel, [-2500, 0, 2500], [6, 0, -6]);
  useAnimationFrame((_, delta) => {
    if (reduce) return;
    const b = boost.get();
    if (b < 0) dir.current = -1; else if (b > 0) dir.current = 1;
    let m = dir.current * -speed * (delta / 1000);
    m += m * Math.abs(b);
    base.set(base.get() + m);
  });
  const row = items.map(t => <span key={t}>{t}<i aria-hidden="true">✶</i></span>);
  return (
    <div className="mq" aria-hidden="true">
      <motion.div className="mq-in" style={reduce ? undefined : { x, skewX: skew }}>{row}{row}</motion.div>
    </div>
  );
}

function Trades() {
  const ib = useIB();
  const list = ib.trades(), st = ib.stats();
  const fine = useMedia('(hover: hover) and (pointer: fine)');
  const reduce = useReducedMotion();
  const box = useRef(null);
  const [hov, setHov] = useState(null);
  const mx = useMotionValue(0), my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 260, damping: 26, mass: 0.5 }), sy = useSpring(my, { stiffness: 260, damping: 26, mass: 0.5 });
  const rot = useTransform(useVelocity(sx), [-1500, 1500], [-12, 12]);
  return (
    <section className="trades" aria-labelledby="tr-t">
      <Marquee items={list.map(t => t.name + 's')} />
      <div className="band tr-body">
        <div className="tr-head">
          <RevealTitle id="tr-t" className="sec-t" lines={['Every room', 'has a trade']} />
          <div className="figs">
            <div><b><Count to={st.workers} /></b><span>workers listed</span></div>
            <div><b><Count to={st.trades} /></b><span>trades</span></div>
            <div><b><Count to={st.avg} decimals={1} /></b><span>average rating</span></div>
          </div>
        </div>
        <div className="tr-list" ref={box}
          onPointerMove={fine ? e => { const r = box.current.getBoundingClientRect(); mx.set(e.clientX - r.left); my.set(e.clientY - r.top); } : undefined}
          onPointerLeave={() => setHov(null)}>
          {list.map((t, i) => (
            <Rise key={t.id} delay={i * 0.04} y={20}>
              <button type="button" className="tr-row" data-trade={t.id} onPointerEnter={() => setHov(t.id)} onFocus={() => setHov(null)}>
                <img className="tr-th" src={ib.img(t.id)} alt="" loading="lazy" />
                <span className="tr-n">{t.name}s</span>
                <span className="tr-m tr-c tnum">{t.count} listed</span>
                <span className="tr-m tr-f tnum">from {inr(t.from)}/h</span>
                <span className="tr-m tr-r tnum">{t.best ? '★ ' + t.best.toFixed(1) : 'New'}</span>
                <Arrow />
              </button>
            </Rise>
          ))}
          {fine && !reduce && (
            <motion.div className="tr-float" aria-hidden="true" style={{ x: sx, y: sy, rotate: rot }} animate={{ scale: hov ? 1 : 0.4, opacity: hov ? 1 : 0 }} transition={{ duration: 0.35, ease }}>
              {list.map(t => <img key={t.id} src={ib.img(t.id)} alt="" style={{ opacity: hov === t.id ? 1 : 0 }} />)}
            </motion.div>
          )}
        </div>
        <p className="fine">Listings marked Sample show how the site works; their ratings are examples.</p>
      </div>
    </section>
  );
}

/* ---------- top workers: draggable rail ---------- */
function Workers() {
  const ib = useIB();
  const ws = ib.top(8);
  const ALT = { plumber: ['plumber', 'pipe', 'tap'], electrician: ['electrician', 'wire'], mason: ['mason', 'brick'], painter: ['painter', 'paint'], tiler: ['tiler', 'tile'] };
  const seen = {};
  const pics = ws.map(w => { const k = seen[w.trade] = (seen[w.trade] || 0) + 1; const a = ALT[w.trade] || [w.trade]; return a[(k - 1) % a.length]; });
  const fine = useMedia('(pointer: fine)');
  const reduce = useReducedMotion();
  const outer = useRef(null), rail = useRef(null);
  const [lim, setLim] = useState(0);
  const x = useMotionValue(0);
  const dragged = useRef(false);
  useLayoutEffect(() => {
    const m = () => setLim(Math.max(0, rail.current.scrollWidth - outer.current.clientWidth));
    m();
    const ro = new ResizeObserver(m);
    ro.observe(outer.current); ro.observe(rail.current);
    return () => ro.disconnect();
  }, [ws.length]);
  const drag = fine && !reduce;
  const nudge = dx => animate(x, Math.max(-lim, Math.min(0, x.get() + dx)), { duration: 0.8, ease });
  return (
    <section className="band wk" aria-labelledby="wk-t">
      <div className="sec-head">
        <RevealTitle id="wk-t" className="sec-t" lines={['Highest rated,', 'right now']} />
        <div className="sec-side">
          <Rise as="p">A 4.8 from many jobs ranks above a 5.0 from one. Rates are per hour, set by each worker.</Rise>
          <div className="row">
            {drag && <><button type="button" className="btn round" aria-label="Previous workers" onClick={() => nudge(360)}>←</button><button type="button" className="btn round" aria-label="More workers" onClick={() => nudge(-360)}>→</button></>}
            <a className="btn" href="#hire">See all workers <Arrow /></a>
          </div>
        </div>
      </div>
      <div className={'wk-outer' + (drag ? ' drag' : '')} ref={outer} data-cursor={drag ? 'Drag' : undefined}>
        <motion.div
          className="wk-rail" ref={rail}
          drag={drag ? 'x' : false} dragConstraints={{ left: -lim, right: 0 }} dragElastic={0.06}
          style={drag ? { x } : undefined}
          onDragStart={() => { dragged.current = true; }}
          onDragEnd={() => setTimeout(() => { dragged.current = false; }, 60)}
          onClickCapture={e => { if (dragged.current) { e.stopPropagation(); e.preventDefault(); } }}
          onFocusCapture={drag ? e => { const c = e.target.closest('.wkc'); if (!c) return; const l = c.offsetLeft, w = outer.current.clientWidth; if (l + x.get() < 0 || l + c.offsetWidth + x.get() > w) animate(x, Math.max(-lim, Math.min(0, -l)), { duration: 0.6, ease }); } : undefined}
        >
          {ws.map((w, i) => (
            <motion.article className="wkc" key={w.id}
              initial={reduce ? false : { opacity: 0, y: 60 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: (i % 4) * 0.08, duration: 1, ease }}>
              <div className="wkc-ph"><img src={ib.img(pics[i])} alt={`${w.tradeName} work, illustrative`} loading="lazy" draggable="false" />{w.sample && <span className="tag">Sample</span>}</div>
              <div className="wkc-in">
                <div className="wkc-who"><span className="av" aria-hidden="true">{w.name.split(/\s+/).map(s => s[0]).join('').slice(0, 2)}</span><div><h3>{w.name}</h3><span className="mute">{w.tradeName} · {w.exp} yrs · {w.area}</span></div></div>
                <Stars r={w.rt} n={w.n} />
                <p>{w.bio}</p>
              </div>
              <div className="wkc-end"><span className="price tnum">{inr(w.rate)}<small> per hour</small></span><button type="button" className="btn sm pri" data-hire={w.id}>Hire</button></div>
            </motion.article>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

/* ---------- how it works: stacking cards ---------- */
const STEPS = [
  { t: 'Match', d: 'Set the trade, the lowest rating you will accept and the most you will pay an hour. Best match does the sorting.' },
  { t: 'Request', d: 'Pick the person, the date and the hours. You see the estimate before anything is sent.' },
  { t: 'Work', d: 'They accept and do the job. Nothing is marked done until you say it is.' },
  { t: 'Rate', d: 'Your stars go on that worker’s own record, where the next customer reads them.' }
];

function Mock({ i }) {
  if (i === 0) return (
    <div className="mock">
      <div className="mk-f"><span>Trade</span><b>Plumber</b></div>
      <div className="mk-f"><span>Minimum rating</span><b>4.5 and up</b></div>
      <div className="mk-f"><span>Up to</span><b className="tnum">₹300 an hour</b></div>
      <div className="mk-r"><b className="tnum">2 workers match</b><span className="mk-pill">Best match</span></div>
    </div>
  );
  if (i === 1) return (
    <div className="mock">
      <div className="mk-f"><span>Hire</span><b>Joseph D., plumber</b></div>
      <div className="mk-2"><div className="mk-f"><span>Date</span><b className="tnum">Tue, 12 Jan</b></div><div className="mk-f"><span>Hours</span><b className="tnum">4</b></div></div>
      <div className="mk-r"><span>Estimate</span><b className="tnum">₹1,040</b></div>
    </div>
  );
  if (i === 2) return (
    <div className="mock">
      {['Request sent', 'Accepted by the worker', 'Marked done by you'].map((s, k) => <div className={'mk-s' + (k < 2 ? ' on' : '')} key={s}><i>{k < 2 ? <Check /> : null}</i>{s}</div>)}
    </div>
  );
  return (
    <div className="mock">
      <div className="mk-stars" aria-label="Five stars">★★★★★</div>
      <div className="mk-r"><span>Joseph D. now</span><b className="tnum">4.9 from 92 ratings</b></div>
    </div>
  );
}

function StepCard({ s, i, n, p }) {
  const reduce = useReducedMotion();
  const scale = useTransform(p, [i / n, 1], [1, 1 - (n - 1 - i) * 0.045]);
  const ref = useRef(null);
  const { scrollYProgress: own } = useScroll({ target: ref, offset: ['start end', 'start start'] });
  const imgS = useTransform(own, [0, 1], [1.25, 1]);
  return (
    <div className="sc-hold" ref={ref}>
      <motion.article className={'sc sc' + i} style={reduce ? undefined : { scale, top: `calc(${i * 22}px - 3vh)` }}>
        <div className="sc-tx">
          <span className="sc-k">Step {i + 1}</span>
          <h3>{s.t}</h3>
          <p>{s.d}</p>
        </div>
        <motion.div className="sc-ui" style={reduce ? undefined : { scale: imgS }}><Mock i={i} /></motion.div>
      </motion.article>
    </div>
  );
}

function Steps() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  return (
    <section className="steps" ref={ref} aria-labelledby="steps-t">
      <div className="band steps-head">
        <RevealTitle id="steps-t" className="sec-t" lines={['From match', 'to rating']} />
        <Rise as="p" delay={0.15}>Four steps, and the rating at the end belongs to one person, built job by job.</Rise>
      </div>
      {STEPS.map((s, i) => <StepCard key={s.t} s={s} i={i} n={STEPS.length} p={scrollYProgress} />)}
    </section>
  );
}

/* ---------- experts: the people around the build ---------- */
const EX = ['surveyor', 'soil', 'vastu', 'approval', 'bhoomi', 'borewell', 'griha'];

function Price({ d }) {
  return <span className="price tnum">{d.rate ? <>{inr(d.rate)}<small> per {d.unit}</small></> : <small>Quoted after a visit</small>}</span>;
}
function AddBtn({ d, ib }) {
  return ib.has(d.k)
    ? <a className="btn sm" href="#project"><Check /> In project</a>
    : <button type="button" className="btn sm pri" data-add={d.k}>{d.rate ? 'Add' : 'Get quotes'}</button>;
}

function ExRow({ d, i, cur, on, onAct, gap, ib }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const mid = useInView(ref, { margin: '-50% 0px -50% 0px' });
  useEffect(() => { if (mid) onAct(i); }, [mid]);
  return (
    <>
      {gap && <div className="ex-gap"><span>Then the build: foundations, walls, services and finishes</span></div>}
      <motion.div ref={ref} className={'ex-row' + (cur ? ' cur' : '') + (on ? ' on' : '')}
        initial={reduce ? false : { opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.9, ease }}>
        <span className="ex-dot" aria-hidden="true"><i /></span>
        <img className="ex-th" src={d.img} alt="" loading="lazy" />
        <div className="ex-tx">
          <span className="ex-g">{d.group}</span>
          <h3>{d.name}</h3>
          <p>{d.desc}</p>
          <span className="ex-st">★ {d.rt.toFixed(1)} <small>sample rating</small></span>
        </div>
        <div className="ex-end"><Price d={d} /><AddBtn d={d} ib={ib} /></div>
      </motion.div>
    </>
  );
}

function Experts() {
  const ib = useIB();
  const reduce = useReducedMotion();
  const wide = useMedia('(min-width: 901px)');
  const all = ib.items('hire');
  const L = EX.map(id => all.find(d => d.id === id)).filter(Boolean);
  const [act, setAct] = useState(0);
  const list = useRef(null);
  const { scrollYProgress } = useScroll({ target: list, offset: ['start 50%', 'end 50%'] });
  const line = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.4 });
  const a = L[act] || L[0];
  return (
    <section className="band ex" aria-labelledby="ex-t">
      <div className="sec-head">
        <RevealTitle id="ex-t" className="sec-t" lines={['Before the', 'first brick']} />
        <div className="sec-side">
          <Rise as="p">Survey the plot, test the soil, have a vastu consultant check the layout, file the plans and book a pandit for the bhoomi pujan. When the house is ready, book one for the griha pravesh.</Rise>
          <div className="row"><a className="btn" href="#experts">All {all.length} experts <Arrow /></a></div>
        </div>
      </div>
      <div className="ex-grid">
        <div className="ex-list" ref={list}>
          <div className="ex-rail" aria-hidden="true"><motion.i style={reduce ? { scaleY: 1 } : { scaleY: line }} /></div>
          {L.map((d, i) => <ExRow key={d.id} d={d} i={i} cur={i === act} on={i <= act} onAct={setAct} gap={d.id === 'griha'} ib={ib} />)}
        </div>
        {wide && (
          <div className="ex-media" aria-hidden="true">
            <div className="ex-frame">
              <div className="ex-pic"><AnimatePresence initial={false}>
                <motion.img key={a.id} src={a.img} alt=""
                  initial={reduce ? false : { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.12 }}
                  animate={{ clipPath: 'inset(0% 0% 0% 0%)', scale: 1 }} exit={{ opacity: 0, transition: { duration: 0.5, delay: 0.3 } }}
                  transition={{ duration: 0.9, ease: easeInOut }} />
              </AnimatePresence></div>
              <div className="ex-cap">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div key={a.id} initial={reduce ? false : { y: 18, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -18, opacity: 0 }} transition={{ duration: 0.35, ease }}>
                    <span>{a.group}</span><b>{a.name}</b>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

/* ---------- catalogue: materials, machines, transport ---------- */
const CAT = [
  ['shop', 'Materials', ['cement', 'aac', 'tmt', 'granite', 'plywood', 'upvc', 'wc', 'tank']],
  ['rent', 'Machines', ['backhoe', 'halfmixer', 'vibrator', 'compactor', 'genset', 'crane', 'scaffold', 'excavator']],
  ['transport', 'Transport', ['minitruck', 'pickup', 'tractor', 'flatbed', 'tanker', 'debris']]
];

function Catalogue() {
  const ib = useIB();
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const seen = useInView(ref, { once: true, amount: 0.1 });
  const [tab, setTab] = useState(0);
  const [p, label, ids] = CAT[tab];
  const all = ib.items(p);
  const L = ids.map(id => all.find(d => d.id === id)).filter(Boolean);
  const keys = e => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    const n = (tab + d + CAT.length) % CAT.length;
    setTab(n); document.getElementById('ct-' + CAT[n][0])?.focus();
  };
  return (
    <section className="band cat" aria-labelledby="ct-t">
      <div className="sec-head">
        <RevealTitle id="ct-t" className="sec-t" lines={['Bricks to', 'water tankers']} />
        <div className="sec-side"><Rise as="p">Materials priced per unit, machines by the hour or day, and trucks by the trip. Add any of it to your project from here.</Rise></div>
      </div>
      <div className="cat-tabs" role="tablist" aria-label="Catalogue" onKeyDown={keys}>
        {CAT.map(([q, n], i) => (
          <button key={q} id={'ct-' + q} type="button" role="tab" aria-selected={i === tab} aria-controls="cat-p" tabIndex={i === tab ? 0 : -1} className="cat-tab" onClick={() => setTab(i)}>
            {i === tab && <motion.span layoutId="cat-pill" className="cat-pill" transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 36 }} />}
            <span>{n}</span><small className="tnum">{ib.items(q).length}</small>
          </button>
        ))}
      </div>
      <div className="cat-grid" id="cat-p" role="tabpanel" aria-labelledby={'ct-' + p} ref={ref}>
        <AnimatePresence mode="popLayout" initial={false}>
          {L.map((d, i) => (
            <motion.article layout={!reduce} key={p + d.id} className="cat-c"
              initial={reduce ? false : { opacity: 0, y: 46 }}
              animate={seen || reduce ? { opacity: 1, y: 0, transition: { delay: i * 0.05, duration: 0.75, ease } } : { opacity: 0, y: 46 }}
              exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.22 } }}>
              <div className="cat-ph"><img src={d.img} alt="" loading="lazy" /><span className="cat-rt tnum">★ {d.rt.toFixed(1)}</span></div>
              <div className="cat-in"><span>{d.group}</span><h3>{d.name}</h3></div>
              <div className="cat-end"><Price d={d} /><AddBtn d={d} ib={ib} /></div>
            </motion.article>
          ))}
        </AnimatePresence>
      </div>
      <div className="cat-more"><a className="btn" href={'#' + p}>See all {all.length} {label.toLowerCase()} <Arrow /></a><span className="fine">Prices and ratings are samples.</span></div>
    </section>
  );
}

/* ---------- hire, experts, shop, rent, transport, project ---------- */
function Tile({ href, img, alt, title, text, cls, delay = 0 }) {
  const reduce = useReducedMotion();
  const t = { delay, duration: 1.2, ease: easeInOut };
  return (
    <motion.a href={href} className={'tile ' + cls} data-cursor="Open" initial={reduce ? false : 'h'} whileInView="s" viewport={{ once: true, amount: 0.2 }}>
      <motion.span className="tile-bg" variants={{ h: { clipPath: 'inset(100% 0% 0% 0%)' }, s: { clipPath: 'inset(0% 0% 0% 0%)', transition: t } }}>
        <motion.img src={`img/${img}.jpg`} alt={alt} loading="lazy" variants={{ h: { scale: 1.3 }, s: { scale: 1, transition: { delay, duration: 1.6, ease } } }} />
      </motion.span>
      <motion.div className="tile-tx" variants={{ h: { opacity: 0, y: 30 }, s: { opacity: 1, y: 0, transition: { delay: delay + 0.45, duration: 0.9, ease } } }}>
        <h3>{title}</h3><p>{text}</p>
      </motion.div>
      <span className="tile-go"><Arrow /></span>
    </motion.a>
  );
}

function Bento() {
  const ib = useIB();
  const st = ib.stats(), pr = ib.project();
  const ref = useRef(null);
  const seen = useInView(ref, { once: true, amount: 0.4 });
  const max = Math.max(pr.budget, pr.total, 1), left = pr.budget - pr.total;
  const parts = [['hire', 'Hire', 'var(--hi)'], ['shop', 'Shop', 'var(--on-inv)'], ['rent', 'Rent', 'var(--inv-mute)'], ['transport', 'Transport', '#e3a13b']];
  return (
    <section className="band bento-s" aria-labelledby="bn-t">
      <div className="sec-head">
        <RevealTitle id="bn-t" className="sec-t" lines={['One house,', 'one budget']} />
        <div className="sec-side"><Rise as="p">Workers, experts, materials, machines and trips add up in the same place, so you see the whole cost before you commit to any of it.</Rise></div>
      </div>
      <div className="bento">
        <Tile cls="t-hire" href="#hire" img="electrician" alt="Electrician working on a switchboard" title="Hire" text={`${st.workers} workers across ${st.trades} trades, from helpers and bar benders to AC technicians, each with their own rating.`} />
        <Tile cls="t-exp" href="#experts" img="architect" alt="Architect drawing an elevation" title="Experts" text={`${st.experts} services: design, surveys, approvals, vastu and pujas.`} delay={0.08} />
        <Tile cls="t-shop" href="#shop" img="brick" alt="Stacked red clay bricks" title="Shop" text={`${st.materials} materials, from cement to sanitaryware.`} delay={0.16} />
        <Tile cls="t-rent" href="#rent" img="excavator" alt="Excavator on a building site" title="Rent" text={`${st.machines} machines by the hour, day or month.`} delay={0.08} />
        <Tile cls="t-tr" href="#transport" img="tipper" alt="Tipper truck carrying soil" title="Transport" text={`${st.vehicles} ways to get it to site, and the rubble away.`} delay={0.16} />
        <a className="tile t-proj inv" href="#project" ref={ref}>
          <div className="pj-top"><span>{pr.sample ? 'Sample project' : 'Your project'}</span><b className="tnum">{inr(pr.total)}</b></div>
          <div className="pj-bar">{parts.map(([k, , c], j) => <motion.i key={k} style={{ background: c }} initial={{ width: 0 }} animate={{ width: seen ? (pr.parts[k] / max * 100) + '%' : 0 }} transition={{ delay: 0.2 + j * 0.15, duration: 1.2, ease }} />)}</div>
          <div className="pj-rows">
            {parts.map(([k, n, c]) => <div key={k}><span><i style={{ background: c }} />{n}</span><b className="tnum">{inr(pr.parts[k])}</b></div>)}
            <div className="pj-left"><span>{left < 0 ? 'Over budget by' : 'Left of ' + inr(pr.budget)}</span><b className="tnum">{inr(Math.abs(left))}</b></div>
          </div>
          <span className="pj-go">Open my project <Arrow /></span>
        </a>
      </div>
    </section>
  );
}

/* ---------- matcher: a sentence you fill in ---------- */
const low = s => s.replace(/\b(?!AC\b)\w/g, c => c.toLowerCase());
function Matcher() {
  const ib = useIB();
  const list = ib.trades();
  const [trade, setTrade] = useState('plumber');
  const label = low(list.find(t => t.id === trade)?.name || '');
  const meas = useRef(null);
  const [w, setW] = useState(null);
  useLayoutEffect(() => {
    const m = () => meas.current && setW(meas.current.offsetWidth);
    m(); document.fonts?.ready.then(m);
    addEventListener('resize', m);
    return () => removeEventListener('resize', m);
  }, [label]);
  const [rating, setRating] = useState('4.5');
  const [max, setMax] = useState('');
  return (
    <section className="band match" aria-labelledby="mf-t">
      <h2 id="mf-t" className="vh">Find a worker</h2>
      <form className="mf" onSubmit={e => { e.preventDefault(); ib.match({ trade, rating, max: max.replace(/\D/g, '') }); }}>
        <Rise as="p" className="mf-s">
          I need {/^[aeiou]/i.test(label) ? 'an' : 'a'}{' '}
          <span className="sel"><span className="sel-m" ref={meas} aria-hidden="true">{label}</span><select id="mf-trade" aria-label="Trade" value={trade} style={w ? { width: `calc(${w}px + 1.05em)` } : undefined} onChange={e => setTrade(e.target.value)}>{list.map(t => <option key={t.id} value={t.id}>{low(t.name)}</option>)}</select></span>{' '}
          rated{' '}
          <span className="sel"><select id="mf-rate" aria-label="Minimum rating" value={rating} onChange={e => setRating(e.target.value)}><option value="0">anything</option><option value="4">4.0 or more</option><option value="4.5">4.5 or more</option></select></span>{' '}
          for up to ₹<input id="mf-max" aria-label="Most per hour, in rupees" inputMode="numeric" placeholder="any" value={max} onChange={e => setMax(e.target.value.replace(/[^\d]/g, '').slice(0, 5))} size={4} /> an hour.
        </Rise>
        <Rise delay={0.15}><Magnetic><button className="btn xl ink">Show matches <Arrow /></button></Magnetic></Rise>
      </form>
    </section>
  );
}

/* ---------- workers' call ---------- */
function Join() {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['-10%', '10%']);
  const clip = useTransform(scrollYProgress, [0.05, 0.45], ['inset(14% 10% 14% 10% round 28px)', 'inset(0% 0% 0% 0% round 28px)']);
  return (
    <section className="band join" ref={ref} aria-labelledby="jn-t">
      <motion.div className="join-ph" style={reduce ? undefined : { clipPath: clip }}>
        <motion.img src="img/carpenter.jpg" alt="Carpenter cutting timber with a circular saw" loading="lazy" style={reduce ? undefined : { y, scale: 1.22 }} />
      </motion.div>
      <div className="join-tx">
        <RevealTitle id="jn-t" className="sec-t" lines={['You know', 'the work.', 'Put your', 'name on it.']} />
        <Rise as="p" delay={0.1}>Helpers and masons, bar benders and plumbers, AC technicians, solar installers and gardeners: every trade can register, set its own hourly rate and build a rating job by job.</Rise>
        <Rise delay={0.2}><Magnetic><a className="btn pri lg" href="#register">Register for work <Arrow /></a></Magnetic></Rise>
      </div>
    </section>
  );
}

/* ---------- page ---------- */
export default function Intro({ lenis }) {
  const reduce = useReducedMotion();
  const first = !reduce && !sessionStorage.getItem('ib-seen') && /^#?(home)?$/.test(location.hash);
  const [loading, setLoading] = useState(first);
  useEffect(() => { document.documentElement.classList.remove('pre'); }, []);
  useEffect(() => {
    if (loading) { lenis?.stop(); document.documentElement.classList.add('is-loading'); }
    else { lenis?.start(); document.documentElement.classList.remove('is-loading'); try { sessionStorage.setItem('ib-seen', '1'); } catch (e) { } }
  }, [loading]);
  return (
    <>
      <AnimatePresence>{loading && <Loader key="ld" onDone={() => setLoading(false)} />}</AnimatePresence>
      <Hero play={!loading} />
      <Manifesto />
      <Stages />
      <Trades />
      <Workers />
      <Steps />
      <Experts />
      <Catalogue />
      <Bento />
      <Matcher />
      <Join />
    </>
  );
}
