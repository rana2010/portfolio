import { place, positionOf, restOf, ripple, rollHome } from "./stage";

// When nobody has touched the page for a while, Poky gets bored: it hops onto one or two of the
// pieces on screen, then down to the floor, and rolls home.
export function idleHop(el: HTMLElement, done: () => void) {
  const { size, r, y: floor } = restOf(el);
  const frames = [...document.querySelectorAll<HTMLElement>(".gallery__frame")]
    .map((f) => f.getBoundingClientRect())
    .filter((b) => b.top > 80 && b.top < floor - 80 && b.right > 0 && b.left < window.innerWidth)
    .sort((a, b) => b.left - a.left) // nearest to Poky first
    .slice(0, 2);
  if (!frames.length) {
    done();
    return () => {};
  }

  const stops = frames.map((b) => ({ x: b.left + b.width / 2 - r, y: b.top - size, land: b.top }));
  const last = stops[stops.length - 1];
  stops.push({ x: last.x - 40, y: floor, land: floor + size });

  let raf = 0;
  let stopHome = () => {};
  let leg = 0;
  let from = positionOf(el);
  let t0 = performance.now();
  let pausedUntil = 0;

  const frame = (now: number) => {
    if (now < pausedUntil) {
      raf = requestAnimationFrame(frame);
      return;
    }
    const to = stops[leg];
    const DUR = 620;
    const p = Math.min(1, (now - t0) / DUR);
    const x = from.x + (to.x - from.x) * p;
    const peak = Math.min(from.y, to.y) - 90;
    // a parabola through from → peak → to
    const y = (1 - p) * (1 - p) * from.y + 2 * (1 - p) * p * (2 * peak - (from.y + to.y) / 2) + p * p * to.y;
    place(el, x, y, from.spin + ((x - from.x) / r) * (180 / Math.PI));
    if (p < 1) {
      raf = requestAnimationFrame(frame);
      return;
    }
    ripple(to.x + r, to.land, 0.6);
    leg += 1;
    if (leg >= stops.length) {
      stopHome = rollHome(el, done);
      return;
    }
    from = positionOf(el);
    t0 = now + 260;
    pausedUntil = now + 260; // a short sit on the piece
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return () => (cancelAnimationFrame(raf), stopHome());
}
