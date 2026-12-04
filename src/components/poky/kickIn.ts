import { place, restOf, ripple, settle } from "./stage";

// Poky's entrance: dribbled in from the left, a run of quick low bounces while it rolls,
// until it hits the right edge. The hit ripples through the dots; it hops back once and settles.
export function kickIn(el: HTMLElement, onDone: () => void, reduce: boolean) {
  const rest = restOf(el);
  const { size, r } = rest;
  const floorY = rest.y;
  const wallX = window.innerWidth - size;
  const startX = -size * 2;
  el.classList.add("is-in");
  if (reduce) {
    settle(el);
    onDone();
    return () => {};
  }

  const RUN = 1800; // ms from the kick to the wall
  const DRIBBLES = 6;
  const BACK = 520;
  const t0 = performance.now();
  let raf = 0;
  let lastBounce = 0;
  let hit = false;

  const frame = (now: number) => {
    const t = now - t0;
    if (t < RUN) {
      const p = t / RUN;
      const x = startX + (wallX - startX) * (1 - Math.pow(1 - p, 2));
      const lift = Math.abs(Math.sin(Math.PI * DRIBBLES * p)) * 58 * (1 - 0.55 * p);
      place(el, x, floorY - lift, (x / r) * (180 / Math.PI));
      const bounce = Math.floor(DRIBBLES * p);
      if (bounce !== lastBounce) {
        lastBounce = bounce;
        ripple(x + r, floorY + size, 0.5 - 0.05 * bounce); // each dribble taps the dots
      }
    } else if (t < RUN + BACK) {
      if (!hit) {
        hit = true;
        ripple(window.innerWidth - 2, floorY + r, 1.25); // the hit
      }
      const p = (t - RUN) / BACK;
      const x = wallX + (rest.x - wallX) * (1 - Math.pow(1 - p, 3));
      place(el, x, floorY - Math.sin(Math.PI * p) * 26, (x / r) * (180 / Math.PI));
    } else {
      settle(el);
      ripple(rest.x + r, floorY + size, 0.4);
      onDone();
      return;
    }
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(raf);
}
