// Home on the web: Poky lives in the hero from the start. On a first visit it makes an entrance (Poky.tsx, "hero");
// returning visitors, reduced motion and "skip" (any click, scroll or key) get it straight in its resting place.
// "?intro" in the address replays the entrance, for review.

export const WEB = "(min-width: 768px)";
const SEEN = "rana-intro-seen";

export function entranceWanted() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || window.scrollY > 8) return false;
  if (new URLSearchParams(window.location.search).has("intro")) return true;
  try {
    return localStorage.getItem(SEEN) !== "1";
  } catch {
    return true;
  }
}

export function markEntranceSeen() {
  try {
    localStorage.setItem(SEEN, "1");
  } catch {
    /* private mode: it plays again next time, which is fine */
  }
}
