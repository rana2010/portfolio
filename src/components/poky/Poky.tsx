import { useEffect, useRef, useState } from "react";
import { idleHop } from "./idleHop";
import { playPlatforms, simulate } from "./physics";
import { kickIn } from "./kickIn";
import { PokyChat } from "./PokyChat";
import { PokyMark } from "./PokyMark";
import { arcTo, isAway, place, positionOf, reducedMotion, restOf, ripple, settle, squash } from "./stage";
import { makeThrowable } from "./throwBall";
import { SUMMON, type SummonDetail } from "./summon";
import { playBall } from "../ball/playBall";
import { threadRide } from "../threadRide";
import { lineRide } from "../lineRide";
import { entranceWanted } from "../heroIntro";

// Poky: Rana's AI chat, as a ball. One set of states drives everything (see the design system):
//
//   state     | what it is                                  | core (black ball + waves) | tip
//   ----------|---------------------------------------------|---------------------------|-----------
//   waiting   | before the entrance                         | hidden (not on screen)    | none
//   entering  | dribbled in from the left                   | off                       | none
//   resting   | still, on the floor or a piece              | ON with a tip or on hover | Ask / Drag
//   moving    | dragged, thrown, flying, jumping            | off                       | none
//   chatting  | chat open; the ball hides, mark in header   | ON (in the header)        | none
//
// Tips: on Home, after the ball round it settles, shows "Ask me about Rana", waits 5s,
// then "Drag Poky!". Elsewhere: "Ask Poky!" on entrance; "Drag Poky!" after 10s idle.
// Idle (10s without input, once per quiet spell): jump onto a piece or the reading line if a
// clean arc fits. A click opens the chat; a drag throws it. Thrown, it can land on the line.
// Scrolling moves it vertically only: on the floor a hop (higher for a faster scroll); on a piece
// it falls as the piece slides away. Thrown or jumping onto a piece, it stays up there.
// It never moves instantly: when it changes place it rolls, bounces or falls.
// After any move, hover only counts once the mouse has left Poky and come back.
//
// How it comes in (entrance):
//   kick      dribbled in from the left after `delay` (Handcrafted)
//   summoned  takes over from the end-of-page ball or from Pac-Man, where that ball is (Home, see summon.ts)
//   end       dribbled in when the footer comes into view, with questions about that project
//   hero      Home on the web: drops onto the headline, hops along it and down; on the first scroll it jumps onto the
//             reading line's tip; at the bottom it plays the end-of-page round and docks
//   thread    case studies on desktop: rolls in along the thread's first run and rides the line as you read, then
//             falls off its end (see "rail" below). Without the thread (phones, tablets): "end".

type State = "waiting" | "entering" | "resting" | "moving" | "chatting";
const TIPS = { note: "", ask: "Ask Poky!", drag: "Drag Poky!", about: "Ask me about Rana", hello: "help me get to the bottom" };
type Tip = keyof typeof TIPS;
const IDLE_MS = 10000;
const TIP_MS = 6000;

type Entrance = "kick" | "summoned" | "end" | "thread" | "hero";

export function Poky({
  delay = 2500,
  entrance = "kick",
  starters,
  notes,
}: {
  delay?: number;
  entrance?: Entrance;
  starters?: string[];
  notes?: string[]; // case studies: what Poky says while it sits on the line, halfway through the story
}) {
  const ball = useRef<HTMLButtonElement>(null);
  const [state, setState] = useState<State>("waiting");
  const [tip, setTip] = useState<Tip | null>(null);
  const [hover, setHover] = useState(false);
  const [note, setNote] = useState("");
  const now = useRef<State>("waiting");
  now.current = state;
  const mustLeave = useRef(false); // after a move, the mouse has to leave Poky once before hover counts
  const riding = useRef(false); // case studies: on the thread, moved by the ride, not by the scroll hop or a resize
  const introDone = useRef(entrance === "kick"); // Home / case studies: wait for the about → drag beat

  // every move goes through here: motion clears the tip and the hover, rest may bring a tip
  const go = (next: State, nextTip: Tip | null = null) => {
    if (next === "moving" || next === "chatting") introDone.current = true;
    now.current = next;
    setState(next);
    setTip(next === "resting" ? nextTip : null);
    setHover(false);
    mustLeave.current = true;
  };

  // entrance
  useEffect(() => {
    let stop = () => {};
    const root = document.documentElement;
    const kick = (tip: Tip) => {
      if (!ball.current || now.current !== "waiting") return;
      go("entering");
      stop = kickIn(ball.current, () => go("resting", tip), reducedMotion());
    };
    if (entrance === "kick") {
      const wait = window.setTimeout(() => kick("ask"), delay);
      return () => (window.clearTimeout(wait), stop());
    }
    if (entrance === "hero") {
      // Home on the web: Poky drops in from the top onto "research-backed" (the word dips under it), hops along it,
      // hops down and says hello. Skip (click, scroll, key) or reduced motion: it is just there. The first time you
      // scroll, it jumps onto the reading line's tip; from there the line slides away under it as you scroll and it
      // falls and bounces down the page. At the bottom of the page it plays the end-of-page round itself, from where it is (see below).
      root.classList.add("poky-hero");
      const el = ball.current;
      if (!el) return () => root.classList.remove("poky-hero");
      const play = entranceWanted();
      const timers: number[] = [];
      const later = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));
      let gone = false; // unmounted (or React's second mount in development) before the fonts were in
      // the hero dot: where the line parks at the top of the page
      const dot = () => {
        const svg = document.querySelector<SVGSVGElement>(".reading-path");
        const x = Number(svg?.dataset.introX), y = Number(svg?.dataset.introY);
        if (!svg || !x || !y) return { x: window.innerWidth * 0.72, y: window.innerHeight * 0.3 };
        const b = svg.getBoundingClientRect(); // the line's own coordinates, where it parks at the top of the page
        return { x: b.left + x, y: b.top + y };
      };
      const spot = () => {
        const { r, y: floor } = restOf(el);
        return { x: Math.max(0, Math.min(window.innerWidth - 2 * r, dot().x - r)), y: floor };
      };
      const settleThere = () => {
        stop();
        timers.forEach(window.clearTimeout);
        const at = spot();
        el.classList.add("is-in");
        place(el, at.x, at.y, 0);
        go("resting", "hello");
      };
      const enter = () => {
        const word = document.querySelector<HTMLElement>(".home-hero__title em");
        const w = word?.getBoundingClientRect();
        const { r, size } = restOf(el);
        el.classList.add("is-in");
        go("moving");
        if (!word || !w) {
          place(el, spot().x, -size, 0);
          return (stop = simulate(el, { vx: 0, vy: 0 }, [], () => go("resting", "hello")));
        }
        // 1) dropped in from above the screen onto the headline: it lands on "research-backed" (the word dips under
        //    it) and bounces a little on it
        const top = w.top + w.height * 0.16; // the top of the letters, not of the line box
        const aimX = w.left + w.width * 0.72;
        place(el, aimX - r, -size, 0);
        const V0 = 700; // already falling as it comes into view, so there is no slow, floaty start
        const drop = top - r; // from just above the screen to the word
        later(((-V0 + Math.sqrt(V0 * V0 + 2 * 2400 * drop)) / 2400) * 1000, () => {
          squash(el);
          ripple(aimX, top, 0.9);
          word.animate([{ translate: "0 0" }, { translate: "0 8px", offset: 0.3 }, { translate: "0 -2px", offset: 0.7 }, { translate: "0 0" }], {
            duration: 520,
            easing: "ease-out",
          });
        });
        const onWord = [{ left: w.left, right: w.right, top, kind: "piece" as const }];
        const dip = () =>
          word.animate([{ translate: "0 0" }, { translate: "0 6px", offset: 0.3 }, { translate: "0 -1px", offset: 0.7 }, { translate: "0 0" }], {
            duration: 440,
            easing: "ease-out",
          });
        // a hop along the headline to a point on the word (a share of its width), landing with a squash and a dip
        const hop = (share: number, lift: number, then: () => void) => {
          const tx = w.left + w.width * share - r;
          const jump = arcTo(el, tx, top - size, lift);
          later(jump.t * 1000, () => (squash(el), dip(), ripple(tx + r, top, 0.6)));
          stop = simulate(el, { vx: jump.vx, vy: jump.vy }, onWord, () => later(120, then));
        };
        stop = simulate(el, { vx: 0, vy: V0 }, onWord, () => {
          // 2) a couple of hops along the word, then a hop down off it to the bottom of the screen, and hello
          later(200, () => hop(0.45, 50, () => hop(0.2, 36, hopDown)));
        });
        const hopDown = () => {
          later(150, () => {
            const at = spot();
            const down = arcTo(el, at.x, at.y, 60);
            const vx = Math.sign(down.vx) * Math.min(170, Math.abs(down.vx) * 0.5);
            later(down.t * 1000, () => (squash(el), ripple(positionOf(el).x + r, at.y + size, 1)));
            stop = simulate(el, { vx, vy: down.vy }, [], () => go("resting", "hello"));
          });
        };
      };
      // the first scroll: it jumps up onto the line's tip (which moves as you scroll, so it aims as it flies) and lands
      // with a squash and a pluck of the line. Then it is just Poky on the line: as you scroll on, the line slides away
      // under it and it falls, bouncing on the line below (the scroll physics further down)
      // its spot on the line at a length: the dot there, with the ball sitting on the line's upper (or outer) side
      const spotAt = (len: number) => {
        const R = lineRide.current!;
        const dots = R.dots;
        let lo = 0, hi = dots.length - 1;
        while (lo < hi) {
          const m = (lo + hi + 1) >> 1;
          if (dots[m].len <= len) lo = m;
          else hi = m - 1;
        }
        const a = dots[Math.max(0, lo - 1)], b = dots[Math.min(dots.length - 1, lo + 1)];
        const d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
        let nx = (b.y - a.y) / d, ny = -(b.x - a.x) / d;
        if (ny > 0.01) (nx = -nx), (ny = -ny); // always the side away from the floor
        const box = R.svg.getBoundingClientRect();
        if (Math.abs(ny) < 0.3) (nx = box.left + dots[lo].x < window.innerWidth / 2 ? -1 : 1), (ny = 0); // on a drop: the side nearer the screen's edge, off the text
        const { r } = restOf(el);
        return { x: box.left + dots[lo].x + nx * (r + 1.5) - r, y: box.top + dots[lo].y + ny * (r + 1.5) - r };
      };
      let jumped = false;
      let raf = 0;
      const jumpOn = () => {
        if (jumped || now.current !== "resting" || reducedMotion() || !lineRide.current?.dots.length) return;
        jumped = true;
        riding.current = true; // in the air: the scroll hop and resizes leave it alone
        go("moving");
        const from = positionOf(el), t0 = performance.now(), T = 560;
        const fly = (t: number) => {
          const k = Math.min(1, (t - t0) / T);
          const R = lineRide.current;
          const to = R ? spotAt(R.drawn()) : from;
          const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; // ease in and out
          place(el, from.x + (to.x - from.x) * e, from.y + (to.y - from.y) * e - Math.sin(Math.PI * k) * 110, from.spin + k * 360);
          if (k < 1) return void (raf = requestAnimationFrame(fly));
          const { r, size } = restOf(el);
          squash(el);
          ripple(to.x + r, to.y + size, 0.8);
          window.dispatchEvent(new CustomEvent("line-hit", { detail: { x: to.x + r, y: to.y + size, k: 0.9 } })); // the line gives under it
          riding.current = false;
          go("resting");
        };
        raf = requestAnimationFrame(fly);
      };
      window.addEventListener("scroll", jumpOn, { passive: true });
      const skip = () => now.current === "moving" && !document.querySelector(".poky__ball.is-held") && settleThere();
      const skipOn = ["pointerdown", "wheel", "touchstart", "keydown"] as const;
      if (play) {
        // as soon as the page has painted and its fonts are in (the headline's size is final): no fixed wait
        const ready = document.fonts?.ready ?? Promise.resolve();
        ready.then(() => requestAnimationFrame(() => requestAnimationFrame(() => !gone && later(80, enter))));
        skipOn.forEach((e) => window.addEventListener(e, skip, { capture: true, passive: true }));
        later(6000, () => skipOn.forEach((e) => window.removeEventListener(e, skip, true)));
      } else later(250, settleThere); // after the line has its dot
      return () => {
        gone = true;
        stop();
        cancelAnimationFrame(raf);
        riding.current = false;
        window.removeEventListener("scroll", jumpOn);
        timers.forEach(window.clearTimeout);
        skipOn.forEach((e) => window.removeEventListener(e, skip, true));
        root.classList.remove("poky-hero");
      };
    }
    const mode = entrance === "thread" ? (window.matchMedia("(min-width: 1025px)").matches ? "rail" : "end") : entrance;
    if (mode === "rail") {
      // Case studies on desktop: Poky rolls in from the left edge of the screen along the thread's first run (the line
      // above the card) and sits on it while you read, with a comment halfway. Near the end of the story (85%) it rolls
      // along to the corner, round it, falls off where the line turns down and stays where it lands.
      // Drag it off or open it and it is just Poky.
      // Reduced motion, or a page opened part-way down: it is simply in its corner.
      const el = ball.current;
      if (!el) return;
      const timers: number[] = [];
      let raf = 0;
      let L = 0; // where Poky is along the line (path length)
      let said = 0; // comments made so far
      let free = false; // off the line for good: fallen off the end, picked up or opened
      const home = () => {
        el.classList.add("is-in");
        settle(el);
        go("resting", "ask");
      };
      // a point on the line, on screen, and Poky's top-left when it rides there (on the outside of the line)
      const spotAt = (len: number) => {
        const R = threadRide.current!;
        const { r } = restOf(el);
        const step = R.pts[1].len - R.pts[0].len;
        const i = Math.max(0, Math.min(R.pts.length - 2, Math.floor(len / step)));
        const a = R.pts[i], b = R.pts[i + 1];
        const dl = Math.hypot(b.x - a.x, b.y - a.y) || 1;
        const tx = (b.x - a.x) / dl, ty = (b.y - a.y) / dl;
        const k = len < 0 ? len : len - a.len; // before the line starts: off the left edge, on its level
        const box = R.svg.getBoundingClientRect();
        const x = box.left + a.x + tx * k + ty * (r + 1.5);
        const y = box.top + R.dy() + a.y + ty * k - tx * (r + 1.5);
        return { x: x - r, y: y - r };
      };
      const put = () => {
        const at = spotAt(L);
        place(el, at.x, at.y, (L / restOf(el).r) * 57.3);
      };
      // the end of the stepper: it comes off the line with the speed it had, drops onto the floor and bounces a little
      const unlock = () => delete el.dataset.sideLock;
      const fallOff = (v: { x: number; y: number }) => {
        free = true;
        unlock();
        riding.current = false;
        go("moving");
        stop = simulate(el, { vx: Math.max(0, Math.min(700, v.x)), vy: Math.max(0, Math.min(900, v.y)) }, [], () => go("resting", "about")); // it stays where it lands
      };
      let saidAt = 0;
      // in order, and each one gets a few seconds before the next
      const sayNote = (i: number) => {
        if (said !== i || !notes?.[i] || performance.now() - saidAt < 3500) return;
        said = i + 1;
        saidAt = performance.now();
        setNote(notes[i]);
        go("resting", "note");
      };
      // the line's direction at a length (unit vector), for rolling round the corner
      const dirAt = (len: number) => {
        const R = threadRide.current!;
        const step = R.pts[1].len - R.pts[0].len;
        const i = Math.max(0, Math.min(R.pts.length - 2, Math.floor(len / step)));
        const a = R.pts[i], b = R.pts[i + 1];
        const d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
        return { x: (b.x - a.x) / d, y: (b.y - a.y) / d };
      };
      // near the end of the story it rolls off: along the line, speeding up, round the corner, and once the line
      // turns steeply down it leaves it (the way a ball leaves a step's edge) and falls
      let rolling = false;
      const rollOff = () => {
        rolling = true;
        let v = 40;
        let lastT = performance.now();
        const step = (t: number) => {
          raf = 0;
          if (now.current !== "resting" || document.querySelector(".poky__ball.is-held")) return void ((free = true), (riding.current = false), unlock());
          const R = threadRide.current;
          if (!R) return void (raf = requestAnimationFrame(step));
          const dt = Math.min(0.032, (t - lastT) / 1000);
          lastT = t;
          const d = dirAt(L);
          v += (180 + 2400 * Math.max(0, d.y)) * dt; // a nudge, then gravity along the slope
          L += v * dt;
          const at = spotAt(L);
          place(el, at.x, at.y, (L / restOf(el).r) * 57.3);
          if (d.y > 0.55 || at.y >= restOf(el).y || L >= R.top + R.down) return fallOff({ x: v * d.x, y: v * d.y });
          raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      };
      // sits on the line above the card while you read; one comment halfway; rolls off near the end
      const ride = () => {
        raf = 0;
        if (free || rolling) return;
        if (now.current !== "resting" || document.querySelector(".poky__ball.is-held")) return void ((free = true), (riding.current = false), unlock()); // picked up or chatting: it is just Poky now
        const R = threadRide.current;
        if (!R) return void (raf = requestAnimationFrame(ride)); // the line is being re-laid (a resize): wait for it
        put(); // stays put on the line (the line itself does not move while the card is pinned)
        const f = (R.drawn() - R.top) / R.down; // how far through the story
        if (f > 0.4) sayNote(0); // its comment, halfway, while it sits up there
        if (f > 0.85 || R.dy() < -1) rollOff(); // before the end, so you see it go
      };
      const wake = () => {
        if (!raf && !free && now.current === "resting" && L > 0) raf = requestAnimationFrame(ride);
      };
      const rollIn = () => {
        const R = threadRide.current;
        if (!R || R.pts.length < 10) return timers.length < 20 ? timers.push(window.setTimeout(rollIn, 150)) : home(); // no line yet
        if (reducedMotion() || window.scrollY > 40) return home();
        const restL = R.top * 0.3, from = -3 * restOf(el).size, t0 = performance.now(), T = 1300;
        el.classList.add("is-in");
        riding.current = true;
        go("moving");
        const roll = (t: number) => {
          const k = Math.min(1, (t - t0) / T);
          L = from + (restL - from) * (1 - Math.pow(1 - k, 3)); // rolls in, slowing down
          put();
          if (k < 1) return (raf = requestAnimationFrame(roll));
          raf = 0;
          el.dataset.sideLock = "1"; // while it is on the line its bubble stays on one side, even as it rolls past the edge zone
          go("resting");
          wake();
        };
        raf = requestAnimationFrame(roll);
      };
      // picked up (a drag) or opened: it is just Poky now, and never goes back to the line
      const letGo = () => {
        free = true;
        riding.current = false;
        unlock();
        cancelAnimationFrame(raf);
      };
      el.addEventListener("pointerdown", letGo);
      timers.push(window.setTimeout(rollIn, 600));
      window.addEventListener("scroll", wake, { passive: true });
      return () => {
        stop();
        cancelAnimationFrame(raf);
        riding.current = false;
        unlock();
        el.removeEventListener("pointerdown", letGo);
        timers.forEach(window.clearTimeout);
        window.removeEventListener("scroll", wake);
      };
    }
    if (mode === "end") {
      const footer = document.querySelector(".site-footer");
      if (!footer) return;
      const seen = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) (seen.disconnect(), kick("about"));
      }, { threshold: 0.2 });
      seen.observe(footer);
      return () => (seen.disconnect(), stop());
    }
    // summoned: appear exactly where the other ball is, then fall to the floor if it is in the air
    root.classList.add("poky-waiting");
    const arrive = (e: Event) => {
      const el = ball.current;
      if (!el || now.current !== "waiting") return;
      const { x, y } = (e as CustomEvent<SummonDetail>).detail;
      const { r, y: floor } = restOf(el);
      root.classList.remove("poky-waiting");
      el.classList.add("is-in");
      place(el, x - r, Math.min(floor, y - r), 0);
      if (y - r >= floor - 1 || reducedMotion()) return go("resting", "about");
      go("moving");
      stop = simulate(el, { vx: 0, vy: 0 }, [], () => go("resting", "about"));
    };
    window.addEventListener(SUMMON, arrive);
    return () => (window.removeEventListener(SUMMON, arrive), root.classList.remove("poky-waiting"), stop());
  }, [delay, entrance]);

  // once Poky is on screen, other balls (Pac-Man) stay away
  useEffect(() => {
    if (state === "waiting") return;
    document.documentElement.classList.add("poky-out");
    return () => document.documentElement.classList.remove("poky-out");
  }, [state === "waiting"]);

  // a tip shows for a while, then hides (hello stays until you play)
  useEffect(() => {
    if (!tip || tip === "hello") return;
    const hide = window.setTimeout(() => setTip(null), TIP_MS);
    return () => window.clearTimeout(hide);
  }, [tip]);

  // after settle: "Ask me about Rana", then at least 5s before "Drag Poky"
  useEffect(() => {
    if (state !== "resting" || tip !== "about" || entrance === "hero") return; // Home: no "Drag Poky"
    const t = window.setTimeout(() => {
      if (now.current !== "resting") return;
      introDone.current = true;
      go("resting", "drag");
    }, 5000);
    return () => window.clearTimeout(t);
  }, [state, tip, entrance]);

  // hover comes from where the mouse really is (the browser keeps a stale :hover when Poky
  // moves or hides under a still cursor). Only a resting Poky can be hovered.
  useEffect(() => {
    const track = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const onBall = !!ball.current?.contains(e.target as Node);
      if (!onBall) mustLeave.current = false;
      const over = onBall && now.current === "resting" && !mustLeave.current;
      setHover((h) => (h === over ? h : over));
    };
    window.addEventListener("pointermove", track, { passive: true });
    return () => window.removeEventListener("pointermove", track);
  }, []);

  // the window changes size (on phones this happens while scrolling, as the address bar shows and
  // hides): Poky never jumps. It keeps its place, stays inside the screen, and if the floor moved
  // down under it, it simply falls to the new floor.
  useEffect(() => {
    let stop = () => {};
    const refit = () => {
      const el = ball.current;
      if (!el || riding.current || now.current !== "resting" || !isAway(el)) return; // at home the CSS corner already follows
      const at = positionOf(el);
      const { size, y: floor } = restOf(el);
      const x = Math.max(0, Math.min(window.innerWidth - size, at.x));
      if (at.y >= floor - 1) return place(el, x, floor, at.spin);
      place(el, x, at.y, at.spin);
      go("moving");
      stop = simulate(el, { vx: 0, vy: 0 }, playPlatforms(), () => go("resting"));
    };
    window.addEventListener("resize", refit);
    return () => (window.removeEventListener("resize", refit), stop());
  }, []);

  const landed = state !== "waiting" && state !== "entering";

  // drag and throw
  useEffect(() => {
    const el = ball.current;
    if (!el || !landed) return;
    return makeThrowable(el, {
      canStart: () => now.current === "resting",
      onStart: () => go("moving"),
      onEnd: () => go("resting"),
    });
  }, [landed]);

  // scrolling moves Poky, always vertically: on the floor it hops straight up (higher for a faster
  // scroll); on top of a piece, the piece slides away under it and it falls to the floor
  useEffect(() => {
    if (!landed || reducedMotion()) return;
    let lastY = window.scrollY;
    let lastT = performance.now();
    let stop = () => {};
    const onScroll = () => {
      const t = performance.now();
      const speed = (window.scrollY - lastY) / Math.max(16, t - lastT) * 1000; // px/s, + = down
      lastY = window.scrollY;
      lastT = t;
      const el = ball.current;
      if (!el || riding.current || now.current !== "resting") return;
      const onPiece = positionOf(el).y < restOf(el).y - 1;
      if (!onPiece && Math.abs(speed) < 150) return; // on the floor: only a real scroll makes it hop, not drift. Up on something: any scroll moves it away under it
      const push = Math.min(1, (Math.abs(speed) - 150) / 3000); // 0 (gentle) → 1 (flick)
      go("moving");
      // floor only while scrolling, since the pieces are moving
      stop = simulate(el, { vx: 0, vy: onPiece ? 0 : -(180 + 1100 * push) }, playPlatforms(), () => go("resting"));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => (window.removeEventListener("scroll", onScroll), stop());
  }, [landed]);

  // idle
  useEffect(() => {
    if (!landed || entrance === "hero") return; // Home: no idle hop and no "Drag Poky" (the hello stays up instead)
    let timer = 0;
    let stop = () => {};
    let armed = true;
    const arm = () => {
      window.clearTimeout(timer);
      armed = true;
      timer = window.setTimeout(() => {
        const el = ball.current;
        if (!el || !armed || !introDone.current || now.current !== "resting" || document.hidden || document.querySelector(".gallery-view")) return;
        armed = false;
        if (reducedMotion()) return go("resting", "drag");
        go("moving");
        stop = idleHop(el, () => go("resting", "drag"));
      }, IDLE_MS);
    };
    const events = ["pointermove", "pointerdown", "keydown", "scroll", "touchstart"] as const;
    events.forEach((e) => window.addEventListener(e, arm, { passive: true }));
    arm();
    return () => {
      window.clearTimeout(timer);
      stop();
      events.forEach((e) => window.removeEventListener(e, arm));
    };
  }, [landed, entrance]);

  // hero: at the bottom of the page Poky plays the end-of-page round itself, from wherever it is: along the footer
  // line, onto "Say hi!", across and back to its corner (playBall.ts), then "Ask me about Rana"
  useEffect(() => {
    if (entrance !== "hero") return;
    let done = false;
    let stop = () => {};
    const check = () => {
      const el = ball.current;
      if (done || !el || now.current !== "resting" || reducedMotion()) return;
      if (window.scrollY + window.innerHeight < document.documentElement.scrollHeight - 8) return;
      done = true;
      riding.current = false; // off the line for the round
      const { r } = restOf(el);
      const at = positionOf(el);
      go("moving");
      stop = playBall(el, {
        home: () => ({ x: restOf(el).x + r, y: restOf(el).y + r }),
        from: { x: at.x + r, y: at.y + r },
        done: () => {
          settle(el); // docked in its corner
          go("resting", "about");
        },
      });
    };
    const tick = window.setInterval(check, 400);
    window.addEventListener("scroll", check, { passive: true });
    return () => {
      window.clearInterval(tick);
      window.removeEventListener("scroll", check);
      stop();
    };
  }, [entrance]);

  // at rest (every page), Poky leans a little toward the cursor, as if it is watching it, and braces when it is close
  useEffect(() => {
    const el = ball.current;
    if (state !== "resting" || !el || reducedMotion()) return;
    const lean = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const b = el.getBoundingClientRect();
      const dx = e.clientX - (b.left + b.width / 2), dy = e.clientY - (b.top + b.height / 2);
      const d = Math.hypot(dx, dy) || 1, k = Math.min(1, 180 / d) * Math.min(1, d / 40);
      el.style.setProperty("--lx", `${((dx / d) * 5 * k).toFixed(1)}px`);
      el.style.setProperty("--ly", `${((dy / d) * 5 * k).toFixed(1)}px`);
      el.classList.toggle("is-near", d < 90); // close enough to grab: it braces, a tiny squash
    };
    window.addEventListener("pointermove", lean, { passive: true });
    return () => {
      window.removeEventListener("pointermove", lean);
      el.style.removeProperty("--lx");
      el.style.removeProperty("--ly");
      el.classList.remove("is-near");
    };
  }, [entrance, state]);

  const core = state === "resting" && (!!tip || hover);
  return (
    <div className="poky">
      {state === "chatting" ? <PokyChat starters={starters} onClose={() => (go("resting"), ball.current?.focus())} /> : null}
      <button
        ref={ball}
        type="button"
        data-state={state}
        className={["poky__ball", landed && "is-in is-landed", core && "is-talking"].filter(Boolean).join(" ")}
        hidden={state === "chatting"}
        aria-label="Ask Poky"
        aria-expanded={state === "chatting"}
        onClick={() => now.current === "resting" && go("chatting")}
      >
        <PokyMark />
        {tip && state === "resting" ? (
          <span className="poky__tip" role="status">
            {tip === "note" ? note : TIPS[tip]}
          </span>
        ) : null}
      </button>
    </div>
  );
}
