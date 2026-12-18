import { useEffect, useRef, useState } from "react";
import { DOT_PITCH } from "./grid";
import { nearestLen, pluck } from "./linePluck";
import { roundRoute, type V } from "./roundRoute";

// Handcrafted's line, in the case studies' style, threaded under the pieces: it comes out from under the middle of
// Queen Falling's bottom edge, runs under its label and slips in under the Color Wheel, comes out below it and slips
// under Kemet, comes out below that and goes down into "See my product work", circles it (the title turns white when
// the circle closes) and runs flat along the footer. It grows as you scroll. Each piece has a ring just where the line
// comes out from under it (filled once you reach it; click it to go there). Desktop only; with reduced motion it is
// simply drawn. Same classes as the case thread, so Poky can stand on it.

type Pt = { x: number; y: number; len: number };
type Ring = Pt & { id: string };
type Box = { top: number; bottom: number; left: number; right: number };
type Route = { d: string; ringTop: number; closeY: number; labels: { x: number; y: number; id: string }[]; pieces: Box[] };

const P = DOT_PITCH;
const DESKTOP = "(min-width: 1025px)";
const READ = 0.6; // the line's tip sits this far down the screen while you read

export function CraftThread() {
  const svg = useRef<SVGSVGElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const [route, setRoute] = useState<Route | null>(null);
  const [dots, setDots] = useState<{ all: Pt[]; total: number; top: number; at: number[]; ring: [number, number]; rings: Ring[] } | null>(null);
  const lastKey = useRef("");

  // 1) route, in page coordinates, round the pieces as they hang
  useEffect(() => {
    let raf = 0;
    const plan = () => {
      raf = 0;
      const rows = Array.from(document.querySelectorAll<HTMLElement>(".craft-row"));
      const frames = rows.map((r) => r.querySelector<HTMLElement>(".craft-row__frame"));
      const texts = rows.map((r) => r.querySelector<HTMLElement>(".craft-row__text"));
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
      const labels = texts.map((el, i) => {
        const b = el ? box(el) : box(frames[i]!);
        return { x: (b.left + b.right) / 2, y: (b.top + b.bottom) / 2, id: rows[i].id };
      });
      const key = d + labels.map((l) => `${l.x.toFixed(0)},${l.y.toFixed(0)}`).join();
      if (key === lastKey.current) return;
      lastKey.current = key;
      setRoute({ d, ringTop: tI, closeY: tI - GAP, labels, pieces: [q, w, k] });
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

  // 2) dots every quarter grid step, from the first one under Queen Falling; a ring by each label.
  // "at" is where on the page each dot is reached: going down counts in full, going across or back up counts less,
  // so the line keeps moving along a sideways run instead of jumping it.
  useEffect(() => {
    const path = pathRef.current;
    if (!route || !path) return setDots(null);
    const total = path.getTotalLength(), all: Pt[] = [];
    for (let l = 0; l <= total; l += P / 4) {
      const p = path.getPointAtLength(l);
      all.push({ x: p.x, y: p.y, len: l });
    }
    const at: number[] = [];
    let low = all[0]?.y ?? 0;
    all.forEach((d, i) => {
      if (!i) return at.push(d.y);
      const down = Math.max(0, d.y - low);
      low = Math.max(low, d.y);
      at.push(at[i - 1] + down + 0.4 * (P / 4 - down));
    });
    const top = 0; // it grows from its first dot, under Queen Falling
    const hidden = (d: Pt) => route.pieces.some((b) => d.x > b.left && d.x < b.right && d.y > b.top && d.y < b.bottom);
    const seen = all.filter((d) => !hidden(d)); // rings only where the line shows
    // a ring just where the line comes out from under each piece
    const marks = route.pieces.map((b, i) => ({ x: (b.left + b.right) / 2, y: b.bottom + P, id: route.labels[i].id }));
    const rings = marks.map((l) => {
      const hit = seen.reduce((best, d) => (Math.hypot(d.x - l.x, d.y - l.y) < Math.hypot(best.x - l.x, best.y - l.y) ? d : best), seen[0]);
      return { ...hit, id: l.id };
    });
    const from = all.findIndex((d) => Math.abs(d.y - route.ringTop) < 1 && d.len > rings[rings.length - 1].len);
    const to = all.findIndex((d, i) => i > from && Math.abs(d.y - route.closeY) < 1);
    setDots({ all, total, top, at, ring: [from, to < 0 ? all.length - 1 : to], rings });
  }, [route]);

  // 3) grow with the reader; the group moves with the page so the line stays on the wall
  useEffect(() => {
    const el = svg.current, ds = dots;
    if (!el || !ds) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const g = el.querySelector<SVGGElement>(".case-thread__frame");
    const dotEls = Array.from(el.querySelectorAll<SVGCircleElement>(".case-thread__dot"));
    const ringEls = Array.from(el.querySelectorAll<SVGCircleElement>(".case-thread__ring"));
    const head = el.querySelector<SVGCircleElement>(".case-thread__head");
    const title = document.querySelector<HTMLElement>(".ds-next__title");
    const closeLen = ds.all[ds.ring[1]]?.len ?? ds.total;
    const lastRing = ds.rings[ds.rings.length - 1]?.len ?? ds.total;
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
        ringEls[i]?.classList.toggle("is-current", i === current && drawn < lastRing + P * 12);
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
        // the reading point, stretched so the last of the line is drawn by the bottom of the page
        const end = ds.at[ds.at.length - 1], eyeMax = max + H * READ;
        const eye = y + H * READ + Math.max(0, end - eyeMax) * (y / Math.max(1, max));
        let i = 0;
        while (i < ds.at.length - 1 && ds.at[i + 1] <= eye) i++;
        drawn = Math.max(ds.top, ds.all[i].len);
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
  }, [dots]);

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
