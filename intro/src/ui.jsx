import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useMotionValue, useSpring, animate, useReducedMotion } from 'framer-motion';

export const ease = [0.22, 1, 0.36, 1];
export const easeInOut = [0.76, 0, 0.24, 1];

/* Live marketplace data from app.js; re-renders when workers, ratings or the project change. */
export function useIB() {
  const [, tick] = useState(0);
  useEffect(() => window.IB.on(() => tick(t => t + 1)), []);
  return window.IB;
}

export function useMedia(q) {
  const [m, setM] = useState(() => matchMedia(q).matches);
  useEffect(() => {
    const mq = matchMedia(q), f = () => setM(mq.matches);
    mq.addEventListener('change', f);
    return () => mq.removeEventListener('change', f);
  }, [q]);
  return m;
}

export const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');

/* Masked line reveal: each line rises out of its own clip. */
export function Lines({ lines, play = true, delay = 0, step = 0.09, as: Tag = 'span' }) {
  const reduce = useReducedMotion();
  return lines.map((l, i) => (
    <Tag className="mask" key={i}>
      <motion.span
        className="mask-in"
        initial={reduce ? false : { y: '108%' }}
        animate={play ? { y: '0%' } : undefined}
        transition={{ delay: delay + i * step, duration: 1.1, ease }}
      >{l}</motion.span>
    </Tag>
  ));
}

/* Same reveal, started when the heading scrolls into view. */
export function RevealTitle({ lines, className = '', as: Tag = 'h2', id }) {
  const ref = useRef(null);
  const seen = useInView(ref, { once: true, amount: 0.5 });
  return <Tag className={className} id={id} ref={ref} aria-label={lines.join(' ')}><Lines lines={lines} play={seen} /></Tag>;
}

/* Fade-and-rise block for paragraphs and buttons. */
export function Rise({ children, delay = 0, y = 32, className, as = 'div', ...rest }) {
  const reduce = useReducedMotion();
  const M = motion[as];
  return (
    <M
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ delay, duration: 0.9, ease }}
      {...rest}
    >{children}</M>
  );
}

/* Counts up once when visible. */
export function Count({ to, decimals = 0, prefix = '' }) {
  const ref = useRef(null);
  const seen = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();
  const [v, setV] = useState(reduce ? to : 0);
  useEffect(() => {
    if (!seen || reduce) { if (reduce) setV(to); return; }
    const c = animate(0, to, { duration: 1.6, ease, onUpdate: setV });
    return () => c.stop();
  }, [seen, to, reduce]);
  return <span ref={ref} className="tnum">{prefix}{decimals ? v.toFixed(decimals) : Math.round(v).toLocaleString('en-IN')}</span>;
}

/* Buttons that lean toward the pointer. */
export function Magnetic({ children, strength = 0.3 }) {
  const ref = useRef(null);
  const fine = useMedia('(pointer: fine)');
  const reduce = useReducedMotion();
  const x = useMotionValue(0), y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 16, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 220, damping: 16, mass: 0.4 });
  const on = fine && !reduce;
  return (
    <motion.span
      ref={ref}
      className="mag"
      style={on ? { x: sx, y: sy } : undefined}
      onPointerMove={on ? e => {
        const r = ref.current.getBoundingClientRect();
        x.set((e.clientX - r.left - r.width / 2) * strength);
        y.set((e.clientY - r.top - r.height / 2) * strength);
      } : undefined}
      onPointerLeave={on ? () => { x.set(0); y.set(0); } : undefined}
    >{children}</motion.span>
  );
}

export function Stars({ r, n, light }) {
  if (!n) return <span className="st">New</span>;
  return (
    <span className="st" aria-label={`${r.toFixed(1)} out of 5 from ${n} ratings`}>
      <i style={{ '--p': r * 20 + '%' }} aria-hidden="true">★★★★★</i>
      <b className="tnum">{r.toFixed(1)}</b>
      <small className={light ? 'lt' : ''}>({n})</small>
    </span>
  );
}

export const Arrow = () => (
  <svg className="arr" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

export const Check = () => (
  <svg className="chk" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

export function wrap(min, max, v) {
  const r = max - min;
  return ((((v - min) % r) + r) % r) + min;
}
