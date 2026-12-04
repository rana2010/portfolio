import { place, positionOf, restOf, ripple, rollHome } from "./stage";

// Drag Poky and let go: it flies with gravity, bounces off the screen edges (a ripple on every
// real hit), loses speed on the floor and rolls home. A plain click still opens the chat.
export function makeThrowable(
  el: HTMLElement,
  hooks: { canStart: () => boolean; onStart: () => void; onEnd: () => void },
) {
  let start: { x: number; y: number; dx: number; dy: number; id: number } | null = null;
  let dragging = false;
  let justThrown = false;
  let samples: { t: number; x: number; y: number }[] = [];
  let stop = () => {};

  const down = (e: PointerEvent) => {
    if (e.button !== 0 || !hooks.canStart()) return;
    const at = positionOf(el);
    start = { x: e.clientX, y: e.clientY, dx: e.clientX - at.x, dy: e.clientY - at.y, id: e.pointerId };
    samples = [];
  };
  const move = (e: PointerEvent) => {
    if (!start || e.pointerId !== start.id) return;
    if (!dragging && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 6) {
      dragging = true;
      stop();
      try {
        el.setPointerCapture(e.pointerId);
      } catch {
        /* the pointer is already gone; the drag still works while it stays over the ball */
      }
      el.classList.add("is-held");
      hooks.onStart();
    }
    if (!dragging) return;
    const x = e.clientX - start.dx;
    const y = e.clientY - start.dy;
    place(el, x, y, positionOf(el).spin);
    samples.push({ t: performance.now(), x, y });
    if (samples.length > 6) samples.shift();
  };
  const up = (e: PointerEvent) => {
    if (!start || e.pointerId !== start.id) return;
    start = null;
    if (!dragging) return;
    dragging = false;
    justThrown = true;
    el.classList.remove("is-held");
    const a = samples[0];
    const b = samples[samples.length - 1];
    const dt = a && b && b.t > a.t ? (b.t - a.t) / 1000 : 0;
    const cap = (v: number) => Math.max(-4200, Math.min(4200, v));
    const vx = dt ? cap((b.x - a.x) / dt) : 0;
    const vy = dt ? cap((b.y - a.y) / dt) : 0;
    stop = fly(el, vx, vy, hooks.onEnd);
  };
  // a drag must not also open the chat
  const click = (e: MouseEvent) => {
    if (!justThrown) return;
    justThrown = false;
    e.stopPropagation();
    e.preventDefault();
  };

  el.addEventListener("pointerdown", down);
  el.addEventListener("pointermove", move);
  el.addEventListener("pointerup", up);
  el.addEventListener("pointercancel", up);
  el.addEventListener("click", click, true);
  return () => {
    stop();
    el.removeEventListener("pointerdown", down);
    el.removeEventListener("pointermove", move);
    el.removeEventListener("pointerup", up);
    el.removeEventListener("pointercancel", up);
    el.removeEventListener("click", click, true);
  };
}

function fly(el: HTMLElement, vx0: number, vy0: number, done: () => void) {
  const { size, r, y: floor } = restOf(el);
  const right = window.innerWidth - size;
  const G = 2400; // px/s²
  const BOUNCE = 0.62;
  let { x, y, spin } = positionOf(el);
  let vx = vx0;
  let vy = vy0;
  let last = performance.now();
  const t0 = last;
  let raf = 0;
  let stopHome = () => {};

  const hit = (cx: number, cy: number, speed: number) => {
    if (speed > 260) ripple(cx, cy, Math.min(1.3, speed / 1600));
  };

  const frame = (now: number) => {
    const dt = Math.min(0.032, (now - last) / 1000);
    last = now;
    vy += G * dt;
    x += vx * dt;
    y += vy * dt;
    if (x < 0) (hit(0, y + r, Math.abs(vx)), (x = 0), (vx = -vx * BOUNCE));
    if (x > right) (hit(window.innerWidth, y + r, Math.abs(vx)), (x = right), (vx = -vx * BOUNCE));
    if (y < 0) (hit(x + r, 0, Math.abs(vy)), (y = 0), (vy = -vy * BOUNCE));
    if (y > floor) {
      hit(x + r, floor + size, Math.abs(vy));
      y = floor;
      vy = -vy * BOUNCE;
      vx *= 0.82; // the floor takes some speed
    }
    spin += ((vx * dt) / r) * (180 / Math.PI);
    place(el, x, y, spin);
    const resting = y >= floor - 0.5 && Math.abs(vy) < 90 && Math.abs(vx) < 60;
    if (resting || now - t0 > 6000) {
      stopHome = rollHome(el, done);
      return;
    }
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return () => (cancelAnimationFrame(raf), stopHome());
}
