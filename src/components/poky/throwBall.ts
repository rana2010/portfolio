import { playPlatforms, simulate } from "./physics";
import { place, positionOf, restOf } from "./stage";

// while Poky is held: its centre on screen (detail null when it is let go). ReadingPath.tsx brightens the dots near it.
export const CARRY = "poky-carry";

// Drag Poky and let go: it flies with real physics (see physics.ts), can land on the pieces
// or the reading line, and stays where it comes to rest. While held it follows the pointer
// with a soft lag and never leaves the screen. A plain click still opens the chat.
export function makeThrowable(
  el: HTMLElement,
  hooks: { canStart: () => boolean; onStart: () => void; onEnd: () => void },
) {
  let start: { x: number; y: number; dx: number; dy: number; id: number } | null = null;
  let dragging = false;
  let justThrown = false;
  let samples: { t: number; x: number; y: number }[] = [];
  let stop = () => {};
  let target = { x: 0, y: 0 };
  let follow = 0;

  // keep the ball fully on screen while it is held
  const clamp = (x: number, y: number) => {
    const { size, y: floor } = restOf(el);
    return { x: Math.max(0, Math.min(window.innerWidth - size, x)), y: Math.max(0, Math.min(floor, y)) };
  };
  // the ball trails the pointer a little, like something on a short elastic
  const chase = () => {
    const at = positionOf(el);
    const x = at.x + (target.x - at.x) * 0.38;
    const y = at.y + (target.y - at.y) * 0.38;
    place(el, x, y, at.spin + (x - at.x) * 2);
    const r = restOf(el).size / 2;
    window.dispatchEvent(new CustomEvent(CARRY, { detail: { x: x + r, y: y + r } })); // the line lights up near it
    samples.push({ t: performance.now(), x, y });
    if (samples.length > 6) samples.shift();
    follow = requestAnimationFrame(chase);
  };

  const down = (e: PointerEvent) => {
    justThrown = false; // phones send no click after a drag, so the flag must not outlive it
    if (e.button !== 0 || !hooks.canStart()) return;
    const at = positionOf(el);
    start = { x: e.clientX, y: e.clientY, dx: e.clientX - at.x, dy: e.clientY - at.y, id: e.pointerId };
    samples = [];
    target = { x: at.x, y: at.y };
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
      follow = requestAnimationFrame(chase);
    }
    if (!dragging) return;
    target = clamp(e.clientX - start.dx, e.clientY - start.dy);
  };
  const up = (e: PointerEvent) => {
    if (!start || e.pointerId !== start.id) return;
    start = null;
    if (!dragging) return;
    dragging = false;
    justThrown = true;
    cancelAnimationFrame(follow);
    el.classList.remove("is-held");
    window.dispatchEvent(new CustomEvent(CARRY, { detail: null }));
    const a = samples[0];
    const b = samples[samples.length - 1];
    const dt = a && b && b.t > a.t ? (b.t - a.t) / 1000 : 0;
    const cap = (v: number) => Math.max(-3000, Math.min(3000, v)); // lively, never wild
    const vx = dt ? cap((b.x - a.x) / dt) : 0;
    const vy = dt ? cap((b.y - a.y) / dt) : 0;
    stop = simulate(el, { vx, vy }, playPlatforms(), hooks.onEnd);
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
    cancelAnimationFrame(follow);
    el.removeEventListener("pointerdown", down);
    el.removeEventListener("pointermove", move);
    el.removeEventListener("pointerup", up);
    el.removeEventListener("pointercancel", up);
    el.removeEventListener("click", click, true);
  };
}
