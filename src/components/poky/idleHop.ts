import { GRAVITY, piecePlatforms, simulate } from "./physics";
import { positionOf, restOf } from "./stage";

// Bored after a while: Poky launches itself in a real ballistic arc onto the nearest piece,
// bounces on its top edge, rolls off, drops to the floor, and stays there.
const LIFT = 80; // how far the arc rises above the piece

export function idleHop(el: HTMLElement, done: () => void) {
  const { size, r } = restOf(el);
  const platforms = piecePlatforms();
  // only jump to a piece whose top edge leaves room above it for the whole arc to stay on screen
  const from = positionOf(el);
  // a real jump only: the piece's top must sit well above Poky (no little shuffle sideways)
  // and leave room for the whole arc on screen
  const target = platforms
    .filter((p) => p.top - size - LIFT >= 12 && from.y - (p.top - size) >= 220)
    .sort((a, b) => b.right - a.right)[0]; // nearest Poky's corner
  // no piece with room for a clean jump: stay put, Poky just shows its hint
  if (!target) {
    done();
    return () => {};
  }
  // aim at the middle of the piece: it lands, bounces, rolls off and drops to the floor close by
  const tx = target.left + (target.right - target.left) * 0.5 - r;
  const ty = target.top - size;
  const peak = ty - LIFT;
  const vy = -Math.sqrt(2 * GRAVITY * Math.max(40, from.y - peak));
  const t = (-vy + Math.sqrt(Math.max(0, vy * vy - 2 * GRAVITY * (from.y - ty)))) / GRAVITY;
  const vx = (tx - from.x) / Math.max(0.2, t);
  return simulate(el, { vx, vy }, platforms, done);
}
