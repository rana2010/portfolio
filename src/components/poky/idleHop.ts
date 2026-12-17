import { GRAVITY, playPlatforms, simulate } from "./physics";
import { positionOf, restOf } from "./stage";

// Bored after a while: Poky launches itself in a real ballistic arc onto the nearest piece
// or reading-line step, bounces on its top edge and stays up there.
const LIFT = 80; // how far the arc rises above the piece

export function idleHop(el: HTMLElement, done: () => void) {
  const { size, r } = restOf(el);
  const platforms = playPlatforms();
  const from = positionOf(el);
  // idle hops onto a piece, not the reading line (the line is a step when you throw)
  const target = platforms
    .filter((p) => p.kind !== "line" && p.top - size - LIFT >= 12 && from.y - (p.top - size) >= 220)
    .sort((a, b) => b.right - a.right)[0]; // nearest Poky's corner
  // no piece with room for a clean jump: stay put, Poky just shows its hint
  if (!target) {
    done();
    return () => {};
  }
  // aim at the middle of the piece: it lands, bounces a little and settles on top
  const tx = target.left + (target.right - target.left) * 0.5 - r;
  const ty = target.top - size;
  const peak = ty - LIFT;
  const vy = -Math.sqrt(2 * GRAVITY * Math.max(40, from.y - peak));
  const t = (-vy + Math.sqrt(Math.max(0, vy * vy - 2 * GRAVITY * (from.y - ty)))) / GRAVITY;
  const vx = (tx - from.x) / Math.max(0.2, t);
  return simulate(el, { vx, vy }, platforms, done);
}

// a small hop along the floor, to show it can move before "Drag Poky"
export function nudge(el: HTMLElement, done: () => void) {
  const from = positionOf(el);
  const vx = from.x > window.innerWidth * 0.45 ? -220 : 220;
  return simulate(el, { vx, vy: -480 }, [], done);
}
