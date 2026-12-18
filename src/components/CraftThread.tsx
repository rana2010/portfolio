import { useEffect, useRef, useState } from "react";
import { DOT_PITCH } from "./grid";
import { nearestLen, pluck } from "./linePluck";
import { roundRoute } from "./roundRoute";

// Handcrafted's line, in the case studies' style: in from the edge of the screen above the title, along past it, round
// the corner and down the margin beside the pieces as you scroll, then under them it turns in and circles
// "See my product work" (the title turns white when the circle closes) before running flat along the footer.
// Desktop only; with reduced motion it is simply drawn. Same dot classes as the case thread, so Poky can stand on it.

type Pt = { x: number; y: number; len: number };
type Route = { d: string; ringTop: number; closeY: number; turnX: number };

const P = DOT_PITCH;
const DESKTOP = "(min-width: 1025px)";

export function CraftThread() {
  const svg = useRef<SVGSVGElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const [route, setRoute] = useState<Route | null>(null);
  const [dots, setDots] = useState<{ all: Pt[]; total: number; top: number; ring: [number, number] } | null>(null);
  const lastKey = useRef("");

  // 1) route, in page coordinates
  useEffect(() => {
    let raf = 0;
    const plan = () => {
      raf = 0;
      const head = document.querySelector<HTMLElement>(".craft__title");
      const gallery = document.querySelector<HTMLElement>(".gallery");
      const main = document.querySelector<HTMLElement>("main.craft");
      const title = document.querySelector<HTMLElement>(".ds-next__title");
      const base = document.querySelector<HTMLElement>(".site-footer--case .site-footer__base");
      if (!window.matchMedia(DESKTOP).matches || !head || !gallery || !main || !title || !base) {
        lastKey.current = "";
        return setRoute(null);
      }
      const sy = window.scrollY;
      const page = (r: DOMRect) => ({ top: r.top + sy, bottom: r.bottom + sy, left: r.left, right: r.right });
      const h = page(head.getBoundingClientRect()), g = page(gallery.getBoundingClientRect());
      const m = main.getBoundingClientRect(), t = page(title.getBoundingClientRect());
      const floorY = base.getBoundingClientRect().top + sy;

      const yT = h.top - P * 1.2; // above the title
      const xR = (m.right + window.innerWidth) / 2; // the page margin beside the pieces
      const yG = g.bottom + P * 0.5; // under the pieces
      const GAP = P * 0.8; // how far the spiral steps out, as on Home
      const tI = t.top - P * 0.9, bI = t.bottom + P * 0.6; // the circle: top and bottom, with air round the title
      const lI = Math.max(GAP + 10, t.left - P * 1.3), rI = t.right + P * 2; // the circle: left and right
      const xD = Math.min(xR - P * 4, rI + P * 3); // where it steps down into the circle
      const d = roundRoute([
        { x: -4, y: yT }, // in from the edge of the screen
        { x: xR, y: yT, r: P * 2.5 }, // round the corner into the margin
        { x: xR, y: yG, r: P * 2.5 }, // down beside the pieces, round under them
        { x: xD, y: yG, r: P * 1.5 }, // back in, then a small step down
        { x: xD, y: tI, r: P * 1.5 }, // into the top of the circle
        { x: lI, y: tI },
        { x: lI, y: bI },
        { x: rI, y: bI },
        { x: rI, y: tI - GAP }, // up past where it came in, so the circle closes
        { x: lI - GAP, y: tI - GAP }, // a step out, then down onto the floor
        { x: lI - GAP, y: floorY, r: P * 6 },
        { x: m.right, y: floorY }, // the footer line
      ]);
      if (d === lastKey.current) return;
      lastKey.current = d;
      setRoute({ d, ringTop: tI, closeY: tI - GAP, turnX: xR });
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

  // 2) dots every quarter grid step; the run in to the first corner is already drawn
  useEffect(() => {
    const path = pathRef.current;
    if (!route || !path) return setDots(null);
    const total = path.getTotalLength(), all: Pt[] = [];
    for (let l = 0; l <= total; l += P / 4) {
      const p = path.getPointAtLength(l);
      all.push({ x: p.x, y: p.y, len: l });
    }
    const top = all.find((d) => Math.abs(d.x - route.turnX) < 0.6)?.len ?? 0;
    const from = all.findIndex((d) => d.len > top && Math.abs(d.y - route.ringTop) < 1 && d.x < route.turnX - P * 3);
    const to = all.findIndex((d, i) => i > from && Math.abs(d.y - route.closeY) < 1);
    setDots({ all, total, top, ring: [from, to < 0 ? all.length - 1 : to] });
  }, [route]);

  // 3) grow with the scroll; the group moves with the page so the line stays on the content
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
      const y = window.scrollY, max = document.documentElement.scrollHeight - window.innerHeight;
      g?.setAttribute("transform", `translate(0 ${-y})`);
      const f = reduced || max <= 4 ? 1 : Math.min(1, y / (max - 4));
      drawn = ds.top + (ds.total - ds.top) * f;
      paint();
    };
    // Poky landing on the line plucks it, as on Home
    const onLineHit = (e: Event) => {
      if (reduced) return;
      const { x, y, k } = (e as CustomEvent<{ x: number; y: number; k: number }>).detail;
      pluck(ds.all, dotEls, nearestLen(ds.all, x, y + window.scrollY), k ?? 0.7);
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
