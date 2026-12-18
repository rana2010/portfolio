import { useEffect, useRef, useState } from "react";
import { DOT_PITCH } from "./grid";
import { nearestLen, pluck } from "./linePluck";
import { roundRoute } from "./roundRoute";

// Handcrafted's line, in the case studies' style: it grows out of the "…" the title trails off with, then a tall, steep
// turn down the middle of the page, between each piece and its story. Each piece has a ring on the line (filled once
// you reach it; click it to go there). Past the last piece it swings down into "See my product work", circles it (the
// title turns white when the circle closes) and runs flat along the footer.
// Desktop only; with reduced motion it is simply drawn. Same classes as the case thread, so Poky can stand on it.

type Pt = { x: number; y: number; len: number };
type Ring = Pt & { id: string };
type Route = { d: string; spineX: number; spineEnd: number; ringTop: number; closeY: number; stops: { y: number; id: string }[] };

const P = DOT_PITCH;
const DESKTOP = "(min-width: 1025px)";
const READ = 0.6; // the line's tip sits this far down the screen while you read

export function CraftThread() {
  const svg = useRef<SVGSVGElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const [route, setRoute] = useState<Route | null>(null);
  const [dots, setDots] = useState<{ all: Pt[]; total: number; top: number; spine: number; ring: [number, number]; rings: Ring[] } | null>(null);
  const lastKey = useRef("");

  // 1) route, in page coordinates
  useEffect(() => {
    let raf = 0;
    const plan = () => {
      raf = 0;
      const head = document.querySelector<HTMLElement>(".craft__title");
      const rows = Array.from(document.querySelectorAll<HTMLElement>(".craft-row"));
      const main = document.querySelector<HTMLElement>("main.craft");
      const title = document.querySelector<HTMLElement>(".ds-next__title");
      const base = document.querySelector<HTMLElement>(".site-footer--case .site-footer__base");
      if (!window.matchMedia(DESKTOP).matches || !head || !rows.length || !main || !title || !base) {
        lastKey.current = "";
        return setRoute(null);
      }
      const sy = window.scrollY;
      const m = main.getBoundingClientRect(), t = title.getBoundingClientRect();
      const last = rows[rows.length - 1].getBoundingClientRect();
      const tTop = t.top + sy, tBottom = t.bottom + sy;
      const floorY = base.getBoundingClientRect().top + sy;

      // it starts where the title trails off: its last character, the ellipsis, carries on as the line
      const text = head.lastChild;
      const end = document.createRange();
      if (text?.nodeType === Node.TEXT_NODE && text.textContent) end.setStart(text, text.textContent.length - 1), end.setEnd(text, text.textContent.length);
      else end.selectNodeContents(head);
      const e = end.getBoundingClientRect();
      const xT = e.right + P * 0.35, yT = e.bottom + sy - e.height * 0.27; // level with the ellipsis dots
      const xS0 = (m.left + m.right) / 2;
      const xK = Math.max(xT + P * 2, xS0 + P * 4), yA = yT + P * 3; // the S that carries it from the title to the middle
      const xS = xS0; // the spine: the middle column between each piece and its story
      const yE = last.bottom + sy + P * 1.5; // just past the last piece
      const GAP = P * 0.8; // how far the spiral steps out, as on Home
      const tI = tTop - P * 0.9, bI = tBottom + P * 0.6; // the circle: top and bottom, with air round the title
      const lI = Math.max(GAP + 10, t.left - P * 1.3), rI = t.right + P * 2; // the circle: left and right
      const xD = Math.min(xS - P * 6, rI + P * 3); // where it comes down into the circle
      const d = roundRoute([
        { x: xT, y: yT }, // out of the title's "…"
        { x: xK, y: yT, r: P * 2, rv: P * 1.5 }, // on past the middle, a soft drop...
        { x: xK, y: yA, r: P * 2, rv: P * 1.5 },
        { x: xS, y: yA, r: P * 2, rv: P * 5 }, // ...and a steep swing back into the middle: an S, like a pen carrying on
        { x: xS, y: yE, r: P * 3, rv: P * 5 }, // down past every piece, then a steep swing back...
        { x: xD, y: yE, r: P * 3, rv: P * 5 }, // ...and down into the top of the circle
        { x: xD, y: tI, r: P * 2 },
        { x: lI, y: tI },
        { x: lI, y: bI },
        { x: rI, y: bI },
        { x: rI, y: tI - GAP }, // up past where it came in, so the circle closes
        { x: lI - GAP, y: tI - GAP }, // a step out, then down onto the floor
        { x: lI - GAP, y: floorY, r: P * 2, rv: P * 5 },
        { x: m.right, y: floorY }, // the footer line
      ]);
      const stops = rows.map((r) => {
        const b = r.getBoundingClientRect();
        return { y: (b.top + b.bottom) / 2 + sy, id: r.id };
      });
      const key = d + stops.map((s) => s.y.toFixed(1)).join();
      if (key === lastKey.current) return;
      lastKey.current = key;
      setRoute({ d, spineX: xS, spineEnd: yE, ringTop: tI, closeY: tI - GAP, stops });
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

  // 2) dots every quarter grid step; the run in from the edge is already drawn; a ring at each piece
  useEffect(() => {
    const path = pathRef.current;
    if (!route || !path) return setDots(null);
    const total = path.getTotalLength(), all: Pt[] = [];
    for (let l = 0; l <= total; l += P / 4) {
      const p = path.getPointAtLength(l);
      all.push({ x: p.x, y: p.y, len: l });
    }
    const onSpine = (d: Pt) => Math.abs(d.x - route.spineX) < 0.6;
    const top = all.find(onSpine)?.len ?? 0; // where the turn into the middle ends
    const spine = [...all].reverse().find(onSpine)?.len ?? total; // where the run down the middle ends
    const rings = route.stops.map((s) => {
      const hit = all.find((d) => d.len >= top && onSpine(d) && d.y >= s.y) ?? all[0];
      return { ...hit, id: s.id };
    });
    const from = all.findIndex((d) => d.len > spine && Math.abs(d.y - route.ringTop) < 1 && d.x < route.spineX - P * 3);
    const to = all.findIndex((d, i) => i > from && Math.abs(d.y - route.closeY) < 1);
    setDots({ all, total, top, spine, ring: [from, to < 0 ? all.length - 1 : to], rings });
  }, [route]);

  // 3) grow with the reader: down the middle, the tip stays level with your eye; after the last piece the rest is
  // drawn over the scroll that's left. The group moves with the page so the line stays on the content.
  useEffect(() => {
    const el = svg.current, ds = dots, rt = route;
    if (!el || !ds || !rt) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const g = el.querySelector<SVGGElement>(".case-thread__frame");
    const dotEls = Array.from(el.querySelectorAll<SVGCircleElement>(".case-thread__dot"));
    const ringEls = Array.from(el.querySelectorAll<SVGCircleElement>(".case-thread__ring"));
    const head = el.querySelector<SVGCircleElement>(".case-thread__head");
    const title = document.querySelector<HTMLElement>(".ds-next__title");
    const closeLen = ds.all[ds.ring[1]]?.len ?? ds.total;
    const spineStart = ds.all.find((d) => d.len >= ds.top);
    let shown = 0, drawn = ds.top;
    const paint = () => {
      let n = 0;
      while (n < ds.all.length && ds.all[n].len <= drawn) n++;
      if (n > shown) for (let i = shown; i < n; i++) dotEls[i]?.classList.add("is-on");
      else for (let i = n; i < shown; i++) dotEls[i]?.classList.remove("is-on");
      shown = n;
      title?.classList.toggle("is-reached", drawn >= closeLen);
      let current = -1;
      ds.rings.forEach((r, i) => drawn >= r.len - 1 && (current = i));
      ds.rings.forEach((r, i) => {
        ringEls[i]?.classList.toggle("is-on", drawn >= r.len - 1);
        ringEls[i]?.classList.toggle("is-current", i === current && drawn < ds.spine);
      });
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
        const eye = y + H * READ;
        if (eye < rt.spineEnd) {
          const at = spineStart && eye <= spineStart.y ? spineStart : ds.all.find((d) => d.len >= ds.top && d.len <= ds.spine && d.y >= eye);
          drawn = Math.max(ds.top, at?.len ?? ds.top);
        } else {
          const from = rt.spineEnd - H * READ; // the scroll at which the tip reached the end of the middle run
          const f = Math.min(1, (y - from) / Math.max(1, max - from));
          drawn = ds.spine + (ds.total - ds.spine) * f;
        }
      }
      paint();
    };
    // Poky landing on the line plucks it, as on Home
    const onLineHit = (e: Event) => {
      if (reduced) return;
      const { x, y, k } = (e as CustomEvent<{ x: number; y: number; k: number }>).detail;
      const hitLen = nearestLen(ds.all, x, y + window.scrollY);
      const side = pluck(ds.all, dotEls, hitLen, k ?? 0.7);
      if (side != null) pluck(ds.rings, ringEls, hitLen, k ?? 0.7, side);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("line-hit", onLineHit);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("line-hit", onLineHit);
      title?.classList.remove("is-reached");
    };
  }, [dots, route]);

  if (!route) return null;
  return (
    <svg ref={svg} className="case-thread" width="100%" height="100%" aria-hidden="true">
      <g className="case-thread__frame">
        <path ref={pathRef} className="case-thread__guide" d={route.d} />
        {dots?.all.map((d, i) => (
          <circle key={i} className="case-thread__dot" cx={d.x.toFixed(1)} cy={d.y.toFixed(1)} r={1.3} />
        ))}
        {dots?.rings.map((r) => (
          <circle
            key={r.id}
            className="case-thread__ring"
            cx={r.x}
            cy={r.y}
            r={5}
            onClick={() => document.getElementById(r.id)?.scrollIntoView({ behavior: "smooth", block: "center" })}
          />
        ))}
        <circle className="case-thread__head" r={3} style={{ opacity: 0 }} />
      </g>
    </svg>
  );
}
