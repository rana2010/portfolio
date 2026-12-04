import { GRAVITY, piecePlatforms, simulate } from "./physics";
import { positionOf, restOf } from "./stage";

// Bored after a while: Poky launches itself in a real ballistic arc onto the nearest piece,
// bounces on its top edge, rolls off, drops to the floor, lies still a moment and rolls home.
export function idleHop(el: HTMLElement, done: () => void) {
  const { size, r } = restOf(el);
  const platforms = piecePlatforms();
  const from = positionOf(el);
  const target = platforms.sort((a, b) => b.right - a.right)[0]; // the piece nearest Poky's corner
  // no piece top on screen (scrolled down): a playful bounce up and along the floor instead
  if (!target) return simulate(el, { vx: -420, vy: -1100 }, platforms, done);
  // aim a bit right of the piece's middle so it rolls across the top and off the left side
  const tx = target.left + (target.right - target.left) * 0.62 - r;
  const ty = target.top - size;
  const peak = ty - 110;
  const vy = -Math.sqrt(2 * GRAVITY * Math.max(40, from.y - peak));
  const t = (-vy + Math.sqrt(Math.max(0, vy * vy - 2 * GRAVITY * (from.y - ty)))) / GRAVITY;
  const vx = (tx - from.x) / Math.max(0.2, t);
  return simulate(el, { vx, vy }, platforms, done);
}
