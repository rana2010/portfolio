import { useEffect, useRef, useState } from "react";
import { pathSampler } from "./pathSampler";
import { DOT_PITCH } from "./grid";
import { nearestLen, pluck } from "./linePluck";
import { roundRoute, type V } from "./roundRoute";

// Handcrafted's line, in the case studies' style, threaded under the pieces: it comes out from under the middle of
// Queen Falling's bottom edge, runs under its label and slips in under the Color Wheel, comes out below it and slips
// under Kemet, comes out below that and goes down into "See my product work", circles it (the title turns white when
// the circle closes) and runs flat along the footer. It grows as you scroll, with no rings on it.
// Desktop only; with reduced motion it is
// simply drawn. Same classes as the case thread, so Poky can stand on it.

type Pt = { x: number; y: number; len: number };
type Route = { d: string; ringTop: number; closeY: number };

const P = DOT_PITCH;
const DESKTOP = "(min-width: 1025px)";
const READ = 0.7; // the line's tip sits this far down the screen

export function CraftThread() {
  const svg = useRef<SVGSVGElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const [route, setRoute] = useState<Route | null>(null);
  const [dots, setDots] = useState<{ all: Pt[]; total: number; top: number; at: number[]; ring: [number, number] } | null>(null);
  const lastKey = useRef("");

  // 1) route, in page coordinates, round the pieces as they hang
  useEffect(() => {
    let raf = 0;
    const plan = () => {
      raf = 0;
      const rows = Array.from(document.querySelectorAll<HTMLElement>(".craft-row"));
      const frames = rows.map((r) => r.querySelector<HTMLElement>(".craft-row__frame"));
      const main = document.querySelector<HTMLElement>("main.craft");
      const title = document.querySelector<HTMLElement>(".ds-next__title");
      const base = document.querySelector<HTMLElement>(".site-footer--case .site-footer__base");
      if (!window.matchMedia(DESKTOP).matches || rows.length !== 3 || frames.some((f) => !f) || !main || !title || !base) {
        lastKey.current = "";
        return setRoute(null);
      }
      const sy = window.scrollY;
      const box = (el: Element) => {
        const b = el.getBoundingClientRect();
        return { top: b.top + sy, bottom: b.bottom + sy, left: b.left, right: b.right };
      };
      const [q, w, k] = frames.map((f) => box(f!)); // Queen Falling, the Color Wheel, Kemet
      const m = main.getBoundingClientRect(), t = box(title);
      const floorY = base.getBoundingClientRect().top + sy;

      const GAP = P * 0.8; // how far the spiral steps out, as on Home
      const tI = t.top - P * 0.9, bI = t.bottom + P * 0.6; // the circle: top and bottom, with air round the title
      const lI = Math.max(GAP + 10, t.left - P * 1.3), rI = t.right + P * 2; // the circle: left and right
      const xD = Math.min((k.left + k.right) / 2 - P * 4, rI + P * 3); // where it comes down into the circle
      // the line passes underneath each piece (the pieces sit above it), so it seems to come out from under one and
      // slip under the next
      const cx = (b: { left: number; right: number }) => (b.left + b.right) / 2;
      const y1 = (q.bottom + w.top) / 2, y2 = (w.bottom + k.top) / 2, y3 = k.bottom + P * 2;
      const pts: V[] = [
        { x: cx(q), y: (q.top + q.bottom) / 2 }, // hidden under Queen Falling...
        { x: cx(q), y: y1, r: P * 2, rv: P * 2 }, // ...out from the middle of its bottom edge
        { x: cx(w), y: y1, r: P * 2, rv: P * 2 }, // across, under its label, and in under the Color Wheel
        { x: cx(w), y: y2, r: P * 2, rv: P * 2 }, // out from under it
        { x: cx(k), y: y2, r: P * 2, rv: P * 2 }, // and in under Kemet
        { x: cx(k), y: y3, r: P * 2, rv: P * 2 }, // out from under it
        { x: xD, y: y3, r: P * 2, rv: P * 3 }, // then down
        { x: xD, y: tI, r: P * 2 }, // into the top of the circle
        { x: lI, y: tI },
        { x: lI, y: bI },
        { x: rI, y: bI },
        { x: rI, y: tI - GAP }, // up past where it came in, so the circle closes
        { x: lI - GAP, y: tI - GAP }, // a step out, then down onto the floor
        { x: lI - GAP, y: floorY, r: P * 2, rv: P * 5 },
        { x: m.right, y: floorY }, // the footer line
      ];
      const d = roundRoute(pts);
      if (d === lastKey.current) return;
      lastKey.current = d;
      setRoute({ d, ringTop: tI, closeY: tI - GAP });
    };
    const again = () => {
      if (!raf) raf = requestAnimationFrame(plan);
    };
    plan();
    const ro = new ResizeObserver(again);
    ro.observe(document.body);
    window.addEventListener("resize", again);
    const late = window.setTimeout(again, 900); // images and fonts settle
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", again);
      window.clearTimeout(late);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // 2) dots every quarter grid step, from the first one under Queen Falling.
    useEffect(() => {
    const path = pathRef.current;
    if (!route || !path) return setDots(null);
    const line = pathSampler(path), total = line.total, all: Pt[] = [];
    for (let l = 0; l <= total; l += P / 4) {
      const p = line.at(l);
      all.push({ x: p.x, y: p.y, len: l });
    }
    // "at": the page height at which each dot is drawn. Going down, the tip stays level with the reading line, so it
    // moves exactly as fast as you scroll (also while it's out of sight under a piece); a run across or back up is
    // spread over a short scroll instead of appearing all at once, then the line catches up with the page again.
    const at: number[] = [];
    all.forEach((d, i) => {
      if (!i) return at.push(d.y);
      const prev = all[i - 1], dy = d.y - prev.y;
      // a sideways or upward step costs half its length; a downward one catches back up with the page
      at.push(Math.max(at[i - 1] + 0.5 * (Math.abs(d.x - prev.x) + (dy < 0 ? -dy : 0)), dy > 0 ? d.y : -Infinity));
    });
    const top = 0; // it grows from its first dot, under Queen Falling
    const from = all.findIndex((d) => Math.abs(d.y - route.ringTop) < 1 && d.len > total * 0.5);
    const to = all.findIndex((d, i) => i > from && Math.abs(d.y - route.closeY) < 1);
    setDots({ all, total, top, at, ring: [from, to < 0 ? all.length - 1 : to] });
  }, [route]);

  // 3) grow with the reader; the group moves with the page so the line stays on the wall
  useEffect(() => {
    const el = svg.current, ds = dots;
    if (!el || !ds) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const g = el.querySelector<SVGGElement>(".case-thread__frame");
    const dotEls = Array.from(el.querySelectorAll<SVGCircleElement>(".case-thread__dot"));
    const head = el.querySelector<SVGCircleElement>(".case-thread__head");
    const title = document.querySelector<HTMLElement>(".ds-next__title");
    const closeLen = ds.all[ds.ring[1]]?.len ?? ds.total;
    let shown = 0, drawn = ds.top;
    const paint = () => {
      let n = 0;
      while (n < ds.all.length && ds.all[n].len <= drawn) n++;
      if (n > shown) for (let i = shown; i < n; i++) dotEls[i]?.classList.add("is-on");
      else for (let i = n; i < shown; i++) dotEls[i]?.classList.remove("is-on");
      shown = n;
      title?.classList.toggle("is-reached", drawn >= closeLen);
      const tip = ds.all[n - 1];
      if (head && tip) {
        head.style.opacity = drawn > ds.top + 1 && drawn < ds.total - 1 ? "1" : "0";
        head.setAttribute("cx", String(tip.x));
        head.setAttribute("cy", String(tip.y));
      }
    };
    const onScroll = () => {
      const y = window.scrollY, H = window.innerHeight, max = document.documentElement.scrollHeight - H;
      g?.setAttribute("transform", `translate(0 ${-y})`);
      if (reduced || y >= max - 4) drawn = ds.total;
      else {
        // the reading line, 70% down the screen. What is left once you reach the end of the pieces (the loop round
        // "See my product work" and the floor) is drawn over the last bit of scroll, so it ends with the page.
        const last = ds.at[ds.at.length - 1], excess = Math.max(0, last - (max + H * READ));
        const ramp = Math.min(1, Math.max(0, (y - (max - H * 0.4)) / (H * 0.4)));
        const want = y + H * READ + excess * ramp;
        let i = 0;
        while (i < ds.at.length - 1 && ds.at[i + 1] <= want) i++;
        drawn = ds.at[0] <= want ? ds.all[i].len : 0;
      }
      paint();
    };
    // Poky landing on the line plucks it, as on Home
    const onLineHit = (e: Event) => {
      if (reduced) return;
      const { x, y, k } = (e as CustomEvent<{ x: number; y: number; k: number }>).detail;
      const hitLen = nearestLen(ds.all, x, y + window.scrollY);
      pluck(ds.all, dotEls, hitLen, k ?? 0.7);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("line-hit", onLineHit);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("line-hit", onLineHit);
      title?.classList.remove("is-reached");
    };
  }, [dots]);

  if (!route) return null;
  return (
    <svg ref={svg} className="case-thread" width="100%" height="100%" aria-hidden="true">
      <g className="case-thread__frame">
        <path ref={pathRef} className="case-thread__guide" d={route.d} />
        {dots?.all.map((d, i) => (
          <circle key={i} className="case-thread__dot" cx={d.x.toFixed(1)} cy={d.y.toFixed(1)} r={1.3} />
        ))}
        <circle className="case-thread__head" r={3} style={{ opacity: 0 }} />
      </g>
    </svg>
  );
}
