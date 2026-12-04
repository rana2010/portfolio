// Poky's entrance: a gentle kick from the left. It rolls along the bottom of the screen, spinning,
// until it hits the right edge. The hit sends a ripple through the dot field, Poky hops back once
// and settles in its corner.

const ripple = (x: number, y: number, k: number) =>
  window.dispatchEvent(new CustomEvent("dot-ripple", { detail: { x, y, k } }));

export function kickIn(el: HTMLElement, onDone: () => void) {
  const size = el.offsetWidth || 30;
  const r = size / 2;
  const margin = window.innerWidth <= 640 ? 16 : 24;
  const restX = window.innerWidth - margin - size; // where it settles (its CSS place)
  const wallX = window.innerWidth - size; // touching the right edge
  const startX = -size * 2;
  const floorY = window.innerHeight - margin - r; // centre of the ball on the floor
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  el.classList.add("is-in");
  if (reduce) {
    el.style.transform = "none";
    onDone();
    return () => {};
  }

  const ROLL = 1500; // ms from the kick to the wall
  const BACK = 520; // ms for the hop back to its corner
  const HOP = 26; // px
  const t0 = performance.now();
  let raf = 0;
  let lastTrail = 0;
  let hit = false;

  const place = (x: number, lift: number) => {
    const spin = (x / r) * (180 / Math.PI); // rolls without sliding
    el.style.transform = `translate(${x - restX}px, ${-lift}px) rotate(${spin}deg)`;
  };

  const frame = (now: number) => {
    const t = now - t0;
    if (t < ROLL) {
      const p = t / ROLL;
      const ease = 1 - Math.pow(1 - p, 2); // a gentle kick: quick start, still moving at the wall
      const x = startX + (wallX - startX) * ease;
      place(x, 0);
      if (now - lastTrail > 110) {
        lastTrail = now;
        ripple(x + r, floorY, 0.18);
      }
    } else if (t < ROLL + BACK) {
      if (!hit) {
        hit = true;
        ripple(window.innerWidth - 2, floorY, 1.2); // the hit
      }
      const p = (t - ROLL) / BACK;
      const x = wallX + (restX - wallX) * (1 - Math.pow(1 - p, 3));
      place(x, Math.sin(Math.PI * p) * HOP * (1 - p * 0.3));
    } else {
      el.style.transform = "none";
      ripple(restX + r, floorY + r, 0.45); // lands
      onDone();
      return;
    }
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(raf);
}
