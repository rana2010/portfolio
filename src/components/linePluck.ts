// A ball landing on a dotted reading line plucks it like a string: a wave travels along the line from the hit,
// and each dot moves along the line's normal (so curves sag too, not just straight down). Used by Home's line
// (ReadingPath) and the case-study thread (CaseThread).
//
// Two rules keep the line whole:
// - every dot uses the same side of the line. The normal is the path's own left-hand normal, flipped once for the
//   whole wave so it points down where the ball hit. (Choosing a side per dot made neighbours on upright runs and
//   curves jump opposite ways, which read as the line breaking.)
// - waves add up, at most two at a time, and that is decided once for the whole line: a third landing while
//   two waves are still running is skipped everywhere. (Deciding per dot let some dots take a wave their
//   neighbours skipped, which split the line.) Nothing is ever cut off mid-way, so no dot snaps.

export type LinePt = { x: number; y: number; len: number };

const SPREAD = 220; // px along the line
const AMP = 22; // px at full strength
const MAX_WAVES = 2;
const DURATION = 1080; // ms
const running = new WeakMap<LinePt[], number[]>(); // when each wave on a line ends

export function nearestLen(dots: LinePt[], x: number, y: number): number {
  let len = 0;
  let best = Infinity;
  for (const d of dots) {
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist < best) (best = dist), (len = d.len);
  }
  return len;
}

// the left-hand normal of the line at dot i, from its neighbours
function normalAt(list: LinePt[], i: number) {
  const a = list[Math.max(0, i - 2)];
  const b = list[Math.min(list.length - 1, i + 2)];
  const tx = b.x - a.x;
  const ty = b.y - a.y;
  const m = Math.hypot(tx, ty) || 1;
  return { nx: -ty / m, ny: tx / m };
}

// returns the side the wave used, or null if it was skipped (then skip the line's rings or stations too)
export function pluck(list: LinePt[], els: Element[], hitLen: number, strength: number, side?: number): number | null {
  if (!list.length) return side ?? 1;
  const now = performance.now();
  const ends = (running.get(list) ?? []).filter((t) => t > now);
  if (ends.length >= MAX_WAVES) {
    running.set(list, ends);
    return null;
  }
  running.set(list, [...ends, now + DURATION + SPREAD * 2.6 * 0.4]);
  // one side for the whole wave: whichever way is down where the ball hit
  let s = side;
  if (s == null) {
    let hit = 0;
    for (let i = 0; i < list.length; i++) if (Math.abs(list[i].len - hitLen) < Math.abs(list[hit].len - hitLen)) hit = i;
    const n = normalAt(list, hit);
    s = n.ny < 0 || (Math.abs(n.ny) < 1e-3 && n.nx < 0) ? -1 : 1;
  }
  list.forEach((d, i) => {
    const along = Math.abs(d.len - hitLen);
    if (along > SPREAD * 2.6) return;
    const el = els[i];
    if (!el?.classList.contains("is-on")) return;
    const amp = AMP * strength * Math.exp(-(along * along) / (2 * SPREAD * SPREAD));
    if (amp < 0.4) return;
    const { nx, ny } = normalAt(list, i);
    const ox = nx * s! * amp;
    const oy = ny * s! * amp;
    const f = (v: number) => v.toFixed(1);
    el.animate(
      [
        { transform: "translate(0px, 0px)", offset: 0 },
        { transform: `translate(${f(ox)}px, ${f(oy)}px)`, offset: 0.18 },
        { transform: `translate(${f(-ox * 0.28)}px, ${f(-oy * 0.28)}px)`, offset: 0.42 },
        { transform: `translate(${f(ox * 0.1)}px, ${f(oy * 0.1)}px)`, offset: 0.7 },
        { transform: "translate(0px, 0px)", offset: 1 },
      ],
      { id: "pluck", duration: DURATION, delay: along * 0.4, easing: "linear", composite: "add" },
    );
  });
  return s!;
}
