import { useEffect, useRef, useState } from "react";
import { DOT_PITCH } from "./grid";
import { pokyOut } from "./poky/summon";
import { nearestLen, pluck } from "./linePluck";
import { fired, INTRO_LINE, onIntro } from "./heroIntro";

/* Home page reading thread (route from Rana's sketch). A quiet dotted line, drawn by your scroll, that runs
   underneath the content as one clean meander: level runs across the page joined by round turns at the edges.
   It comes in from the very top, turns under the nav, rounds the headline on the left, drops straight through
   the project rings, rounds About and Career, runs along How I work through each step, comes back over
   "Let's connect", circles "Email, LinkedIn / Say hi!" twice and lands on the footer, where it runs straight: the floor the chat ball
   plays on. It eats the background dots it passes over. Once the ball has played (playBall.ts), scrolling
   back up brings Pac-Man to the tip, eating the line as it goes. On desktop, content stays faint until the line gets
   to it. Phones (≤ 640px): the same thread, fitted to the screen, text not hidden. Reduced motion: drawn in full. */

type Pt = { x: number; y: number };
type Route = { d: string; floorY: number; laneY: number; intro: Pt; straight: number; ox: number; oy: number; rings: Pt[]; stations: Pt[] };
type Marks = {
  total: number;
  dots: { x: number; y: number; len: number }[];
  eaten: { x: number; y: number; len: number }[];
  rings: { x: number; y: number; len: number }[];
  stations: { x: number; y: number; len: number }[];
  samples: { len: number; x: number; y: number; at: number }[];
  introAt: number;
  introLen: number;
  introFrom: number; // first on-screen length: the zip starts here, not above the viewport
};
const PHONE = 640;
const EAT_RADIUS = 10;
const PAC_R = 13;
const STATION_R = 4;
const viewH = () => window.visualViewport?.height ?? window.innerHeight;
const viewY = () => window.visualViewport?.pageTop ?? window.scrollY;
const INTRO_MS = 140; // on-screen only, linear: off-screen prefix is drawn instantly
const FOLLOW_LAZY = 3.2; // coast after the wheel slows
const FOLLOW_FAST = 16; // keep up with a fast flick
const DOT_STEP = () => DOT_PITCH / 4;

function nearestOnPath(path: SVGPathElement, pt: Pt, searchTo: number) {
  let bestL = 0;
  let bestY = pt.y;
  let best = Infinity;
  for (let l = 0; l <= searchTo; l += 10) {
    const p = path.getPointAtLength(l);
    const d = (p.x - pt.x) ** 2 + (p.y - pt.y) ** 2;
    if (d < best) (best = d), (bestL = l), (bestY = p.y);
  }
  const lo = Math.max(0, bestL - 20);
  const hi = Math.min(searchTo, bestL + 20);
  for (let l = lo; l <= hi; l += 2) {
    const p = path.getPointAtLength(l);
    const d = (p.x - pt.x) ** 2 + (p.y - pt.y) ** 2;
    if (d < best) (best = d), (bestL = l), (bestY = p.y);
  }
  return { len: bestL, at: bestY };
}

function dotsUntil(path: SVGPathElement, until: number, stations: Pt[]) {
  const step = DOT_STEP();
  const dots: Marks["dots"] = [];
  let introFrom = 0;
  for (let l = 0; l <= until; l += step) {
    const p = path.getPointAtLength(l);
    if (stations.some((st) => Math.hypot(st.x - p.x, st.y - p.y) < 10)) continue;
    dots.push({ x: p.x, y: p.y, len: l });
    if (!introFrom && p.y >= 0) introFrom = l;
  }
  return { dots, introFrom };
}

function sampleRest(path: SVGPathElement, route: Route, intro: Pick<Marks, "introAt" | "introLen" | "introFrom">): Marks {
  const P = DOT_PITCH;
  const total = path.getTotalLength();
  const samples: Marks["samples"] = [];
  const dots: Marks["dots"] = [];
  const eatenMap = new Map<number, { x: number; y: number; len: number }>();
  const step = DOT_STEP();
  for (let l = 0; l <= total; l += 6) {
    const p = path.getPointAtLength(l);
    samples.push({ len: l, x: p.x, y: p.y, at: 0 });
    const c = Math.round((p.x - route.ox) / P),
      r = Math.round((p.y - route.oy) / P);
    const gx = route.ox + c * P,
      gy = route.oy + r * P;
    const key = r * 100000 + c;
    if (Math.hypot(gx - p.x, gy - p.y) <= EAT_RADIUS && !eatenMap.has(key)) eatenMap.set(key, { x: gx, y: gy, len: l });
  }
  for (let l = 0; l <= total; l += step) {
    const p = path.getPointAtLength(l);
    if (route.stations.some((st) => Math.hypot(st.x - p.x, st.y - p.y) < 10)) continue;
    dots.push({ x: p.x, y: p.y, len: l });
  }
  const floorLen = Math.max(0, total - route.straight);
  const body = samples.filter((q) => q.len <= floorLen);
  const y0 = body[0].y,
    yEnd = body[body.length - 1].y;
  body.forEach((q) => (q.at = floorLen ? 0.5 * q.y + 0.5 * (y0 + (q.len / floorLen) * (yEnd - y0)) : y0));
  const y1 = body[body.length - 1].at;
  samples.forEach((q) => q.len > floorLen && (q.at = y1));
  const at = (pts: Pt[]) =>
    pts.map((pt) => {
      let best = samples[0];
      for (const q of samples) if (Math.hypot(q.x - pt.x, q.y - pt.y) < Math.hypot(best.x - pt.x, best.y - pt.y)) best = q;
      return { x: best.x, y: best.y, len: best.len };
    });
  return {
    total,
    dots,
    eaten: Array.from(eatenMap.values()).sort((a, b) => a.len - b.len),
    rings: at(route.rings),
    stations: route.stations.map((pt) => {
      let best = samples[0];
      for (const q of samples) if (Math.hypot(q.x - pt.x, q.y - pt.y) < Math.hypot(best.x - pt.x, best.y - pt.y)) best = q;
      return { x: pt.x, y: best.y, len: best.len };
    }),
    samples,
    introAt: intro.introAt,
    introLen: intro.introLen,
    introFrom: intro.introFrom,
  };
}
// the blocks that appear as the line reaches them: everything after the hero, and the footer
const REVEAL = "main > :not(.home-hero) :is(h2, h3, p, li), .site-footer--hi > *";

export function ReadingPath() {
  const [route, setRoute] = useState<Route | null>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const drawnRef = useRef<number | null>(null); // how much of the line is drawn, kept across relayouts
  const introClock = useRef<number | null>(null); // first intro start; survives route rebuilds so the zip never restarts
  const readerMoved = useRef(false); // arriving at #work, the line is drawn to where you land until you scroll yourself
  const [marks, setMarks] = useState<Marks | null>(null);

  // 1) design the route from where things sit on the page
  useEffect(() => {
    const main = document.querySelector<HTMLElement>("main");
    const base = document.querySelector<HTMLElement>(".site-footer__base");
    if (!main || !base) return;
    document.documentElement.classList.add("has-reading-path");

    const build = () => {
      const P = DOT_PITCH;
      const sy = window.scrollY;
      const W = document.documentElement.clientWidth;
      const mainR = main.getBoundingClientRect();
      const ox = ((mainR.left % P) + P) % P;
      const oy = (((window.innerHeight / 2) % P) + P) % P;
      const gx = (x: number) => ox + Math.round((x - ox) / P) * P; // nearest grid column (page coords)
      const gy = (y: number) => oy + Math.round((y - oy) / P) * P; // nearest grid row (page coords)
      const box = (el: Element | null) => {
        const r = el?.getBoundingClientRect();
        return r ? { l: r.left, r: r.right, t: r.top + sy, b: r.bottom + sy, cx: r.left + r.width / 2, cy: r.top + sy + r.height / 2 } : null;
      };
      const $ = (sel: string) => box(document.querySelector(sel));
      const fadeY = (el: Element | null) => {
        if (!el) return 0;
        const t = getComputedStyle(el).transform;
        if (!t || t === "none") return 0;
        try { return new DOMMatrix(t).f; } catch { return 0; }
      };
      const unfade = (el: Element | null, b: NonNullable<ReturnType<typeof box>>) => {
        const dy = fadeY(el);
        return dy ? { ...b, t: b.t - dy, b: b.b - dy, cy: b.cy - dy } : b;
      };

      const baseB = unfade(base, box(base)!);
      const floorY = gy(baseB.t);
      const floorR = gx(mainR.right);
      const phone = W <= PHONE;
      const slim = W <= 1100; // phone + iPad: keep turns on-screen and scaled to the width
      document.documentElement.classList.toggle("has-reading-reveal", !phone && !window.matchMedia("(prefers-reduced-motion: reduce)").matches);

      const L = mainR.left, Wm = mainR.width;
      const all = (sel: string) => Array.from(document.querySelectorAll(sel)).map(box).filter(Boolean) as NonNullable<ReturnType<typeof box>>[];
      const sub = $(".home-hero__sub");
      const arrows = all(".work-list__arrow");
      const lastRow = all(".work-list li").pop();
      const label = $(".home-hero__label");
      const para = $(".home-about__big");
      const careerList = $(".home-career");
      // where the next block starts, so each run of the line sits halfway between two blocks
      const topOf = (el: Element | null | undefined) => { const b = box(el ?? null); return b ? unfade(el!, b).t : null; };
      const aboutTop = topOf(document.querySelector(".home-about__big"));
      const careerTop = topOf(document.querySelector(".home-career"));
      const eduTop = topOf(document.querySelector(".home-edu"));
      const flowLabelEl = document.querySelector(".home-flow-wrap")?.previousElementSibling ?? null;
      const flowLabelRaw = box(flowLabelEl);
      const flowLabel = flowLabelRaw ? unfade(flowLabelEl, flowLabelRaw) : null;
      const steps = all(".home-flow li");
      const stepNames = Array.from(document.querySelectorAll(".home-flow__step"))
        .map((el) => {
          const b = box(el);
          return b ? unfade(el, b) : null;
        })
        .filter(Boolean) as NonNullable<ReturnType<typeof box>>[];
      const connectEl = document.querySelector(".site-footer__links");
      const connectRaw = box(connectEl);
      const connect = connectRaw ? unfade(connectEl, connectRaw) : null;
      const hiEl = document.querySelector(".hi__big");
      const hiWords = document.createRange(); // the words "Say hi!", not their full-width block
      if (hiEl) hiWords.selectNodeContents(hiEl);
      const hiRaw = hiEl ? box({ getBoundingClientRect: () => hiWords.getBoundingClientRect() } as Element) : null;
      const hi = hiRaw ? unfade(hiEl, hiRaw) : null;
      if (!label || !sub || !lastRow || !arrows.length || !para) return;
      if (!careerList || !flowLabel || !steps.length || !stepNames.length || !connect || !hi) return;
      if (aboutTop == null || careerTop == null || eduTop == null) return;

      const mid = (a: number, b: number) => (a + b) / 2;
      const turn = Math.min(P * (slim ? 6 : 12), Math.max(P * (slim ? 3.2 : 5), W * (slim ? 0.14 : 0.2))); // smaller corners on phone/iPad so the curve stays off the type
      // Horizontal run above the kicker. Step up a grid row until Pac-Man's mouth has air
      // above the words (the sprite sits on the line and is painted over the type).
      const pacR = viewH() < 900 && W <= PHONE ? 11 : PAC_R;
      let heroRunY = gy(label.t - P * 5 - pacR);
      while (heroRunY + pacR + P > label.t) heroRunY -= P;
      // hugging the content's left edge. On a phone the grid column lands right on the text edge, so the line
      // sits halfway into the margin instead (off the grid) and never touches the first letters
      const edgeL = phone ? Math.round(L * 0.45) : gx(Math.max(P * 0.5, L - (slim ? 0 : P)));
      const overL = slim ? edgeL : gx(L + P * 0.5); // on a narrow page stay in the gutter, not through the type
      const eduX = edgeL; // the curve round Education swings wide, out to the left edge of the content
      const hugR = slim ? gx(W - P * 0.4) : gx(Math.min(W - P * 0.5, L + Wm + P)); // hugging the content's right edge
      const edgeR = slim ? gx(W - P * 0.45) : gx(W + P * 3); // desktop swings past the screen; phone/iPad keep the tip on-screen
      const ringX = phone ? gx(W - P * 0.55) : gx(Math.min(arrows[0].cx - P * 2, W - P * 0.8)); // near the right edge, a little in from where the arrows were
      const rings: Pt[] = arrows.map((a) => ({ x: ringX, y: a.cy }));
      const wordTop = Math.min(...stepNames.map((st) => st.t));
      const laneY = mid(flowLabel.b, wordTop); // halfway between the stamp and the step names
      const EDU_R = Math.min(P * 12, W * (slim ? 0.28 : 1)); // size of the curve round Education
      // the lower half of that curve lands on the line just before the first step, so every step sits on the line
      const EDU_R_LOW = Math.min(EDU_R, Math.max(P * 3, Math.min(...steps.map((st) => st.l)) - eduX - P * 0.5));
      // station sits on the line, directly above the first letter (left of the circle = left of the word)
      const stations: Pt[] = stepNames
        .filter((st) => st.l >= eduX + EDU_R_LOW - P * 0.5)
        .map((st) => ({ x: st.l + STATION_R, y: laneY }));

      // "Email, LinkedIn / Say hi!": two circles round just those two, spiralling outwards, then off the left
      // edge and round onto the floor. The incoming run is the top of the first circle.
      const GAP = P * (slim ? 0.55 : 0.8);
      const tI = gy(connect.t - P * (slim ? 0.5 : 0.8)), bI = hi.b + P * (slim ? 0.15 : 0.25); // inner circle: top, bottom
      const lI = gx(Math.min(connect.l, hi.l) - (slim ? P * 0.5 : P)), rI = gx(hi.r + (slim ? P * 0.8 : P * 1.5)); // inner circle: left, right
      const sayHi: Pt[] = [{ x: edgeR, y: tI }];
      if (phone) {
        // one wrap around Email / Say hi — the two desktop spirals would fill a phone screen
        sayHi.push({ x: lI, y: tI }, { x: lI, y: floorY });
      } else {
        for (let k = 0; k < 2; k++) {
          const g = GAP * k;
          sayHi.push(
            { x: lI - g, y: tI - g },
            { x: lI - g, y: bI + g },
            { x: rI + g, y: bI + g },
            { x: rI + g, y: tI - g - GAP },
          );
        }
        sayHi.push({ x: lI - GAP * 2, y: tI - GAP * 2 });
      }

      // the route: level runs across the page joined by round turns at the edges. Corners are listed here;
      // "through" points keep the line straight (the drop through the rings).
      type V = Pt & { through?: boolean; r?: number }; // r: turn size
      // on the web the line is the signature's ink carrying on: it leaves the nav signature's last stroke, drops just
      // below the nav and runs right (clear of the nav links) before turning down to the hero. Phones: from the top.
      const sig = phone ? null : document.querySelector(".site-nav__sig")?.getBoundingClientRect();
      const navB = (document.querySelector(".site-nav")?.getBoundingClientRect().bottom ?? 64) + sy;
      const tail = sig && sig.width ? { x: sig.left + sig.width * (1135 / 1142), y: sig.top + sy + sig.height * (330 / 489) } : null;
      const start: V[] = tail
        ? [
            { x: tail.x, y: tail.y },
            { x: gx(tail.x + P * 2), y: tail.y, r: P },
            { x: gx(tail.x + P * 2), y: gy(navB + P * 0.6), r: P },
            { x: gx(L + Wm * 0.85), y: gy(navB + P * 0.6) },
          ]
        : [{ x: gx(L + Wm * 0.85), y: -P * 2 }]; // from the very top of the page
      const route: V[] = [
        ...start,
        { x: gx(L + Wm * 0.85), y: heroRunY }, // turning left above the hero text, clear of the label
        { x: edgeL, y: heroRunY }, // hugging the headline round its left
        { x: edgeL, y: gy(sub.b + P * (phone ? 2.4 : slim ? 1.6 : 1.2)) },
        { x: ringX, y: gy(sub.b + P * (phone ? 2.4 : slim ? 1.6 : 1.2)), r: turn }, // just under it; extra air on a phone so the turn misses the headline
        ...rings.map((r) => ({ ...r, through: true })), // straight down through every ring
        { x: ringX, y: gy(mid(lastRow.b, aboutTop)), r: turn }, // halfway between the projects and About, back across
        { x: overL, y: gy(mid(lastRow.b, aboutTop)) },
        { x: overL, y: gy(mid(para.b, careerTop)) }, // halfway between the statement and Career
        { x: hugR, y: gy(mid(para.b, careerTop)) },
        { x: hugR, y: gy(mid(careerList.b, eduTop)) }, // halfway between Career and Education
        // round Education: one wide, smooth curve out to the left that rolls onto the line before Research
        { x: eduX, y: gy(mid(careerList.b, eduTop)), r: EDU_R },
        { x: eduX, y: laneY, r: EDU_R_LOW },
        { x: edgeR, y: laneY },
        ...sayHi, // two circles round "Email, LinkedIn / Say hi!", then off the left edge onto the floor
        ...(phone ? [] : [{ x: lI - GAP * 2, y: floorY }]),
        { x: floorR, y: floorY },
      ];

      // Every corner becomes a quarter ellipse: it takes up to half of each side it shares with another
      // corner (all of a side that ends in a straight-through point), capped so turns stay generous but
      // round, never wider than 1.6× their height.
      const K = 0.5523; // cubic handle length for a quarter circle
      const isCorner = (i: number) => i > 0 && i < route.length - 1 && !route[i].through;
      const side = (i: number, j: number) => Math.hypot(route[j].x - route[i].x, route[j].y - route[i].y) / (isCorner(i) && isCorner(j) ? 2 : 1);
      const f = (n: number) => n.toFixed(1);
      let d = `M ${f(route[0].x)} ${f(route[0].y)}`;
      let floorStart = route[route.length - 2].x;
      for (let i = 1; i < route.length - 1; i++) {
        if (!isCorner(i)) continue;
        const prev = route[i - 1], here = route[i], next = route[i + 1];
        const dir = (v: number) => (Math.abs(v) < 0.5 ? 0 : Math.sign(v)); // runs are level or upright; ignore float dust
        const inDir = { x: dir(here.x - prev.x), y: dir(here.y - prev.y) };
        const outDir = { x: dir(next.x - here.x), y: dir(next.y - here.y) };
        let rIn = side(i - 1, i), rOut = side(i, i + 1);
        const v = inDir.y ? rIn : rOut; // the vertical radius
        const h = Math.min(inDir.x ? rIn : rOut, here.r ?? P * 10, Math.max(v * 1.6, P * 2));
        const vv = Math.min(v, here.r ?? P * 14);
        if (inDir.x) [rIn, rOut] = [h, vv];
        else [rIn, rOut] = [vv, h];
        const a = { x: here.x - inDir.x * rIn, y: here.y - inDir.y * rIn };
        const b = { x: here.x + outDir.x * rOut, y: here.y + outDir.y * rOut };
        d += ` L ${f(a.x)} ${f(a.y)} C ${f(a.x + inDir.x * rIn * K)} ${f(a.y + inDir.y * rIn * K)} ${f(b.x - outDir.x * rOut * K)} ${f(b.y - outDir.y * rOut * K)} ${f(b.x)} ${f(b.y)}`;
        if (i === route.length - 2) floorStart = b.x;
      }
      d += ` L ${f(floorR)} ${f(floorY)}`;
      // park on the incoming turn, in the empty field — not on the kicker
      setRoute({ d, floorY, laneY, intro: { x: gx(L + Wm * 0.72), y: heroRunY }, straight: floorR - floorStart, ox, oy, rings, stations: phone ? [] : stations });
    };

    let t = 0;
    const schedule = () => {
      window.clearTimeout(t);
      t = window.setTimeout(build, 160);
    };
    build();
    const ro = new ResizeObserver(schedule);
    // observers after the zip, so fonts/resize cannot stall the first entry
    const arm = window.setTimeout(() => {
      document.fonts?.ready.then(schedule);
      ro.observe(main);
      window.addEventListener("resize", schedule);
    }, INTRO_MS + 280);
    return () => {
      window.clearTimeout(t);
      window.clearTimeout(arm);
      ro.disconnect();
      window.removeEventListener("resize", schedule);
      document.documentElement.classList.remove("has-reading-path", "has-reading-reveal");
    };
  }, []);

  // 2) measure just enough to zip in, then the rest of the path after it parks
  useEffect(() => {
    const path = pathRef.current;
    if (!path || !route) return setMarks(null);
    const total = path.getTotalLength();
    const park = nearestOnPath(path, route.intro, Math.min(total, Math.max(viewH() * 2.2, 900)));
    const head = dotsUntil(path, park.len, route.stations);
    const intro: Marks = {
      total,
      dots: head.dots,
      eaten: [],
      rings: [],
      stations: [],
      samples: head.dots.map((d) => ({ ...d, at: d.y })),
      introAt: park.at,
      introLen: park.len,
      introFrom: head.introFrom,
    };
    setMarks(intro);
    let cancelled = false;
    const rest = window.setTimeout(() => {
      if (cancelled || !pathRef.current) return;
      setMarks(sampleRest(pathRef.current, route, intro));
    }, INTRO_MS + 80);
    return () => {
      cancelled = true;
      window.clearTimeout(rest);
    };
  }, [route]);

  // 3) follow the scroll. First arrival drops in from the top; after that the line eases toward the wheel.
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || !marks || !route) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const groups = {
      dots: Array.from(svg.querySelectorAll<SVGCircleElement>(".reading-path__dot")),
      eaten: Array.from(svg.querySelectorAll<SVGCircleElement>(".reading-path__eaten")),
      rings: Array.from(svg.querySelectorAll<SVGCircleElement>(".reading-path__ring")),
      stations: Array.from(svg.querySelectorAll<SVGCircleElement>(".reading-path__station")),
    };
    const head = svg.querySelector<SVGCircleElement>(".reading-path__head");
    const pacman = svg.querySelector<SVGPathElement>(".reading-path__pacman");
    let lastDrawn = drawnRef.current ?? -1;
    let lastY = window.scrollY;
    let chomping = document.documentElement.classList.contains("ball-chomping");
    const floorLen = Math.max(0, marks.total - route.straight);
    const passOf = (r: DOMRect, top: number) => {
      const bottom = top + r.height;
      const dist = (q: { x: number; y: number }) => Math.hypot(Math.max(r.left - q.x, 0, q.x - r.right), Math.max(top - q.y, 0, q.y - bottom));
      const NEAR = DOT_PITCH * 1.5;
      const body = marks.samples.filter((q) => q.len <= floorLen);
      let i = body.findIndex((q) => dist(q) <= NEAR);
      if (i < 0) {
        const best = body.reduce((a, q) => (dist(q) < dist(a) ? q : a), body[0]);
        return { start: best.len };
      }
      return { start: body[i].len };
    };
    const reveal =
      marks.eaten.length && document.documentElement.classList.contains("has-reading-reveal")
        ? (() => {
            const els = Array.from(document.querySelectorAll<HTMLElement>(REVEAL));
            return els
              .filter((el) => !els.some((o) => o !== el && o.contains(el)))
              .map((el) => {
                const r = el.getBoundingClientRect();
                const top = r.top + window.scrollY;
                return { el, pass: passOf(r, top), on: false };
              });
          })()
        : [];
    let drawnSoFar = 0;
    let lastTime = performance.now() - 16;
    let scrollVel = 0;
    let lastScrollPos = viewY();
    let lastScrollAt = performance.now();
    const shown = { dots: 0, eaten: 0, rings: 0, stations: 0 };
    // the line reaching a project ring or a How I work step taps the dot grid there (forward only)
    const tap = (q: { x: number; y: number }) => {
      if (reduced) return;
      const box = svg.getBoundingClientRect();
      window.dispatchEvent(new CustomEvent("dot-ripple", { detail: { x: box.left + q.x, y: box.top + q.y, k: 0.55 } }));
    };
    const sync = (key: keyof typeof shown, list: { len: number; x?: number; y?: number }[], drawn: number, ripple = false) => {
      let n = 0;
      while (n < list.length && list[n].len <= drawn) n++;
      const els = groups[key];
      if (n > shown[key])
        for (let i = shown[key]; i < n; i++) {
          els[i]?.classList.add("is-on");
          const q = list[i];
          if (ripple && q.x !== undefined && q.y !== undefined) tap({ x: q.x, y: q.y });
        }
      else for (let i = n; i < shown[key]; i++) els[i]?.classList.remove("is-on");
      shown[key] = n;
    };
    const drawnNow = () => {
      const { total, samples } = marks;
      if (reduced) return total;
      const H = viewH();
      const y = viewY();
      const max = Math.max(0, document.documentElement.scrollHeight - H);
      const near = Math.max(0, Math.min(1, 1 - (max - y) / (H * 0.6)));
      if (near >= 0.999) return total;
      // tip stays at the park's screen height, so path progress tracks scroll 1:1
      const readY = marks.introAt + y;
      let k = 0;
      while (k < samples.length && samples[k].len <= floorLen && samples[k].at <= readY) k++;
      let upTo = samples[Math.max(0, k - 1)]?.len ?? 0;
      if (y < 8) upTo = Math.min(upTo, marks.introLen);
      if (upTo < floorLen - 4) return upTo;
      return floorLen + route.straight * Math.min(1, Math.max(0, (near - 0.5) / 0.45));
    };
    // arriving at #work (Handcrafted's "See my product work"): the line is already drawn to where you land, with no catch-up,
    // and it stays snapped through relayouts (fonts, images) until the reader scrolls themselves
    const arriving = () => document.documentElement.classList.contains("arrive-work") && !readerMoved.current;
    const skipIntro = reduced || viewY() > 50 || arriving();
    // the Home intro (SignatureIntro): the line waits for the signature, then draws from it more slowly, easing out
    const fromSignature = document.documentElement.classList.contains("intro-run") || fired[INTRO_LINE]?.instant === false;
    const introMs = fromSignature ? 750 : INTRO_MS;
    if (skipIntro) introClock.current ??= 0;
    else if (!fromSignature) introClock.current ??= performance.now();
    let introing = !skipIntro;
    const from = marks.introFrom;
    drawnSoFar = reduced || arriving() ? (reduced ? marks.total : drawnNow()) : skipIntro ? (drawnRef.current ?? drawnNow()) : (drawnRef.current ?? from);
    let raf = 0;
    const frame = () => {
      raf = 0;
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const target = drawnNow();
      if (introing && viewY() <= 8) {
        const t = introClock.current == null ? 0 : Math.min(1, (now - introClock.current) / introMs);
        drawnSoFar = from + (marks.introLen - from) * (fromSignature ? 1 - (1 - t) * (1 - t) : t);
        if (t >= 1) introing = false;
      } else if (arriving()) {
        introing = false;
        drawnSoFar = target;
      } else {
        introing = false;
        scrollVel *= Math.exp(-dt * 5);
        const u = Math.min(1, Math.abs(scrollVel) / 1400);
        const follow = FOLLOW_LAZY + (FOLLOW_FAST - FOLLOW_LAZY) * u;
        const gap = target - drawnSoFar;
        drawnSoFar = Math.abs(gap) < 0.5 ? target : drawnSoFar + gap * (1 - Math.exp(-dt * follow));
      }
      const drawn = drawnSoFar;
      drawnRef.current = drawn;
      const moving = introing || Math.abs(drawn - target) > 0.5 || Math.abs(scrollVel) > 12;
      sync("dots", marks.dots, drawn);
      sync("eaten", marks.eaten, drawn);
      sync("rings", marks.rings, drawn, true);
      sync("stations", marks.stations, drawn, true);
      for (const b of reveal) {
        const on = target >= b.pass.start; // content follows the wheel; the line can lag behind
        if (on === b.on) continue;
        b.on = on;
        b.el.classList.toggle("is-reached", on);
      }
      const tip = marks.dots[Math.max(0, shown.dots - 1)];
      const live = drawn > 0 && !!tip;
      // original: the tip is a head on the way down; scrolling up turns it into Pac-Man, which eats
      // the line until you draw forward again. Stays across remounts via ball-chomping on <html>.
      // Pac-Man only when YOU scroll back up (not when the layout settles and the line shortens itself)
      const y = window.scrollY;
      if (lastDrawn >= 0 && drawn < lastDrawn - 0.5 && y < lastY - 1) chomping = true;
      else if (lastDrawn >= 0 && drawn > lastDrawn + 0.5) chomping = false;
      lastY = y;
      lastDrawn = drawn;
      const pac = chomping && live && !pokyOut();
      document.documentElement.classList.toggle("ball-chomping", pac);
      if (head) {
        head.style.opacity = live && !pac ? "1" : "0";
        if (tip) {
          head.setAttribute("cx", String(tip.x));
          head.setAttribute("cy", String(tip.y));
        }
      }
      if (pacman) {
        pacman.classList.toggle("is-on", pac);
        if (pac && tip) {
          const back = marks.dots[Math.max(0, shown.dots - 5)];
          const angle = Math.atan2(back.y - tip.y, back.x - tip.x);
          const m = moving ? 0.12 + 0.55 * Math.abs(Math.sin(now / 110)) : 0.4;
          const r = viewH() < 900 && document.documentElement.clientWidth <= PHONE ? 11 : PAC_R;
          pacman.setAttribute(
            "d",
            `M 0 0 L ${(r * Math.cos(m)).toFixed(2)} ${(r * Math.sin(m)).toFixed(2)} A ${r} ${r} 0 1 1 ${(r * Math.cos(m)).toFixed(2)} ${(-r * Math.sin(m)).toFixed(2)} Z`,
          );
          pacman.setAttribute("transform", `translate(${tip.x.toFixed(1)} ${tip.y.toFixed(1)}) rotate(${((angle * 180) / Math.PI).toFixed(1)})`);
        }
      }
      if (moving) raf = requestAnimationFrame(frame);
    };
    const onScroll = () => {
      const y = viewY();
      const t = performance.now();
      const sdt = Math.max(8, t - lastScrollAt) / 1000;
      scrollVel = (y - lastScrollPos) / sdt;
      lastScrollPos = y;
      lastScrollAt = t;
      if (introing && y > 8) introing = false;
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const offIntro = fromSignature
      ? onIntro(INTRO_LINE, ({ instant }) => {
          if (instant) introing = false;
          else introClock.current ??= performance.now();
          if (!raf) raf = requestAnimationFrame(frame);
        })
      : () => {};
    frame();
    // a hovered project lights its ring on the line
    const onProject = (e: Event) => {
      const i = (e as CustomEvent<number | null>).detail;
      groups.rings.forEach((ring, k) => ring.classList.toggle("is-hot", k === i));
    };
    // a ball landing on the line plucks it like a string (linePluck.ts)
    const onLineHit = (e: Event) => {
      if (reduced) return;
      const { x, y, k } = (e as CustomEvent<{ x: number; y?: number; k: number }>).detail;
      const box = svg.getBoundingClientRect();
      const hitLen = nearestLen(marks.dots, x - box.left, y != null ? y - box.top : route.floorY);
      const side = pluck(marks.dots, groups.dots, hitLen, k ?? 0.7);
      if (side != null) pluck(marks.stations, groups.stations, hitLen, k ?? 0.7, side);
    };
    const moved = () => (readerMoved.current = true);
    window.addEventListener("wheel", moved, { passive: true });
    window.addEventListener("touchmove", moved, { passive: true });
    window.addEventListener("keydown", moved);
    window.addEventListener("project-hover", onProject);
    window.addEventListener("line-hit", onLineHit);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.visualViewport?.addEventListener("scroll", onScroll, { passive: true });
    window.visualViewport?.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("wheel", moved);
      window.removeEventListener("touchmove", moved);
      window.removeEventListener("keydown", moved);
      window.removeEventListener("project-hover", onProject);
      window.removeEventListener("line-hit", onLineHit);
      window.removeEventListener("scroll", onScroll);
      window.visualViewport?.removeEventListener("scroll", onScroll);
      window.visualViewport?.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
      offIntro();
      reveal.forEach((b) => {
        b.el.classList.remove("is-reached");
      });
    };
  }, [marks, route]);

  return (
    <svg ref={svgRef} className="reading-path" aria-hidden="true" width="100%" height="100%" data-floor-y={route?.floorY} data-lane-y={route?.laneY}>
      {route && <path ref={pathRef} d={route.d} className="reading-path__guide" />}
      {marks?.eaten.map((e, i) => <circle key={`e${i}`} className="reading-path__eaten" cx={e.x} cy={e.y} r={4.5} />)}
      {marks?.dots.map((d, i) => <circle key={`d${i}`} className="reading-path__dot" cx={d.x.toFixed(1)} cy={d.y.toFixed(1)} r={1.3} />)}
      {marks?.rings.map((r, i) => <circle key={`r${i}`} className="reading-path__ring" cx={r.x} cy={r.y} r={10} />)}
      {marks?.stations.map((st, i) => <circle key={`s${i}`} className="reading-path__station" cx={st.x} cy={st.y} r={STATION_R} />)}
      <circle className="reading-path__head" r={3.5} style={{ opacity: 0 }} />
      <path className="reading-path__pacman" />
    </svg>
  );
}
