// Shared helpers for Poky's moves. Poky's home is bottom-right (CSS); every move is a transform from
// that place, so x/y here are the ball's top-left corner in viewport pixels. After a throw or a hop
// it stays wherever it comes to rest.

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
  el.style.transform = `translate(${x - rest.x}px, ${y - rest.y}px)`;
  el.style.setProperty("--spin", `${spin}deg`); // only the ball inside turns, so the tip stays upright
  if (!el.dataset.sideLock) el.dataset.side = x < 170 ? "right" : "left"; // which side the tip sits on (sideLock: keep it)
}

// true when Poky is away from its corner (thrown, jumped or jolted somewhere)
export const isAway = (el: HTMLElement) => where.has(el);

export function positionOf(el: HTMLElement) {
  const rest = restOf(el);
  return where.get(el) ?? { x: rest.x, y: rest.y, spin: 0 };
}

export function settle(el: HTMLElement) {
  where.delete(el);
  el.style.transform = "none";
  el.style.removeProperty("--spin");
  delete el.dataset.side;
}

// a ballistic launch from where Poky is to (tx, ty) (top-left of the ball), peaking `lift` px above the higher end;
// t is the flight time in seconds. Gravity is the physics' (2400 px/s²).
export function arcTo(el: HTMLElement, tx: number, ty: number, lift: number) {
  const G = 2400;
  const from = positionOf(el);
  const peak = Math.min(from.y, ty) - lift;
  const vy = -Math.sqrt(2 * G * Math.max(30, from.y - peak));
  const t = (-vy + Math.sqrt(Math.max(0, vy * vy - 2 * G * (from.y - ty)))) / G;
  return { vx: (tx - from.x) / Math.max(0.2, t), vy, t };
}

// the squash of a landing (on the ball inside, so it does not fight the position transform)
export const squash = (el: HTMLElement) =>
  el.querySelector(".poky-mark")?.animate(
    [{ scale: "1 1" }, { scale: "1.3 0.7", offset: 0.25 }, { scale: "0.92 1.1", offset: 0.6 }, { scale: "1 1" }],
    { duration: 420, easing: "ease-out" },
  );
