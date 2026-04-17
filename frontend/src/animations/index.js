import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

// ── Lenis smooth scroll ───────────────────────────────────────
let lenisInstance = null;
let gsapTickerFn  = null;

export function initLenis() {
  // Destroy existing instance if any
  if (lenisInstance) {
    destroyLenis();
  }

  lenisInstance = new Lenis({
    duration:        1.4,
    easing:          (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel:     true,
    wheelMultiplier:  1,
    touchMultiplier:  2,
  });

  lenisInstance.on('scroll', ScrollTrigger.update);

  gsapTickerFn = (time) => lenisInstance && lenisInstance.raf(time * 1000);
  gsap.ticker.add(gsapTickerFn);
  gsap.ticker.lagSmoothing(0);

  return lenisInstance;
}

export function destroyLenis() {
  if (gsapTickerFn) {
    gsap.ticker.remove(gsapTickerFn);
    gsapTickerFn = null;
  }
  if (lenisInstance) {
    lenisInstance.destroy();
    lenisInstance = null;
  }
  ScrollTrigger.getAll().forEach(st => st.kill());
}

// ── Text reveal — letter by letter ───────────────────────────
export function textReveal(el, options = {}) {
  if (!el) return;
  const { delay = 0, stagger = 0.025, duration = 0.7 } = options;
  const text = el.textContent;
  el.innerHTML = text.split('').map(c =>
    `<span style="display:inline-block;opacity:0;transform:translateY(40px)">${c === ' ' ? '&nbsp;' : c}</span>`
  ).join('');

  return gsap.to(el.querySelectorAll('span'), {
    opacity: 1, y: 0, duration, stagger, delay, ease: 'power3.out',
    scrollTrigger: { trigger: el, start: 'top 88%' },
  });
}

// ── Fade up ───────────────────────────────────────────────────
export function fadeUp(targets, options = {}) {
  const { delay = 0, stagger = 0.1, duration = 0.8 } = options;
  // Guard: skip if no matching elements
  if (typeof targets === 'string' && !document.querySelector(targets)) return;

  return gsap.fromTo(
    targets,
    { opacity: 0, y: 35, scale: 0.98 },
    {
      opacity: 1, y: 0, scale: 1, duration, delay,
      ease: 'power2.out',
      stagger: { amount: stagger },
      scrollTrigger: typeof targets === 'string' ? { trigger: targets, start: 'top 88%' } : undefined,
    }
  );
}

// ── Blur reveal ───────────────────────────────────────────────
export function blurReveal(target, options = {}) {
  const { delay = 0, duration = 1.2 } = options;
  if (typeof target === 'string' && !document.querySelector(target)) return;

  return gsap.fromTo(
    target,
    { opacity: 0, filter: 'blur(16px)', scale: 1.02 },
    {
      opacity: 1, filter: 'blur(0px)', scale: 1,
      duration, delay, ease: 'power2.out',
      scrollTrigger: typeof target === 'string' ? { trigger: target, start: 'top 80%' } : undefined,
    }
  );
}

// ── Parallax ─────────────────────────────────────────────────
export function parallax(target, { speed = 0.5, trigger } = {}) {
  if (typeof target === 'string' && !document.querySelector(target)) return;
  return gsap.to(target, {
    yPercent: -25 * speed, ease: 'none',
    scrollTrigger: {
      trigger: trigger || target,
      start: 'top bottom', end: 'bottom top', scrub: 1,
    },
  });
}

// ── Count up ──────────────────────────────────────────────────
export function countUp(el, target, duration = 2) {
  if (!el) return;
  const obj = { val: 0 };
  return gsap.to(obj, {
    val: target, duration, ease: 'power2.out',
    onUpdate: () => { el.textContent = Math.floor(obj.val).toLocaleString(); },
    scrollTrigger: { trigger: el, start: 'top 90%', once: true },
  });
}

// ── Stagger in ────────────────────────────────────────────────
export function staggerIn(targets, options = {}) {
  const { stagger = 0.07, duration = 0.6, y = 25 } = options;
  if (typeof targets === 'string' && !document.querySelector(targets)) return;

  return gsap.fromTo(
    targets,
    { opacity: 0, y },
    {
      opacity: 1, y: 0, duration, ease: 'power2.out',
      stagger,
      scrollTrigger: typeof targets === 'string' ? { trigger: targets, start: 'top 88%' } : undefined,
    }
  );
}

// ── Gold particle system ──────────────────────────────────────
export function createParticles(container, { count = 50, color = '#C9963A' } = {}) {
  if (!container) return;
  for (let i = 0; i < count; i++) {
    const p     = document.createElement('div');
    const size  = Math.random() > 0.85 ? 3 : 1.5;
    const x     = Math.random() * 100;
    const dur   = 8 + Math.random() * 14;
    const delay = Math.random() * dur;
    const drift = (Math.random() - 0.5) * 180;

    Object.assign(p.style, {
      position:     'absolute',
      left:         `${x}%`,
      bottom:       '-10px',
      width:        `${size}px`,
      height:       `${size}px`,
      background:    color,
      borderRadius: '50%',
      animation:    `particleFloat ${dur}s linear ${delay}s infinite`,
      '--drift':    `${drift}px`,
      opacity:       String(0.2 + Math.random() * 0.6),
      pointerEvents:'none',
    });
    container.appendChild(p);
  }
}

export { gsap, ScrollTrigger };
