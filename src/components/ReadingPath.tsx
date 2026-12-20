import { useEffect, useRef, useState } from "react";
import { pathSampler } from "./pathSampler";
import { CARRY } from "./poky/throwBall";
import { DOT_PITCH } from "./grid";
import { CRAFT_WORDS } from "./handwriting";
import { pokyOut } from "./poky/summon";
import { nearestLen, pluck } from "./linePluck";

/* Home page reading thread (route from Rana's sketch). A quiet dotted line, drawn by your scroll, that runs
   underneath the content as one clean meander: level runs across the page joined by round turns at the edges.
   It comes in from the right edge of the screen, runs over the headline, rounds it on the left, goes down behind
   Pulse, round Ticket Creation on its right, back under it and under the CS Analytics Bot, then curves down to hug
   About, rounds Career, runs along How I work through each step, comes back over
   "Let's connect", circles "Say hi!" twice and lands on the footer, where it runs straight: the floor the chat ball
   plays on. Once the ball has played (playBall.ts), scrolling
   back up brings Pac-Man to the tip, eating the line as it goes. On desktop, content stays faint until the line gets
   to it. Phones (≤ 640px): the same thread, fitted to the screen, text not hidden. Reduced motion: drawn in full. */

type Pt = { x: number; y: number };
type Route = { d: string; floorY: number; laneY: number; intro: Pt; straight: number; ox: number; oy: number; stations: Pt[] };
type Marks = {
  total: number;
  dots: { x: number; y: number; len: number }[];
  full: boolean; // the whole route is sampled (not just the intro head)
  stations: { x: number; y: number; len: number }[];
  samples: { len: number; x: number; y: number; at: number }[];
  introAt: number;
  introLen: number;
  introFrom: number; // first on-screen length: the zip starts here, not above the viewport
};
type Sampler = ReturnType<typeof pathSampler>;
const PHONE = 640;
const PAC_R = 13;
const STATION_R = 4;
// The line's two small knots round "Check out my handcrafted work" (CraftTeaser.tsx), traced from Rana's sketch, in
// the sketch's own pixels. IN runs from the top of the knot on the left to the start of the words; OUT from the end of
// the words to where the line heads down to About. SKETCH_SPAN is how wide the words were in the sketch; KNOT draws
// the knots a little smaller than in the sketch, so the words keep the space they need and no more.
const SKETCH_SPAN = 1120;
const KNOT = 0.75;
const CURL_IN: Pt[] = [
  { x: 122, y: 730 }, { x: 155, y: 778 }, { x: 200, y: 812 }, { x: 248, y: 825 }, { x: 302, y: 817 }, { x: 345, y: 793 },
  { x: 349, y: 760 }, { x: 318, y: 737 }, { x: 276, y: 734 }, { x: 233, y: 752 }, { x: 205, y: 780 }, { x: 196, y: 822 },
  { x: 205, y: 865 }, { x: 250, y: 918 }, { x: 335, y: 960 }, // the knot, then straight into the words (sketch tail cut short)
];
const CURL_OUT: Pt[] = [
  { x: 1705, y: 1120 }, { x: 1760, y: 1090 }, { x: 1840, y: 1084 }, { x: 1912, y: 1084 }, { x: 1988, y: 1098 },
  { x: 2038, y: 1128 }, { x: 2050, y: 1165 }, { x: 2026, y: 1192 }, { x: 1985, y: 1198 }, { x: 1940, y: 1186 },
  { x: 1922, y: 1150 }, { x: 1926, y: 1108 }, { x: 1955, y: 1088 }, { x: 2005, y: 1100 }, { x: 2065, y: 1132 },
  { x: 2120, y: 1162 }, { x: 2165, y: 1205 }, { x: 2195, y: 1250 }, { x: 2208, y: 1295 },
];
// a smooth curve through every point (Catmull-Rom as cubic C commands); before and after set the direction at the ends
function through(pts: Pt[], before: Pt, after: Pt) {
  const all = [before, ...pts, after];
  const f = (n: number) => n.toFixed(1);
  let d = "";
  for (let i = 1; i < all.length - 2; i++) {
    const [a, b, c, e] = [all[i - 1], all[i], all[i + 1], all[i + 2]];
    d += ` C ${f(b.x + (c.x - a.x) / 6)} ${f(b.y + (c.y - a.y) / 6)} ${f(c.x - (e.x - b.x) / 6)} ${f(c.y - (e.y - b.y) / 6)} ${f(c.x)} ${f(c.y)}`;
  }
  return d;
}
const viewH = () => window.visualViewport?.height ?? window.innerHeight;
const viewY = () => window.visualViewport?.pageTop ?? window.scrollY;
const INTRO_MS = 1300; // the draw in: from the right edge, over the headline and round it (eases out)
const FOLLOW_LAZY = 7; // coast after the wheel slows (keeps close to the scroll)
const FOLLOW_FAST = 22; // keep up with a fast flick
const DOT_STEP = () => DOT_PITCH / 4;

function nearestOnPath(path: Sampler, pt: Pt, searchTo: number) {
  let bestL = 0;
  let bestY = pt.y;
  let best = Infinity;
  for (let l = 0; l <= searchTo; l += 10) {
    const p = path.at(l);
    const d = (p.x - pt.x) ** 2 + (p.y - pt.y) ** 2;
    if (d < best) (best = d), (bestL = l), (bestY = p.y);
  }
  const lo = Math.max(0, bestL - 20);
  const hi = Math.min(searchTo, bestL + 20);
  for (let l = lo; l <= hi; l += 2) {
    const p = path.at(l);
    const d = (p.x - pt.x) ** 2 + (p.y - pt.y) ** 2;
    if (d < best) (best = d), (bestL = l), (bestY = p.y);
  }
  return { len: bestL, at: bestY };
}

function dotsUntil(path: Sampler, until: number, stations: Pt[]) {
  const step = DOT_STEP();
  const dots: Marks["dots"] = [];
  let introFrom = 0;
  for (let l = 0; l <= until; l += step) {
    const p = path.at(l);
    if (stations.some((st) => Math.hypot(st.x - p.x, st.y - p.y) < 10)) continue;
    dots.push({ x: p.x, y: p.y, len: l });
    if (!introFrom && p.y >= 0) introFrom = l;
  }
  return { dots, introFrom };
}

function sampleRest(path: Sampler, route: Route, intro: Pick<Marks, "introAt" | "introLen" | "introFrom">): Marks {
  const total = path.total;
  const samples: Marks["samples"] = [];
  const dots: Marks["dots"] = [];
  const step = DOT_STEP();
  for (let l = 0; l <= total; l += 6) {
    const p = path.at(l);
    samples.push({ len: l, x: p.x, y: p.y, at: 0 });
  }
  for (let l = 0; l <= total; l += step) {
    const p = path.at(l);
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
  return {
    total,
    dots,
    full: true,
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
      const bigCard = $(".work-card--big");
      const smallCards = all(".work-card:not(.work-card--big)");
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
      const hiEl = document.querySelector(".hi__big");
      const hiWords = document.createRange(); // the words "Say hi!", not their full-width block
      if (hiEl) hiWords.selectNodeContents(hiEl);
      const hiRaw = hiEl ? box({ getBoundingClientRect: () => hiWords.getBoundingClientRect() } as Element) : null;
      const hi = hiRaw ? unfade(hiEl, hiRaw) : null;
      const wordsEl = document.querySelector(".craft-teaser__words");
      const wordsRaw = box(wordsEl);
      const words = wordsRaw ? unfade(wordsEl!.closest("p"), wordsRaw) : null;
      if (!label || !sub || !bigCard || !para) return;
      if (!careerList || !flowLabel || !steps.length || !stepNames.length || !hi) return;
      if (aboutTop == null || careerTop == null || eduTop == null) return;

      const mid = (a: number, b: number) => (a + b) / 2;
      const turn = Math.min(P * (slim ? 6 : 12), Math.max(P * (slim ? 3.2 : 5), W * (slim ? 0.14 : 0.2))); // smaller corners on phone/iPad so the curve stays off the type
      // Horizontal run above the kicker. Step up a grid row until Pac-Man's mouth has air
      // above the words (the sprite sits on the line and is painted over the type).
      const pacR = viewH() < 900 && W <= PHONE ? 11 : PAC_R;
      let heroRunY = gy(label.t - P - pacR); // just over the label, so it reads as running over the headline
      while (heroRunY + pacR + P > label.t) heroRunY -= P;
      // hugging the content's left edge. On a phone the grid column lands right on the text edge, so the line
      // sits halfway into the margin instead (off the grid) and never touches the first letters
      const edgeL = phone ? Math.round(L * 0.45) : gx(Math.max(P * 0.5, L - (slim ? 0 : P)));
      const eduX = edgeL; // the curve round Education swings wide, out to the left edge of the content
      const hugR = slim ? gx(W - P * 0.4) : gx(Math.min(W - P * 0.5, L + Wm + P)); // hugging the content's right edge
      const edgeR = slim ? gx(W - P * 0.45) : gx(W + P * 3); // desktop swings past the screen; phone/iPad keep the tip on-screen
      const wordTop = Math.min(...stepNames.map((st) => st.t));
      const laneY = mid(flowLabel.b, wordTop); // halfway between the stamp and the step names
      const EDU_R = Math.min(P * 12, W * (slim ? 0.28 : 1)); // size of the curve round Education
      // the lower half of that curve lands on the line just before the first step, so every step sits on the line
      const EDU_R_LOW = Math.min(EDU_R, Math.max(P * 3, Math.min(...steps.map((st) => st.l)) - eduX - P * 0.5));
      // station sits on the line, directly above the first letter (left of the circle = left of the word)
      const stations: Pt[] = stepNames
        .filter((st) => st.l >= eduX + EDU_R_LOW - P * 0.5)
        .map((st) => ({ x: st.l + STATION_R, y: laneY }));

      // "Say hi!": two circles round it, spiralling outwards, with the words in the middle of them, then off the left
      // edge and round onto the floor. The incoming run is the top of the first circle.
      const GAP = P * (slim ? 0.55 : 0.8);
      const air = P * (slim ? 0.8 : 1.4); // the same room on every side of the words
      const tI = gy(hi.t - air * 0.7), bI = hi.b + air * 0.4; // inner circle: top, bottom (the type's own space sits under it)
      const lI = gx(hi.l - air), rI = gx(hi.r + air); // inner circle: left, right
      const sayHi: Pt[] = [{ x: edgeR, y: tI }];
      if (phone) {
        // one wrap round "Say hi!": the two desktop spirals would fill a phone screen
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

      // the projects: the line goes down behind Pulse (the cards are solid), out of its bottom, over and down behind
      // Ticket Creation, out of its bottom, back under the CS Analytics Bot, then curves down to hug About
      const lastB = Math.max(bigCard.b, ...smallCards.map((c) => c.b));
      const pulseX = gx(bigCard.cx);
      const intoPulse = gy(mid(sub.b, bigCard.t) + P); // the run from the headline over to Pulse
      const rowY = smallCards.length ? gy(mid(bigCard.b, Math.min(...smallCards.map((c) => c.t)))) : gy(bigCard.b + P * 2); // between Pulse and the row below
      // Ticket Creation (the right one): the line passes behind its top right corner, near its edge
      const ticketX = smallCards.length > 1 ? gx(smallCards[1].r - P * 2) : hugR;
      const aboutL = slim ? edgeL : gx(L + P * 0.5); // the wide loop round the statement, out in the gutter
      const word = $(".home-hero__title em");
      const stepX = gx(Math.min(W - P * 2, (word?.r ?? L + Wm * 0.7) + P * 2));

      // the route: level runs across the page joined by round turns at the edges. Corners are listed here;
      // "through" points keep the line straight (the drop through the rings).
      type V = Pt & { through?: boolean; r?: number }; // r: turn size
      // Every corner becomes a quarter ellipse: it takes up to half of each side it shares with another
      // corner (all of a side that ends in a straight-through point), capped so turns stay generous but
      // round, never wider than 1.6× their height.
      const K = 0.5523; // cubic handle length for a quarter circle
      const rounded = (route: V[]) => {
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
        const end = route[route.length - 1];
        return { d: d + ` L ${f(end.x)} ${f(end.y)}`, floorStart };
      };

      const head: V[] = [
        { x: stepX, y: heroRunY }, // where the swoop in from the right edge levels out (see swoop below)
        { x: edgeL, y: heroRunY, r: turn * 1.8 }, // round the headline on its left, in one wide curve
        { x: edgeL, y: intoPulse },
        { x: pulseX, y: intoPulse }, // over to Pulse and down behind it
        { x: pulseX, y: rowY, r: P * 6 },
        { x: ticketX, y: rowY, r: P * 6 }, // over to Ticket Creation and down behind it
      ];
      const aboutRun = { x: aboutL, y: gy(mid(para.b, careerTop)) }; // halfway between the statement and Career
      const tail: V[] = [
        aboutRun,
        { x: hugR, y: aboutRun.y },
        { x: hugR, y: gy(mid(careerList.b, eduTop)) }, // halfway between Career and Education
        // round Education: one wide, smooth curve out to the left that rolls onto the line before Research
        { x: eduX, y: gy(mid(careerList.b, eduTop)), r: EDU_R },
        { x: eduX, y: laneY, r: EDU_R_LOW },
        { x: edgeR, y: laneY },
        ...sayHi, // two circles round "Email, LinkedIn / Say hi!", then off the left edge onto the floor
        ...(phone ? [] : [{ x: lI - GAP * 2, y: floorY }]),
        { x: floorR, y: floorY },
      ];

      // "Check out my handcrafted work": the line curls down into the start of the words and, after the last letter,
      // curls out again and heads down to About, as in Rana's sketch. The words themselves are the line in between.
      // Without the room for both curls (phones, narrow windows) the line just passes them on the left.
      const span = words ? (words.r - words.l) * ((CRAFT_WORDS.end.x - CRAFT_WORDS.start.x) / CRAFT_WORDS.w) : 0;
      const k = (span / SKETCH_SPAN) * KNOT;
      const at = (o: Pt, from: Pt) => (q: Pt) => ({ x: o.x + (q.x - from.x) * k, y: o.y + (q.y - from.y) * k });
      const wordsH = words ? words.b - words.t : 0;
      const ws = words && { x: words.l + (CRAFT_WORDS.start.x / CRAFT_WORDS.w) * (words.r - words.l), y: words.t + (CRAFT_WORDS.start.y / CRAFT_WORDS.h) * wordsH };
      const we = words && { x: words.l + (CRAFT_WORDS.end.x / CRAFT_WORDS.w) * (words.r - words.l), y: words.t + (CRAFT_WORDS.end.y / CRAFT_WORDS.h) * wordsH };
      const curlIn = ws ? CURL_IN.map(at(ws, CURL_IN[CURL_IN.length - 1])) : [];
      const curlOut = we ? CURL_OUT.map(at(we, CURL_OUT[0])) : [];
      const top = curlIn[0], down = curlOut[curlOut.length - 1];
      const runUnder = gy(lastB + P); // out of the projects, over to the knot
      const overAbout = gy(aboutTop - (careerTop - para.b) / 2); // so the statement is centred in the loop round it
      const curls =
        !phone && top && down && top.x > P * 0.5 && down.x < W - P * 0.5 && top.y > runUnder + P && down.y < overAbout - P * 1.5;

      let rest: string;
      let floorStart: number;
      if (curls) {
        const intoCurl = rounded([
          ...head,
          { x: ticketX, y: runUnder, r: P * 6 },
          { x: top.x, y: runUnder, r: P * 2 }, // back under the Bot to the left, then down into the knot
          top,
        ]);
        const u = P * k * 4; // how far ahead the curve looks at its two loose ends
        const inD = through(curlIn, { x: top.x, y: top.y - u }, { x: ws!.x + u, y: ws!.y - u * 0.4 });
        const outD = through(curlOut, { x: we!.x - u, y: we!.y + u * 0.4 }, { x: down.x, y: down.y + u });
        const toAbout = rounded([down, { x: down.x, y: overAbout, r: P * 3 }, { x: aboutL, y: overAbout, r: P * 8 }, ...tail]);
        const f = (n: number) => n.toFixed(1);
        rest = intoCurl.d + inD + ` M ${f(we!.x)} ${f(we!.y)}` + outD + toAbout.d.replace(/^M [-\d.]+ [-\d.]+/, "");
        floorStart = toAbout.floorStart;
      } else {
        // the run under the projects sits as far above the About statement as the next run sits below it, so the
        // statement is centred in the loop the line makes round it
        const underY = gy(Math.max(lastB + P, overAbout));
        ({ d: rest, floorStart } = rounded([
          ...head,
          { x: ticketX, y: underY, r: P * 6 },
          { x: aboutL, y: underY, r: P * 8 }, // back under the Bot, then a long curve down to hug About
          ...tail,
        ]));
      }

      // the start: a soft, hand-drawn wave in from the right edge: it dips gently once, then rises and levels out over
      // the headline (flat at both ends and at the dip, so there are no corners anywhere)
      const f1 = (n: number) => n.toFixed(1);
      const run = W + P * 3 - stepX;
      const S = { x: W + P * 3, y: heroRunY + P * 1.5 };
      const T = { x: stepX + run * 0.55, y: heroRunY + P * 3.2 };
      const swoop =
        `M ${f1(S.x)} ${f1(S.y)} C ${f1(S.x - run * 0.2)} ${f1(S.y)} ${f1(T.x + run * 0.2)} ${f1(T.y)} ${f1(T.x)} ${f1(T.y)}` +
        ` C ${f1(T.x - run * 0.22)} ${f1(T.y)} ${f1(stepX + run * 0.22)} ${f1(heroRunY)} ${f1(stepX)} ${f1(heroRunY)}`;
      const d = swoop + rest.replace(/^M [-\d.]+ [-\d.]+/, "");
      // park on the incoming turn, in the empty field — not on the kicker
      // the zip in stops once it has gone round the headline, on its left, level with the line under it
      const now = $(".home-hero__now") ?? sub;
      setRoute({ d, floorY, laneY, intro: { x: edgeL, y: Math.min(intoPulse - P, gy(now.b + P)) }, straight: floorR - floorStart, ox, oy, stations: phone ? [] : stations });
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
    const line = pathSampler(path);
    const total = line.total;
    const park = nearestOnPath(line, route.intro, Math.min(total, Math.max(viewH() * 2.2, 900)));
    const head = dotsUntil(line, park.len, route.stations);
    const intro: Marks = {
      total,
      dots: head.dots,
      full: false,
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
      setMarks(sampleRest(line, route, intro));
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
      marks.full && document.documentElement.classList.contains("has-reading-reveal")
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
    const shown = { dots: 0, stations: 0 };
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
          if (introing && key === "dots") els[i]?.classList.add("is-pop"); // the zip in: each dot pops as it lands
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
    if (skipIntro) introClock.current ??= 0;
    else introClock.current ??= performance.now();
    let introing = !skipIntro && performance.now() - (introClock.current ?? 0) < INTRO_MS; // not again after a relayout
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
        const t = Math.min(1, (now - (introClock.current ?? now)) / INTRO_MS);
        // drawn in like a pen stroke: quick off the edge, slowing as it rounds the headline
        const e = 1 - Math.pow(1 - t, 3);
        drawnSoFar = from + (marks.introLen - from) * e;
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
      // with Poky out (Home on the web) Pac-Man is unlocked by reaching the end: after Poky's round (ball-pacman)
      const pac = chomping && live && (!pokyOut() || document.documentElement.classList.contains("ball-pacman"));
      document.documentElement.classList.toggle("ball-chomping", pac);
      if (head) {
        head.style.opacity = live && !pac && moving ? "1" : "0"; // the tip shows only while the line is moving, never parked over text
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
    frame();
    // a ball landing on the line plucks it like a string (linePluck.ts)
    const onLineHit = (e: Event) => {
      if (reduced) return;
      const { x, y, k } = (e as CustomEvent<{ x: number; y?: number; k: number }>).detail;
      const box = svg.getBoundingClientRect();
      const hitLen = nearestLen(marks.dots, x - box.left, y != null ? y - box.top : route.floorY);
      const side = pluck(marks.dots, groups.dots, hitLen, k ?? 0.7);
      if (side != null) pluck(marks.stations, groups.stations, hitLen, k ?? 0.7, side);
    };
    // while Poky is carried, the dots close to it brighten a little: a hint that it can land there
    let near: SVGCircleElement[] = [];
    let carryEnd = 0;
    const onCarry = (e: Event) => {
      const at = (e as CustomEvent<{ x: number; y: number } | null>).detail;
      window.clearTimeout(carryEnd);
      if (!at) {
        near.forEach((d) => d.classList.remove("is-near"));
        near = [];
        carryEnd = window.setTimeout(() => svg.classList.remove("is-carrying"), 400); // lets the dots fade back
        return;
      }
      svg.classList.add("is-carrying");
      const box = svg.getBoundingClientRect();
      const x = at.x - box.left, y = at.y - box.top;
      const next: SVGCircleElement[] = [];
      marks.dots.forEach((d, i) => {
        if (Math.abs(d.x - x) < 80 && Math.abs(d.y - y) < 80 && Math.hypot(d.x - x, d.y - y) < 80) next.push(groups.dots[i]);
      });
      // only the dots that changed, so each one fades in and out once
      near.forEach((d) => !next.includes(d) && d.classList.remove("is-near"));
      next.forEach((d) => d.classList.add("is-near"));
      near = next;
    };
    const moved = () => (readerMoved.current = true);
    window.addEventListener("wheel", moved, { passive: true });
    window.addEventListener("touchmove", moved, { passive: true });
    window.addEventListener("keydown", moved);
    window.addEventListener("line-hit", onLineHit);
    window.addEventListener(CARRY, onCarry);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.visualViewport?.addEventListener("scroll", onScroll, { passive: true });
    window.visualViewport?.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("wheel", moved);
      window.removeEventListener("touchmove", moved);
      window.removeEventListener("keydown", moved);
      window.removeEventListener("line-hit", onLineHit);
      window.removeEventListener(CARRY, onCarry);
      window.clearTimeout(carryEnd);
      window.removeEventListener("scroll", onScroll);
      window.visualViewport?.removeEventListener("scroll", onScroll);
      window.visualViewport?.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
      reveal.forEach((b) => {
        b.el.classList.remove("is-reached");
      });
    };
  }, [marks, route]);

  return (
    <svg ref={svgRef} className="reading-path" aria-hidden="true" width="100%" height="100%" data-floor-y={route?.floorY} data-lane-y={route?.laneY} data-intro-x={route?.intro.x} data-intro-y={route?.intro.y}>
      {route && <path ref={pathRef} d={route.d} className="reading-path__guide" />}
      {marks?.dots.map((d, i) => <circle key={`d${i}`} className="reading-path__dot" cx={d.x.toFixed(1)} cy={d.y.toFixed(1)} r={1.3} />)}
      {marks?.stations.map((st, i) => <circle key={`s${i}`} className="reading-path__station" cx={st.x} cy={st.y} r={STATION_R} />)}
      <circle className="reading-path__head" r={3.5} style={{ opacity: 0 }} />
      <path className="reading-path__pacman" />
    </svg>
  );
}
