// Poky's entrance: kicked in from the left, a few low bounces along the bottom of the screen,
// rolling to rest in the bottom-right corner. Each bounce sends a ripple through the dot field.

const ripple = (x: number, y: number, k: number) =>
  window.dispatchEvent(new CustomEvent("dot-ripple", { detail: { x, y, k } }));

export function kickIn(el: HTMLElement, onDone: () => void) {
  const size = el.offsetWidth || 40;
  const r = size / 2;
  const margin = window.innerWidth <= 640 ? 16 : 24;
  const endX = window.innerWidth - margin - size;
  const startX = -size * 2;
  // el rests bottom-right (CSS); each frame translates it from that resting place
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduce) {
    el.style.transform = "none";
    el.classList.add("is-in");
    onDone();
    return () => {};
  }

  const DURATION = 1700;
  const BOUNCES = 3;
  const t0 = performance.now();
  let raf = 0;
  let lastTrail = 0;
  let lastHop = -1;
  el.classList.add("is-in");

  const frame = (now: number) => {
    const p = Math.min(1, (now - t0) / DURATION);
    const ease = 1 - Math.pow(1 - p, 3); // fast kick, slow roll
    const x = startX + (endX - startX) * ease;
    const hop = Math.abs(Math.sin(Math.PI * BOUNCES * p)) * 90 * Math.pow(1 - p, 1.6);
    const dx = x - endX; // offset from the resting place
    el.style.transform = `translate(${dx}px, ${-hop}px) rotate(${(x / r) * (180 / Math.PI)}deg)`;

    const cx = x + r;
    const cy = window.innerHeight - margin - r - hop;
    const bounce = Math.floor(BOUNCES * p);
    if (bounce !== lastHop && p < 1) {
      lastHop = bounce;
      ripple(cx, window.innerHeight - margin, bounce === 0 ? 1 : 0.7 / bounce);
    }
    if (now - lastTrail > 90) {
      lastTrail = now;
      ripple(cx, cy, 0.25);
    }
    if (p < 1) raf = requestAnimationFrame(frame);
    else {
      el.style.transform = "none";
      ripple(cx, window.innerHeight - margin - r, 0.5);
      onDone();
    }
  };
  raf = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(raf);
}
