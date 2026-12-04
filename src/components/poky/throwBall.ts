import { piecePlatforms, simulate } from "./physics";
import { place, positionOf } from "./stage";

// Drag Poky and let go: it flies with real physics (see physics.ts), can land on the pieces,
// and rolls home once it lies still. A plain click still opens the chat.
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
    stop = simulate(el, { vx, vy }, piecePlatforms(), hooks.onEnd);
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
