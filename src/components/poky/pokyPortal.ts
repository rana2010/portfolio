import { reducedMotion } from "./stage";

const GROW_MS = 300; // Poky swells into a circle that fills the screen
const OPEN_MS = 380; // ...and opens on the new page, from the same spot

// Opening a case study from Home: Poky smiles, then swells into a circle of its own colour that fills the screen; the
// page changes underneath, and the circle opens out from that spot to show the case study. With reduced motion, or
// with nothing to grow from, it just goes.
export function pokyPortal(go: () => void, fallback?: DOMRect) {
  if (reducedMotion()) return go();
  const ball = document.querySelector<HTMLElement>(".poky__ball:not([hidden])");
  const b = ball?.getBoundingClientRect();
  const onScreen = b && b.width > 0 && b.bottom > 0 && b.top < window.innerHeight && b.right > 0 && b.left < window.innerWidth;
  const from = onScreen ? b : fallback;
  if (!from) return go();
  const x = from.left + from.width / 2;
  const y = from.top + from.height / 2;
  const r0 = onScreen ? from.width / 2 : 0;
  const far = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y)) + 4;
  if (onScreen && ball) ball.dispatchEvent(new CustomEvent("poky-cue", { detail: { face: "happy", ms: 600 } }));

  const veil = document.createElement("div");
  veil.className = "poky-portal";
  veil.style.background = getComputedStyle(document.documentElement).getPropertyValue("--ink").trim() || "#f4f4f2";
  document.body.append(veil);
  const ease = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  const run = (ms: number, step: (k: number) => void, done: () => void) => {
    const t0 = performance.now();
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / ms);
      step(ease(k));
      if (k < 1) requestAnimationFrame(tick);
      else done();
    };
    requestAnimationFrame(tick);
  };
  // grow: a circle from Poky to past the corners
  run(
    GROW_MS,
    (k) => (veil.style.clipPath = `circle(${(r0 + (far - r0) * k).toFixed(1)}px at ${x}px ${y}px)`),
    () => {
      go();
      // the new page paints under the veil, then a hole opens from the same spot
      veil.style.clipPath = "none";
      requestAnimationFrame(() =>
        requestAnimationFrame(() =>
          run(
            OPEN_MS,
            (k) => {
              const r = (far * k).toFixed(1);
              const m = `radial-gradient(circle at ${x}px ${y}px, transparent ${r}px, #000 ${r}px)`;
              veil.style.maskImage = m;
              veil.style.webkitMaskImage = m;
            },
            () => veil.remove(),
          ),
        ),
      );
    },
  );
}
