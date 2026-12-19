/*
 * Volt scroll effects, built on Motion (scroll-linked animations) and Lenis (smooth scrolling).
 *
 * Attributes you can put on any element in a section:
 *   data-split              Heading words slide up from a mask when it enters the screen.
 *   data-scrub              Paragraph words light up one by one as you scroll.
 *   data-parallax="0.12"    Moves the element while its parent scrolls past (fraction of its height).
 *   data-clip               Image box opens from a smaller frame when it enters.
 *   data-sheet              Card grows from 92% to full size as it scrolls in.
 *   data-stack              Container of [data-stack-card]: cards pin and shrink as the next arrives.
 *   data-hscroll            Pinned section whose [data-hscroll-track] scrolls sideways (desktop).
 *   data-expand             Pinned section whose [data-expand-media] grows to full screen.
 *   data-hero-exit          Fades and shrinks while the hero scrolls away.
 *   data-marquee            Ticker that speeds up and turns with scroll direction.
 *   data-magnetic           Button follows the pointer a little.
 */
import { animate, scroll, inView, stagger } from 'motion';
import Lenis from 'lenis';

const root = document.documentElement;
const isRTL = () => root.dir === 'rtl';
const motionOff = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches || root.classList.contains('no-motion');
const isDesktop = () => window.matchMedia('(min-width: 1024px)').matches;
const EASE = [0.22, 1, 0.36, 1];

/* Keep track of scroll animations per section so the theme editor can clean them up */
const cleanups = new WeakMap();
function track(scope, stop) {
  const list = cleanups.get(scope) || [];
  list.push(stop);
  cleanups.set(scope, list);
}
export function destroyFx(scope) {
  (cleanups.get(scope) || []).forEach((stop) => stop && stop());
  cleanups.delete(scope);
}

/* ---------- Smooth scrolling ---------- */
let lenis = null;
export function initSmoothScroll() {
  if (motionOff() || (window.Shopify && window.Shopify.designMode)) return null;
  lenis = new Lenis({ duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 4), smoothWheel: true });
  const raf = (time) => {
    lenis.raf(time);
    requestAnimationFrame(raf);
  };
  requestAnimationFrame(raf);
  window.voltLenis = lenis;
  document.querySelectorAll('[data-drawer-panel], [data-predictive-results]').forEach((el) => el.setAttribute('data-lenis-prevent', ''));
  return lenis;
}

/* ---------- Split words ---------- */
function splitWords(el, wrapClass, innerClass) {
  if (el.dataset.splitDone) return Array.from(el.querySelectorAll(`.${innerClass}`));
  const words = [];
  const walk = (node) => {
    Array.from(node.childNodes).forEach((child) => {
      if (child.nodeType === 3) {
        const parts = child.textContent.split(/(\s+)/);
        const frag = document.createDocumentFragment();
        parts.forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) return frag.appendChild(document.createTextNode(part));
          const outer = document.createElement('span');
          outer.className = wrapClass;
          const inner = document.createElement('span');
          inner.className = innerClass;
          inner.textContent = part;
          outer.appendChild(inner);
          frag.appendChild(outer);
          words.push(inner);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === 1 && child.tagName !== 'BR') {
        walk(child);
      }
    });
  };
  walk(el);
  el.dataset.splitDone = 'true';
  return words;
}

function initSplit(scope) {
  scope.querySelectorAll('[data-split]').forEach((el) => {
    const words = splitWords(el, 'v-word', 'v-word-inner');
    el.classList.add('is-split');
    if (motionOff()) return;
    const stop = inView(
      el,
      () => {
        animate(words, { y: ['110%', '0%'], rotate: [isRTL() ? -4 : 4, 0] }, { duration: 0.9, ease: EASE, delay: stagger(0.045) });
      },
      { amount: 0.4 }
    );
    track(scope, stop);
  });
}

function initScrub(scope) {
  scope.querySelectorAll('[data-scrub]').forEach((el) => {
    const words = splitWords(el, 'v-scrub-word', 'v-scrub-inner');
    if (motionOff()) return;
    const n = words.length;
    const stop = scroll(
      (p) => {
        const lit = p * (n + 4);
        words.forEach((w, i) => {
          w.style.opacity = Math.min(1, Math.max(0.16, lit - i));
        });
      },
      { target: el, offset: ['start 0.9', 'end 0.45'] }
    );
    track(scope, stop);
  });
}

/* ---------- Parallax ---------- */
function initParallax(scope) {
  if (motionOff()) return;
  scope.querySelectorAll('[data-parallax]').forEach((el) => {
    const v = parseFloat(el.dataset.parallax) || 0.1;
    const host = el.closest('[data-parallax-scope]') || el.parentElement;
    const exit = host.dataset.parallaxScope === 'exit';
    const unit = el.dataset.parallaxUnit || '%';
    const amount = unit === 'px' ? v : v * 100;
    const frames = exit ? [`0${unit}`, `${amount}${unit}`] : [`${-amount}${unit}`, `${amount}${unit}`];
    const stop = scroll(animate(el, { y: frames }, { ease: 'linear' }), {
      target: host,
      offset: exit ? ['start start', 'end start'] : ['start end', 'end start'],
    });
    track(scope, stop);
  });
}

/* ---------- Clip reveal and sheet scale ---------- */
function initClip(scope) {
  scope.querySelectorAll('[data-clip]').forEach((el) => {
    if (motionOff()) return el.classList.add('is-clipped');
    const stop = inView(
      el,
      () => {
        animate(el, { clipPath: ['inset(14% 12% 14% 12% round 32px)', 'inset(0% 0% 0% 0% round 0px)'] }, { duration: 1.3, ease: EASE }).then(
          () => el.classList.add('is-clipped')
        );
      },
      { amount: 0.2 }
    );
    track(scope, stop);
  });
}

function initSheet(scope) {
  if (motionOff()) return;
  scope.querySelectorAll('[data-sheet]').forEach((el) => {
    const stop = scroll(animate(el, { scale: [0.9, 1], opacity: [0.4, 1] }, { ease: 'linear' }), {
      target: el,
      offset: ['start end', 'start 0.45'],
    });
    track(scope, stop);
  });
}

/* ---------- Hero exit ---------- */
function initHeroExit(scope) {
  if (motionOff()) return;
  scope.querySelectorAll('[data-hero-exit]').forEach((el) => {
    const host = el.closest('section') || el.parentElement;
    const stop = scroll(animate(el, { scale: [1, 0.86], opacity: [1, 0], y: ['0%', '18%'] }, { ease: 'linear' }), {
      target: host,
      offset: ['start start', 'end start'],
    });
    track(scope, stop);
  });
}

/* ---------- Sticky stacking cards ---------- */
function initStack(scope) {
  scope.querySelectorAll('[data-stack]').forEach((stack) => {
    const cards = Array.from(stack.querySelectorAll('[data-stack-card]'));
    const n = cards.length;
    cards.forEach((card, i) => {
      card.style.setProperty('--stack-i', i);
      if (motionOff() || i === n - 1) return;
      const start = i / n;
      const target = 1 - (n - 1 - i) * 0.045;
      const stop = scroll(
        animate(card, { scale: [1, 1, target], filter: ['brightness(1)', 'brightness(1)', 'brightness(0.45)'] }, { times: [0, start + 0.5 / n, 1], ease: 'linear' }),
        { target: stack, offset: ['start start', 'end end'] }
      );
      track(scope, stop);
    });
  });
}

/* ---------- Horizontal pinned scroll ---------- */
function initHScroll(scope) {
  scope.querySelectorAll('[data-hscroll]').forEach((section) => {
    const trackEl = section.querySelector('[data-hscroll-track]');
    const bar = section.querySelector('[data-hscroll-progress]');
    if (!trackEl) return;
    let distance = 0;
    let stop = null;
    const setup = () => {
      stop && stop();
      stop = null;
      section.style.height = '';
      trackEl.style.transform = '';
      if (motionOff() || !isDesktop()) {
        section.removeAttribute('data-hscroll-on');
        return;
      }
      section.setAttribute('data-hscroll-on', '');
      distance = Math.max(0, trackEl.scrollWidth - window.innerWidth);
      section.style.height = `${window.innerHeight + distance}px`;
      const dir = isRTL() ? 1 : -1;
      stop = scroll(
        (p) => {
          trackEl.style.transform = `translate3d(${dir * p * distance}px,0,0)`;
          if (bar) bar.style.transform = `scaleX(${p})`;
        },
        { target: section, offset: ['start start', 'end end'] }
      );
    };
    setup();
    let t;
    const onResize = () => {
      clearTimeout(t);
      t = setTimeout(setup, 150);
    };
    window.addEventListener('resize', onResize);
    track(scope, () => {
      stop && stop();
      window.removeEventListener('resize', onResize);
    });
  });
}

/* ---------- Expanding media ---------- */
function initExpand(scope) {
  if (motionOff()) return;
  scope.querySelectorAll('[data-expand]').forEach((section) => {
    const media = section.querySelector('[data-expand-media]');
    const copy = section.querySelector('[data-expand-copy]');
    if (!media) return;
    const inset = isDesktop() ? 'inset(16% 22% 16% 22% round 40px)' : 'inset(22% 6% 22% 6% round 28px)';
    const stops = [
      scroll(animate(media, { clipPath: [inset, 'inset(0% 0% 0% 0% round 0px)'] }, { ease: 'linear' }), {
        target: section,
        offset: ['start start', 'end end'],
      }),
    ];
    const img = media.querySelector('img, video, svg');
    if (img) stops.push(scroll(animate(img, { scale: [1.25, 1] }, { ease: 'linear' }), { target: section, offset: ['start start', 'end end'] }));
    if (copy) stops.push(scroll(animate(copy, { opacity: [0, 0, 1], y: [60, 60, 0] }, { times: [0, 0.45, 0.85], ease: 'linear' }), { target: section, offset: ['start start', 'end end'] }));
    stops.forEach((s) => track(scope, s));
  });
}

/* ---------- Velocity marquee ---------- */
function initMarquee(scope) {
  scope.querySelectorAll('[data-marquee]').forEach((el) => {
    const trackEl = el.querySelector('[data-marquee-track]');
    if (!trackEl || motionOff()) return;
    el.classList.add('is-js');
    const base = parseFloat(el.dataset.marquee) || 60; // px per second
    let x = 0;
    let dir = isRTL() ? 1 : -1;
    let boost = 0;
    let lastY = window.scrollY;
    let last = performance.now();
    let running = true;
    const onScroll = () => {
      const dy = window.scrollY - lastY;
      lastY = window.scrollY;
      if (dy !== 0) dir = (dy > 0 ? -1 : 1) * (isRTL() ? -1 : 1);
      boost = Math.min(12, boost + Math.abs(dy) * 0.08);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    const frame = (now) => {
      if (!running) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      boost *= 0.92;
      const half = trackEl.scrollWidth / 2;
      x += dir * base * (1 + boost) * dt;
      if (half > 0) {
        if (x <= -half) x += half;
        if (x > 0) x -= half;
      }
      trackEl.style.transform = `translate3d(${x}px,0,0)`;
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
    track(scope, () => {
      running = false;
      window.removeEventListener('scroll', onScroll);
    });
  });
}

/* ---------- Magnetic buttons ---------- */
function initMagnetic(scope) {
  if (motionOff() || !window.matchMedia('(pointer: fine)').matches) return;
  scope.querySelectorAll('[data-magnetic]').forEach((el) => {
    if (el.dataset.magneticOn) return;
    el.dataset.magneticOn = 'true';
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const mx = (e.clientX - r.left - r.width / 2) * 0.3;
      const my = (e.clientY - r.top - r.height / 2) * 0.4;
      animate(el, { x: mx, y: my }, { duration: 0.3, ease: 'easeOut' });
    });
    el.addEventListener('pointerleave', () => animate(el, { x: 0, y: 0 }, { type: 'spring', stiffness: 300, damping: 15 }));
  });
}

export function initFx(scope = document) {
  initSplit(scope);
  initScrub(scope);
  initParallax(scope);
  initClip(scope);
  initSheet(scope);
  initHeroExit(scope);
  initStack(scope);
  initHScroll(scope);
  initExpand(scope);
  initMarquee(scope);
  initMagnetic(scope);
}
