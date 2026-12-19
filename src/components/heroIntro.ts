// Home on the web: Poky lives in the hero from the start and makes an entrance on every visit (Poky.tsx, "hero").
// Reduced motion, a page opened part-way down, and "skip" (any click, scroll or key) get it straight in its resting place.

export const WEB = "(min-width: 768px)";

export function entranceWanted() {
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches && window.scrollY <= 8;
}
