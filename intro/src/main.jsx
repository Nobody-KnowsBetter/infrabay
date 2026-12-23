import { createRoot } from 'react-dom/client';
import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, animate, stagger, inView } from 'framer-motion';
import Lenis from 'lenis';
import Intro from './Intro.jsx';
import { ease } from './ui.jsx';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = s => document.querySelector(s);

/* Smooth scroll. Dialogs and anything marked data-lenis-prevent keep native scrolling. */
let lenis = null;
if (!reduce) {
  lenis = new Lenis({ lerp: 0.11, prevent: n => !!(n.closest && n.closest('dialog,[data-lenis-prevent]')) });
  const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
  // pause page scrolling while a dialog is open
  const mo = new MutationObserver(() => (document.querySelector('dialog[open]') ? lenis.stop() : !document.documentElement.classList.contains('is-loading') && lenis.start()));
  document.querySelectorAll('dialog').forEach(d => mo.observe(d, { attributes: true, attributeFilter: ['open'] }));
}

/* Header: solid once you leave the top, tucks away while scrolling down. */
{
  const bar = $('#bar'); let last = 0;
  const on = () => {
    const y = window.scrollY, open = $('#nav').classList.contains('open');
    bar.classList.toggle('solid', y > 24);
    bar.classList.toggle('tuck', !open && y > 160 && y > last + 2);
    if (y < last - 2 || y < 160) bar.classList.remove('tuck');
    last = y;
  };
  addEventListener('scroll', on, { passive: true }); on();
}

/* Inner pages enter with a staggered rise. */
function enter() {
  lenis?.scrollTo(0, { immediate: true, force: true });
  const v = document.querySelector('[data-view]:not([hidden])');
  document.documentElement.dataset.page = v ? v.dataset.view : 'home';
  if (!v || v.dataset.view === 'home' || reduce) return;
  const head = v.querySelectorAll('.phead > *');
  const body = v.querySelectorAll('.filters, .chips, .grid > *, .two > *, details, .shead');
  if (head.length) animate(head, { opacity: [0, 1], y: [40, 0] }, { duration: 0.9, delay: stagger(0.08), ease });
  if (body.length) animate(body, { opacity: [0, 1], y: [28, 0] }, { duration: 0.8, delay: stagger(0.035, { startDelay: 0.18 }), ease });
}
addEventListener('hashchange', enter);
enter();

/* Footer wordmark rises letter by letter. */
if (!reduce) {
  const letters = document.querySelectorAll('#fmark span');
  letters.forEach(l => { l.style.transform = 'translateY(105%)'; });
  inView('#fmark', () => { animate(letters, { y: ['105%', '0%'] }, { duration: 1.1, delay: stagger(0.05), ease }); }, { amount: 0.4 });
}

/* A soft cursor ring that labels drag and view areas (mouse only). */
function Cursor() {
  const x = useMotionValue(-100), y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 600, damping: 42, mass: 0.35 }), sy = useSpring(y, { stiffness: 600, damping: 42, mass: 0.35 });
  const [st, setSt] = useState({ on: false, label: '', hot: false });
  const ref = useRef(st); ref.current = st;
  useEffect(() => {
    const mv = e => {
      if (e.pointerType !== 'mouse') return;
      x.set(e.clientX); y.set(e.clientY);
      const t = e.target instanceof Element ? e.target : null;
      const lab = t?.closest('[data-cursor]')?.dataset.cursor || '';
      const hot = !!t?.closest('a,button,select,input,textarea,label,summary');
      const c = ref.current;
      if (!c.on || c.label !== lab || c.hot !== hot) setSt({ on: true, label: hot ? '' : lab, hot });
    };
    const out = () => setSt(s => ({ ...s, on: false }));
    addEventListener('pointermove', mv, { passive: true });
    document.documentElement.addEventListener('pointerleave', out);
    return () => { removeEventListener('pointermove', mv); document.documentElement.removeEventListener('pointerleave', out); };
  }, []);
  const size = st.label ? 84 : st.hot ? 44 : 12;
  return (
    <motion.div className="cur" style={{ x: sx, y: sy }} aria-hidden="true">
      <motion.i className={st.label ? 'lab' : st.hot ? 'hot' : ''} animate={{ width: size, height: size, opacity: st.on ? 1 : 0 }} transition={{ type: 'spring', stiffness: 380, damping: 28 }}>
        {st.label && <motion.span initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }}>{st.label}</motion.span>}
      </motion.i>
    </motion.div>
  );
}

createRoot($('#intro')).render(<Intro lenis={lenis} />);
if (!reduce && matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const el = document.createElement('div'); document.body.appendChild(el);
  createRoot(el).render(<Cursor />);
}
document.documentElement.classList.add('js-ready');
