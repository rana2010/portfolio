// Shared helpers for Poky's moves. Poky rests bottom-right (CSS); every move is a transform from
// that resting place, so x/y here are the ball's top-left corner in viewport pixels.

export const ripple = (x: number, y: number, k: number) =>
  window.dispatchEvent(new CustomEvent("dot-ripple", { detail: { x, y, k } }));

export const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function restOf(el: HTMLElement) {
  const size = el.offsetWidth || 30;
  const margin = window.innerWidth <= 640 ? 16 : 24;
  return { size, r: size / 2, x: window.innerWidth - margin - size, y: window.innerHeight - margin - size };
}

const where = new WeakMap<HTMLElement, { x: number; y: number; spin: number }>();

export function place(el: HTMLElement, x: number, y: number, spin: number) {
  const rest = restOf(el);
  where.set(el, { x, y, spin });
  el.style.transform = `translate(${x - rest.x}px, ${y - rest.y}px) rotate(${spin}deg)`;
}

export function positionOf(el: HTMLElement) {
  const rest = restOf(el);
  return where.get(el) ?? { x: rest.x, y: rest.y, spin: 0 };
}

export function settle(el: HTMLElement) {
  where.delete(el);
  el.style.transform = "none";
}

const easeInOut = (p: number) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);

// roll along the floor back to the corner, spinning as it goes
export function rollHome(el: HTMLElement, done: () => void) {
  const rest = restOf(el);
  const from = positionOf(el);
  const dist = Math.hypot(rest.x - from.x, rest.y - from.y);
  const duration = Math.min(2600, 700 + dist * 1.3); // an unhurried roll home
  const t0 = performance.now();
  let raf = 0;
  const frame = (now: number) => {
    const p = Math.min(1, (now - t0) / duration);
    const e = easeInOut(p);
    const x = from.x + (rest.x - from.x) * e;
    const y = from.y + (rest.y - from.y) * e;
    place(el, x, y, from.spin + ((x - from.x) / rest.r) * (180 / Math.PI));
    if (p < 1) raf = requestAnimationFrame(frame);
    else {
      settle(el);
      done();
    }
  };
  raf = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(raf);
}
