import { useEffect, useRef, useState } from "react";
import { DOT_PITCH } from "./grid";
import { nearestLen, pluck } from "./linePluck";
import { pokyOut, summonPoky } from "./poky/summon";

// The reading thread on a case study, in Home's style: small orange dots, a head dot at the tip, long runs joined by
// big round turns. It is pinned to the intro card: the run in from the edge of the screen above the card is already
// there; round the corner, the line grows down the gap as you read, like the card's border. Each section has a small
// ring on it (Home's project rings), evenly spaced: filled for the section you're in (its title turns orange too), an
// outline once you've passed it. Hover a ring for the section's name, click it to jump there. When the card lets go at
// the end, it runs along under the card, steps down and circles the next project's title once (spiralling out, as
// Home circles "Say hi!"), then drops onto the footer and runs flat along it, Home's floor.
// Desktop only (the gap only exists in the two-column layout); with reduced motion it is simply drawn.

type Pt = { x: number; y: number; len: number };
type V = { x: number; y: number; r?: number }; // a corner; r caps its turn
type Sec = { f: number; id: string; label: string };
type Route = { d: string; pinnedTop: number; gapX: number; cardBottom: number; ringTop: number; closeY: number; sections: Sec[] };
type Ring = Pt & { id: string; label: string };

const P = DOT_PITCH;
const DESKTOP = "(min-width: 1025px)";
const K = 0.5523; // cubic handle length for a quarter circle

// Sections are evenly spaced along the gap, whatever their length: reading progress (0-1) maps piecewise onto the
// line so it reaches each section's ring just as you reach that section.
const ringAt = (i: number, n: number) => (i + 0.5) / n;
function progressOnLine(read: number, sections: Sec[]): number {
  const knots = [[0, 0], ...sections.map((s, i) => [s.f, ringAt(i, sections.length)]), [1, 1]];
  for (let k = 1; k < knots.length; k++) {
    const [a, pa] = knots[k - 1], [b, pb] = knots[k];
    if (read <= b) return pa + (pb - pa) * ((read - a) / Math.max(1e-6, b - a));
  }
  return 1;
}

// Home's corner rule: every corner becomes a quarter ellipse taking up to half of each side it shares with another
// corner (all of an end side), capped by its r and never wider than 1.6× its height.
function roundRoute(route: V[]): string {
  const f = (n: number) => n.toFixed(1);
  const isCorner = (i: number) => i > 0 && i < route.length - 1;
  const side = (i: number, j: number) => Math.hypot(route[j].x - route[i].x, route[j].y - route[i].y) / (isCorner(i) && isCorner(j) ? 2 : 1);
  const dir = (v: number) => (Math.abs(v) < 0.5 ? 0 : Math.sign(v));
  let d = `M ${f(route[0].x)} ${f(route[0].y)}`;
  for (let i = 1; i < route.length - 1; i++) {
    const prev = route[i - 1], here = route[i], next = route[i + 1];
    const inDir = { x: dir(here.x - prev.x), y: dir(here.y - prev.y) };
    const outDir = { x: dir(next.x - here.x), y: dir(next.y - here.y) };
    let rIn = side(i - 1, i), rOut = side(i, i + 1);
    const v = inDir.y ? rIn : rOut;
    const h = Math.min(inDir.x ? rIn : rOut, here.r ?? P * 10, Math.max(v * 1.6, P * 2));
    const vv = Math.min(v, here.r ?? P * 14);
    if (inDir.x) [rIn, rOut] = [h, vv];
    else [rIn, rOut] = [vv, h];
    const a = { x: here.x - inDir.x * rIn, y: here.y - inDir.y * rIn };
    const b = { x: here.x + outDir.x * rOut, y: here.y + outDir.y * rOut };
    d += ` L ${f(a.x)} ${f(a.y)} C ${f(a.x + inDir.x * rIn * K)} ${f(a.y + inDir.y * rIn * K)} ${f(b.x - outDir.x * rOut * K)} ${f(b.y - outDir.y * rOut * K)} ${f(b.x)} ${f(b.y)}`;
  }
  const last = route[route.length - 1];
  return d + ` L ${f(last.x)} ${f(last.y)}`;
}

export function CaseThread() {
  const svg = useRef<SVGSVGElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const [route, setRoute] = useState<Route | null>(null);
  const lastKey = useRef("");
  const [tip, setTip] = useState<{ x: number; y: number; label: string } | null>(null);
  const [dots, setDots] = useState<{ all: Pt[]; total: number; top: number; down: number; ring: [number, number]; rings: Ring[] } | null>(null);

  // 1) route, in viewport coordinates while the card is pinned
  useEffect(() => {
    let raf = 0;
    const plan = () => {
      raf = 0;
      const intro = document.querySelector<HTMLElement>(".ds-intro");
      const story = document.querySelector<HTMLElement>(".ds-story");
      const title = document.querySelector<HTMLElement>(".ds-next__title");
      const base = document.querySelector<HTMLElement>(".site-footer--case .site-footer__base");
      const main = document.querySelector<HTMLElement>("main");
      const split = intro?.parentElement;
      if (!window.matchMedia(DESKTOP).matches || !intro || !story || !title || !base || !main || !split) {
        lastKey.current = "";
        return setRoute(null);
      }
      const sy = window.scrollY;
      const T = parseFloat(getComputedStyle(intro).top) || 80; // where the card pins
      const ir = intro.getBoundingClientRect(), sr = story.getBoundingClientRect(), tr = title.getBoundingClientRect();
      // where the card sits in the page once it has let go; things below it are placed relative to that
      const spr = split.getBoundingClientRect();
      const finalTop = spr.bottom + sy - parseFloat(getComputedStyle(split).paddingBottom || "0") - ir.height;
      const below = (pageY: number) => T + (pageY - finalTop);
      const tTop = below(tr.top + sy), tBottom = below(tr.bottom + sy);
      const floorY = below(base.getBoundingClientRect().top + sy);

      const yT = T + 2; // between the nav and the card's first line
      const x = (ir.right + sr.left) / 2; // the middle of the gap
      const GAP = P * 0.8; // how far the spiral steps out, as on Home
      const tI = tTop - P * 0.9, bI = tBottom + P * 0.6; // the circle: top, bottom, with air round the title
      const lI = Math.max(GAP + 10, tr.left - P * 1.3), rI = tr.right + P * 2; // the circle: left, right
      const yB = T + ir.height + 4; // just under the card
      const xD = Math.min(x - P * 4, rI + P * 3); // where it steps down from the card's edge to the circle
      const d = roundRoute([
        { x: -4, y: yT }, // in from the edge of the screen
        { x, y: yT, r: P * 2.5 }, // round into the gap: a card-sized corner, so the line reads as the card's border
        { x, y: yB, r: P * 2.5 }, // down the gap, round under the card
        { x: xD, y: yB, r: P * 1.5 }, // along the card's bottom edge, then a small step down
        { x: xD, y: tI, r: P * 1.5 }, // into the top of the circle
        { x: lI, y: tI },
        { x: lI, y: bI },
        { x: rI, y: bI },
        { x: rI, y: tI - GAP }, // up past where it came in, so the circle closes
        { x: lI - GAP, y: tI - GAP }, // a step out, then down onto the floor
        { x: lI - GAP, y: floorY, r: P * 6 },
        { x: main.getBoundingClientRect().right, y: floorY }, // the footer line
      ]);
      // where each section starts, as a share of the reading (the line reaches it as you reach the section's title)
      const H = window.innerHeight, pace = Math.max(1, sr.height - H * 0.45);
      const sections = Array.from(story.querySelectorAll<HTMLElement>(":scope > section[id]"))
        .map((sec) => ({
          f: (sec.getBoundingClientRect().top - sr.top + parseFloat(getComputedStyle(sec).paddingTop)) / pace,
          id: sec.id,
          label: sec.querySelector(".ds-section__label")?.textContent ?? "",
        }))
        .filter((sec) => sec.f >= 0)
        .map((sec, i, all) => ({ ...sec, f: Math.min(sec.f, 0.94 + (0.05 * (i + 1)) / all.length) })); // a short last section still gets its ring, lit just before the end
      const key = d + sections.map((sec) => sec.f.toFixed(4)).join();
      if (key === lastKey.current) return; // nothing moved: keep everything as it is
      lastKey.current = key;
      setRoute({ d, pinnedTop: T, gapX: x, cardBottom: T + ir.height, ringTop: tI, closeY: tI - GAP, sections });
    };
    const again = () => {
      if (!raf) raf = requestAnimationFrame(plan);
    };
    plan();
    const ro = new ResizeObserver(again);
    const story = document.querySelector(".ds-story");
    if (story) ro.observe(story);
    window.addEventListener("resize", again);
    const late = window.setTimeout(again, 900); // images and fonts settle
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", again);
      window.clearTimeout(late);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // 2) dots every quarter grid step (as on Home); where the gap run starts and where it passes the card's bottom
  useEffect(() => {
    const path = pathRef.current;
    if (!route || !path) return setDots(null);
    const total = path.getTotalLength(), all: Pt[] = [];
    for (let l = 0; l <= total; l += P / 4) {
      const p = path.getPointAtLength(l);
      all.push({ x: p.x, y: p.y, len: l });
    }
    const top = all.find((d) => Math.abs(d.x - route.gapX) < 0.6)?.len ?? 0; // end of the turn into the gap
    const downEnd = all.find((d) => d.len > top && d.y >= route.cardBottom)?.len ?? total;
    // the circle round the next title: from where the line reaches its top row to where it closes above it
    const from = all.findIndex((d) => d.len > downEnd && Math.abs(d.y - route.ringTop) < 1);
    const to = all.findIndex((d, i) => i > from && Math.abs(d.y - route.closeY) < 1);
    // a ring on the line for each section, like the rings for Home's projects
    const rings = route.sections.map((sec, i) => {
      const len = top + (downEnd - top) * ringAt(i, route.sections.length), p = path.getPointAtLength(len);
      return { x: p.x, y: p.y, len, id: sec.id, label: sec.label };
    });
    setDots({ all, total, top, down: downEnd - top, ring: [from, to < 0 ? all.length - 1 : to], rings });
  }, [route]);

  // 3) grow with the reader while the card is pinned; run out round the title and onto the floor once it lets go
  useEffect(() => {
    const el = svg.current, rt = route, ds = dots;
    if (!el || !rt || !ds) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const intro = document.querySelector<HTMLElement>(".ds-intro");
    const story = document.querySelector<HTMLElement>(".ds-story");
    const g = el.querySelector<SVGGElement>(".case-thread__frame");
    const dotEls = Array.from(el.querySelectorAll<SVGCircleElement>(".case-thread__dot"));
    const head = el.querySelector<SVGCircleElement>(".case-thread__head");
    const ringEls = Array.from(el.querySelectorAll<SVGCircleElement>(".case-thread__ring"));
    const labels = ds.rings.map((r) => document.getElementById(r.id)?.querySelector<HTMLElement>(".ds-section__label") ?? null);
    const title = document.querySelector<HTMLElement>(".ds-next__title");
    const closeLen = ds.all[ds.ring[1]]?.len ?? ds.total;
    let shown = 0;

    let dyNow = 0;
    const follow = () => {
      // pinned: 0. Once the card lets go, the line travels up with it.
      const dy = intro ? Math.min(0, intro.getBoundingClientRect().top - rt.pinnedTop) : 0;
      g?.setAttribute("transform", `translate(0 ${dy})`);
      dyNow = dy;
      return dy;
    };
    const goal = (dy: number) => {
      if (reduced) return ds.total;
      const y = window.scrollY, H = window.innerHeight, max = document.documentElement.scrollHeight - H;
      if (y >= max - 4) return ds.total;
      if (dy >= 0) {
        const sb = story?.getBoundingClientRect();
        const read = sb ? Math.min(1, Math.max(0, (H * 0.55 - sb.top) / Math.max(1, sb.height - H * 0.45))) : 0;
        return ds.top + ds.down * progressOnLine(read, rt.sections);
      }
      const f = Math.min(1, -dy / Math.max(1, max - (y + dy))); // over the scroll left after it let go
      return ds.top + ds.down + (ds.total - ds.top - ds.down) * f;
    };
    let drawn = reduced ? ds.total : ds.top;
    const paint = () => {
      let n = 0;
      while (n < ds.all.length && ds.all[n].len <= drawn) n++;
      if (n > shown) for (let i = shown; i < n; i++) dotEls[i]?.classList.add("is-on");
      else for (let i = n; i < shown; i++) dotEls[i]?.classList.remove("is-on");
      shown = n;
      title?.classList.toggle("is-reached", drawn >= closeLen); // the circle has closed round it
      // rings: reached ones stay as outlines; the one for the section you're in is filled, and its title turns orange
      let current = -1;
      ds.rings.forEach((r, i) => drawn >= r.len - 1 && (current = i));
      if (drawn >= ds.top + ds.down) current = ds.rings.length - 1; // the ending: the last section is what you're reading
      ds.rings.forEach((r, i) => {
        ringEls[i]?.classList.toggle("is-on", drawn >= r.len - 1);
        ringEls[i]?.classList.toggle("is-current", i === current);
        labels[i]?.classList.toggle("is-current", i === current);
      });
      const tip = ds.all[n - 1];
      const live = !!tip && drawn > ds.top + 1;
      if (head) {
        head.style.opacity = live && drawn < ds.total - 1 ? "1" : "0";
        if (tip) {
          head.setAttribute("cx", String(tip.x));
          head.setAttribute("cy", String(tip.y));
        }
      }
    };
    // Reach the footer, wait, then the last dot swells into Poky and he drops.
    // The swell is cancelled so the line ends on an ordinary orange dot, not a white ball.
    let summoned = false;
    let waitTimer = 0;
    let formTimer = 0;
    const WAIT = 2200;
    const SWELL = 1100;
    const endDot = () => dotEls[dotEls.length - 1];
    const restoreEndDot = () => {
      const d = endDot();
      if (!d) return;
      d.getAnimations().forEach((a) => a.cancel());
      d.removeAttribute("style");
      d.style.cssText = "";
      d.classList.add("is-on");
    };
    const generate = () => {
      if (summoned || pokyOut()) return;
      summoned = true;
      const end = ds.all[ds.all.length - 1];
      const d = endDot();
      if (!end) return;
      if (reduced || !d) {
        summonPoky(end.x, end.y + dyNow);
        return;
      }
      const pokyR = Math.max(15, (document.querySelector<HTMLElement>(".poky__ball")?.offsetWidth || 30) / 2);
      d.animate(
        [
          { transform: "scale(1)", fill: "var(--signal)", opacity: 0.45 },
          { transform: "scale(2.2)", fill: "#fff", opacity: 1, offset: 0.32 },
          { transform: `scale(${(pokyR / 1.3).toFixed(2)})`, fill: "#fff", opacity: 1 },
        ],
        { duration: SWELL, easing: "cubic-bezier(.22,1,.36,1)", fill: "forwards" },
      );
      formTimer = window.setTimeout(() => {
        summonPoky(end.x, end.y + dyNow);
        restoreEndDot();
      }, SWELL);
    };
    const armSummon = () => {
      if (summoned || pokyOut()) return;
      if (drawn < ds.total - 1) {
        if (waitTimer) (window.clearTimeout(waitTimer), (waitTimer = 0));
        return;
      }
      if (waitTimer) return;
      waitTimer = window.setTimeout(generate, reduced ? 0 : WAIT);
    };
    const onScroll = () => {
      drawn = goal(follow());
      paint();
      armSummon();
    };
    // Poky landing on the line plucks it, as on Home
    const onLineHit = (e: Event) => {
      if (reduced) return;
      const { x, y, k } = (e as CustomEvent<{ x: number; y: number; k: number }>).detail;
      const hitLen = nearestLen(ds.all, x, y - dyNow);
      const side = pluck(ds.all, dotEls, hitLen, k ?? 0.7);
      if (side != null) pluck(ds.rings, ringEls, hitLen, k ?? 0.7, side);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("line-hit", onLineHit);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("line-hit", onLineHit);
      window.clearTimeout(waitTimer);
      window.clearTimeout(formTimer);
      title?.classList.remove("is-reached");
      labels.forEach((l) => l?.classList.remove("is-current"));
    };
  }, [route, dots]);

  if (!route) return null;
  return (
    <>
    {tip && (
      <div className="case-thread__tip" style={{ left: tip.x, top: tip.y }} aria-hidden="true">
        {tip.label}
      </div>
    )}
    <svg ref={svg} className="case-thread" width="100%" height="100%" aria-hidden="true">
      <g className="case-thread__frame">
        <path ref={pathRef} className="case-thread__guide" d={route.d} />
        {dots?.all.map((d, i) => (
          <circle
            key={i}
            className="case-thread__dot"
            cx={d.x.toFixed(1)}
            cy={d.y.toFixed(1)}
            r={1.3}
          />
        ))}
        {dots?.rings.map((r, i) => (
          <circle
            key={`r${i}`}
            className="case-thread__ring"
            cx={r.x}
            cy={r.y}
            r={5}
            onMouseEnter={(e) => {
              const b = (e.currentTarget as SVGCircleElement).getBoundingClientRect();
              setTip({ x: b.left + b.width / 2, y: b.top, label: r.label });
            }}
            onMouseLeave={() => setTip(null)}
            onClick={() => document.getElementById(r.id)?.scrollIntoView({ behavior: "smooth", block: "start" })}
          />
        ))}
        <circle className="case-thread__head" r={3} style={{ opacity: 0 }} />
      </g>
    </svg>
    </>
  );
}
