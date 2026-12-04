import { place, positionOf, restOf, ripple, rollHome } from "./stage";

// One small physics world for Poky: gravity, the screen edges, the floor and the tops of the
// pieces on screen (so a ball can land on them). It runs until Poky comes to rest on the floor,
// waits a moment like a real ball would, then rolls home.

export type Platform = { left: number; right: number; top: number };

export function piecePlatforms(): Platform[] {
  return [...document.querySelectorAll<HTMLElement>(".gallery__frame")]
    .map((f) => f.getBoundingClientRect())
    .filter((b) => b.top > 60 && b.top < window.innerHeight - 120 && b.right > 0 && b.left < window.innerWidth)
    .map((b) => ({ left: b.left, right: b.right, top: b.top }));
}

export const GRAVITY = 2400; // px/s²
const BOUNCE = 0.58; // how much speed a bounce keeps
const ROLL_DRAG = 140; // px/s² slowing it down while it rolls on a surface
const REST_PAUSE = 900; // ms it lies still before it rolls home

export function simulate(el: HTMLElement, v0: { vx: number; vy: number }, platforms: Platform[], done: () => void) {
  const { size, r, y: floorY } = restOf(el);
  const right = window.innerWidth - size;
  let { x, y, spin } = positionOf(el);
  let vx = v0.vx;
  let vy = v0.vy;
  const t0 = performance.now();
  let last = t0;
  let restSince = 0;
  let raf = 0;
  let stopHome = () => {};

  const impact = (cx: number, cy: number, speed: number) => {
    if (speed > 220) ripple(cx, cy, Math.min(1.3, speed / 1600));
  };

  const frame = (now: number) => {
    const dt = Math.min(0.032, (now - last) / 1000);
    last = now;
    vy += GRAVITY * dt;
    const prevBottom = y + size;
    x += vx * dt;
    y += vy * dt;

    if (x < 0) (impact(0, y + r, Math.abs(vx)), (x = 0), (vx = -vx * BOUNCE));
    if (x > right) (impact(window.innerWidth, y + r, Math.abs(vx)), (x = right), (vx = -vx * BOUNCE));
    if (y < 0) (impact(x + r, 0, Math.abs(vy)), (y = 0), (vy = -vy * BOUNCE));

    // what is under the ball: a piece's top edge, or the floor
    const cx = x + r;
    let surface: { top: number; platform?: Platform } | null = null;
    for (const p of platforms) {
      if (vy >= 0 && cx >= p.left && cx <= p.right && prevBottom <= p.top + 1 && y + size >= p.top) surface = { top: p.top, platform: p };
    }
    if (!surface && y >= floorY) surface = { top: floorY + size };

    let rolling = false;
    if (surface) {
      y = surface.top - size;
      if (vy > 160) {
        impact(cx, surface.top, vy);
        vy = -vy * BOUNCE;
        vx *= 0.9;
      } else {
        vy = 0;
        rolling = true;
        vx -= Math.sign(vx) * Math.min(Math.abs(vx), ROLL_DRAG * dt);
      }
    }
    spin += ((vx * dt) / r) * (180 / Math.PI);
    place(el, x, y, spin);

    const still = rolling && Math.abs(vx) < 12;
    if (still && surface?.platform) {
      // came to rest on top of a piece: hop off the nearer side
      const p = surface.platform;
      const leftward = cx - p.left < p.right - cx;
      vx = leftward ? -260 : 260;
      vy = -520;
      restSince = 0;
    } else if (still) {
      restSince ||= now;
      if (now - restSince > REST_PAUSE) {
        stopHome = rollHome(el, done);
        return;
      }
    } else restSince = 0;

    if (now - t0 > 10000) {
      stopHome = rollHome(el, done);
      return;
    }
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return () => (cancelAnimationFrame(raf), stopHome());
}
