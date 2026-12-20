import { place, positionOf, restOf, ripple } from "./stage";

// One small physics world for Poky: gravity, the screen edges, the floor and the tops of the
// pieces on screen (so a ball can land on them). It runs until Poky comes to rest on the floor
// or on a piece, and Poky stays where it stopped.

export type Platform = { left: number; right: number; top: number; kind?: "line" | "piece" };

export function piecePlatforms(): Platform[] {
  return [...document.querySelectorAll<HTMLElement>(".craft-row__frame")]
    .map((f) => f.getBoundingClientRect())
    .filter((b) => b.top > 60 && b.top < window.innerHeight - 120 && b.right > 0 && b.left < window.innerWidth)
    .map((b) => ({ left: b.left, right: b.right, top: b.top, kind: "piece" as const }));
}

// the visible line as steps, including the curves. Steep drops stay open so it can fall
// down a vertical run; anything you can stand on (a rail, a turn) is solid.
// Home's reading path or a case study's thread (the thread sits in a moving group, so its dots go through the
// group's transform).
export function linePlatforms(): Platform[] {
  const svg = document.querySelector<SVGSVGElement>(".reading-path, .case-thread");
  if (!svg) return [];
  const box = svg.getBoundingClientRect();
  if (!box.width && !box.height) return []; // hidden (Home's line is off on phones): nothing to stand on
  const sel = ".reading-path__dot.is-on, .reading-path__station.is-on, .case-thread__dot.is-on";
  const dots = [...svg.querySelectorAll<SVGCircleElement>(sel)].map((el) => {
    const m = el.getCTM();
    const cx = Number(el.getAttribute("cx")), cy = Number(el.getAttribute("cy"));
    return m ? { x: box.left + m.a * cx + m.c * cy + m.e, y: box.top + m.b * cx + m.d * cy + m.f } : { x: box.left + cx, y: box.top + cy };
  });
  // where the line runs behind something solid (Home's project cards) there is nothing to stand on
  const covers = [...document.querySelectorAll<HTMLElement>(".work-card")].map((c) => c.getBoundingClientRect());
  const hidden = (d: { x: number; y: number }) => covers.some((r) => d.x > r.left && d.x < r.right && d.y > r.top && d.y < r.bottom);
  const pads: Platform[] = [];
  for (let i = 0; i < dots.length; i++) {
    const d = dots[i];
    if (d.y < 72 || d.y > window.innerHeight - 28 || hidden(d)) continue;
    const prev = dots[i - 1];
    const next = dots[i + 1];
    const dy = Math.max(prev ? Math.abs(d.y - prev.y) : 0, next ? Math.abs(next.y - d.y) : 0);
    const dx = Math.max(prev ? Math.abs(d.x - prev.x) : 1, next ? Math.abs(next.x - d.x) : 1, 1);
    if (dy / dx > 3) continue;
    pads.push({ left: d.x - 18, right: d.x + 18, top: d.y, kind: "line" });
  }
  return pads;
}

export const playPlatforms = (): Platform[] => [...piecePlatforms(), ...linePlatforms()];

export const GRAVITY = 2400; // px/s²
const BOUNCE = 0.58; // how much speed a bounce keeps
const ROLL_DRAG = 420; // px/s² slowing it down while it rolls: it settles soon after landing, no long slides
const REST_PAUSE = 250; // ms of stillness that count as "at rest"

// follow: the platforms are page content, so they move with the scroll (Home's end-of-page round, cut short)
export function simulate(el: HTMLElement, v0: { vx: number; vy: number }, platforms: Platform[], done: () => void, follow = false) {
  const scroll0 = window.scrollY;
  const { size, r, y: floorY } = restOf(el);
  const right = window.innerWidth - size;
  let { x, y, spin } = positionOf(el);
  let vx = v0.vx;
  let vy = v0.vy;
  const t0 = performance.now();
  let last = t0;
  let restSince = 0;
  let raf = 0;

  const impact = (cx: number, cy: number, speed: number) => {
    if (speed > 220) ripple(cx, cy, Math.min(1.3, speed / 1600));
  };

  const frame = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000); // a slow frame moves it on in real time (no slow motion); landings are found by crossing, so a long step cannot pass through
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
    const shift = follow ? scroll0 - window.scrollY : 0;
    for (const p of platforms) {
      const top = p.top + shift;
      if (vy >= 0 && cx >= p.left && cx <= p.right && prevBottom <= top + 6 && y + size >= top) {
        if (!surface || top < surface.top) surface = { top, platform: p };
      }
    }
    if (!surface && y >= floorY) surface = { top: floorY + size };

    let rolling = false;
    if (surface) {
      const onLine = surface.platform?.kind === "line";
      if (onLine && vy > 90) {
        window.dispatchEvent(
          new CustomEvent("line-hit", { detail: { x: cx, y: surface.top, k: Math.min(1.35, vy / 700) } }),
        );
      }
      y = surface.top - size;
      if (vy > 160) {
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

    // at rest on the floor or on top of a piece: it stays there (a scroll later pulls the piece
    // away from under it and it falls; see Poky.tsx)
    const still = rolling && Math.abs(vx) < 12;
    if (still) {
      restSince ||= now;
      if (now - restSince > REST_PAUSE) {
        done();
        return;
      }
    } else restSince = 0;

    if (now - t0 > 10000) {
      done();
      return;
    }
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(raf);
}
