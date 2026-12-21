import { useEffect, useRef, useState } from "react";
import { idleHop } from "./idleHop";
import { playPlatforms, simulate } from "./physics";
import { kickIn } from "./kickIn";
import { PokyChat } from "./PokyChat";
import { PokyMark } from "./PokyMark";
import { PokyFace } from "./PokyFace";
import { startFaces, type FaceApi } from "./faceController";
import { arcTo, isAway, place, positionOf, reducedMotion, restOf, ripple, settle, squash } from "./stage";
import { makeThrowable } from "./throwBall";
import { SUMMON, type SummonDetail } from "./summon";
import { playBall } from "../ball/playBall";
import { threadRide } from "../threadRide";
import { entranceWanted } from "../heroIntro";

// Poky: Rana's AI chat, as a ball. One set of states drives everything (see the design system):
//
//   state     | what it is                                  | tip
//   ----------|---------------------------------------------|-----------
//   waiting   | before the entrance                         | none
//   entering  | dribbled in from the left                   | none
//   resting   | still, on the floor or a piece              | Ask / Drag
//   moving    | dragged, thrown, flying, jumping            | none
//   chatting  | chat open; the ball hides, mark in header   | none
// Its face follows what it is doing (faceController.ts on the ball, PokyChat.tsx in the chat header).
//
// Tips: on Home, after the end round it settles on the line and shows "Ask Poky!" (no "Drag Poky!" there).
// Elsewhere: "Ask Poky!" on entrance; after settling "Ask me about Rana", then 5s later "Drag Poky!"; "Drag Poky!"
// after 10s idle.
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
//   hero      Home on the web: drops onto the headline, hops along it and down, and stays put while you read; at the
//             bottom of the page it plays the end-of-page round and stays on the footer line
//   thread    case studies on desktop: rolls in along the thread's first run and rides the line as you read, then
//             falls off its end (see "rail" below). Without the thread (phones, tablets): "end".

type State = "waiting" | "entering" | "resting" | "moving" | "chatting";
const TIPS = {
  note: "",
  ask: "Ask Poky!",
  drag: "psst, drag me",
  talk: "I can talk too",
  about: "Ask me about Rana",
  hello: "help me get to the bottom",
  idle: "Take your time. I live here.",
};
type Tip = keyof typeof TIPS;
const IDLE_MS = 10000;
const TIP_MS = 6000;
const DRAG_TIP_MS = 4000;
const UNTOUCHED_MS = 8000; // Poky resting and untouched this long: the "drag me" hint (or "I can talk too" on touch)
const QUIET_MS = 30000; // no input at all this long: now and then, "Take your time. I live here."
const WHEE_SPEED = 900; // px/s: a throw at least this fast can make Poky shout "whee!"

// hints across the whole visit (every page): "psst, drag me" at most twice and never on touch screens, "I can talk too"
// once; all hints stop once the visitor has both dragged Poky and opened the chat. Now and then, for fun: "whee!" on a
// fast throw (1 in 4, at most twice a visit) and "Take your time. I live here." after a quiet spell (1 in 2, once a visit)
const visit = { dragTips: 0, talked: false, dragged: false, chatted: false, whees: 0, quietSaid: false };
const hintsOver = () => visit.dragged && visit.chatted;
const touchOnly = () => window.matchMedia("(hover: none), (pointer: coarse)").matches;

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
  notes?: string[]; // case studies: what Poky says when it has fallen off the line and landed
}) {
  const ball = useRef<HTMLButtonElement>(null);
  const [state, setState] = useState<State>("waiting");
  const [tip, setTip] = useState<Tip | null>(null);
  const [hover, setHover] = useState(false);
  const [note, setNote] = useState("");
  const [whee, setWhee] = useState(false); // "whee!" while it flies from a fast throw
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

  // the faces (faceController.ts): from the first frame, so the entrance already has them
  const faces = useRef<FaceApi | null>(null);
  useEffect(() => {
    const el = ball.current;
    if (!el) return;
    faces.current = startFaces(el);
    return () => {
      faces.current?.stop();
      faces.current = null;
    };
  }, []);

  // hints. One tip at a time, only while Poky rests (so never while the chat is open)
  const tipNow = useRef<Tip | null>(null);
  tipNow.current = tip;
  const [wiggle, setWiggle] = useState(false);
  // "I can talk too", with a happy face: once a visit
  const talkTip = () => {
    if (visit.talked || hintsOver() || now.current !== "resting" || tipNow.current) return;
    visit.talked = true;
    setTip("talk");
    faces.current?.cue("happy", 2600);
  };
  // "psst, drag me": a little wiggle, and Poky looks up at its tip. At most twice a visit, never on touch screens
  // (there it says "I can talk too" instead)
  const dragTip = () => {
    if (hintsOver() || now.current !== "resting" || tipNow.current) return;
    if (touchOnly()) return talkTip();
    if (visit.dragged || visit.dragTips >= 2) return;
    visit.dragTips += 1;
    setTip("drag");
    if (!reducedMotion()) setWiggle(true);
  };
  useEffect(() => {
    if (!wiggle) return;
    const t = window.setTimeout(() => setWiggle(false), 700);
    return () => window.clearTimeout(t);
  }, [wiggle]);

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
      // hops down and says hello, then stays put at the bottom of the screen while you read (a page opened part-way down,
      // or reduced motion: it is just there). At the bottom of the page it plays the end-of-page round itself, from where it is (see below).
      root.classList.add("poky-hero");
      const el = ball.current;
      if (!el) return () => root.classList.remove("poky-hero");
      const play = entranceWanted();
      const timers: number[] = [];
      const later = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));
      // the entrance is over: hello, and a scroll no longer has anything to cut short
      const hello = () => {
        cancelAnimationFrame(track);
        window.removeEventListener("scroll", dropNow);
        go("resting");
        // a beat after it has landed and is still, and only if you are still at the top: once you are scrolling down
        // you are already doing what it would ask
        later(300, () => now.current === "resting" && window.scrollY < 40 && setTip("hello"));
      };
      let scrolledFirst = false; // the reader scrolled before the entrance began
      let gone = false; // unmounted (or React's second mount in development) before the fonts were in
      // where it waits while you read: at the bottom of the screen, under the line's turn round the headline's left
      const restX = () => {
        const svg = document.querySelector<SVGSVGElement>(".reading-path");
        const x = Number(svg?.dataset.restX);
        if (!svg || !x) return window.innerWidth * 0.1;
        return svg.getBoundingClientRect().left + x; // the line's own coordinates
      };
      const spot = () => {
        const { r, y: floor } = restOf(el);
        return { x: Math.max(0, Math.min(window.innerWidth - 2 * r, restX() - r)), y: floor };
      };
      // how fast it is moving right now, so a scroll mid-hop lets it carry on along its arc instead of stopping dead
      let vel = { vx: 0, vy: 0 };
      let track = 0;
      const trackSpeed = () => {
        let last = positionOf(el), lastT = performance.now();
        const tick = (t: number) => {
          const p = positionOf(el), dt = (t - lastT) / 1000;
          if (dt > 0.001) vel = { vx: (p.x - last.x) / dt, vy: (p.y - last.y) / dt };
          last = p;
          lastT = t;
          track = requestAnimationFrame(tick);
        };
        track = requestAnimationFrame(tick);
      };
      const settleThere = () => {
        stop();
        timers.forEach(window.clearTimeout);
        const at = spot();
        el.classList.add("is-in");
        place(el, at.x, at.y, 0);
        hello();
      };
      const enter = () => {
        const word = document.querySelector<HTMLElement>(".home-hero__title em");
        const w = word?.getBoundingClientRect();
        const { r, size } = restOf(el);
        el.classList.add("is-in");
        go("moving");
        trackSpeed();
        if (!word || !w || scrolledFirst || window.scrollY > 8 || w.bottom < 0) {
          // the headline is not where it was (or not on screen): it just drops in at its spot
          place(el, spot().x, -size, 0);
          return (stop = simulate(el, { vx: 0, vy: 0 }, [], () => hello()));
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
            stop = simulate(el, { vx, vy: down.vy }, [], () => hello());
          });
        };
      };
      if (play) {
        // as soon as the page has painted and its fonts are in (the headline's size is final): no fixed wait
        const ready = document.fonts?.ready ?? Promise.resolve();
        ready.then(() => requestAnimationFrame(() => requestAnimationFrame(() => !gone && later(80, enter))));
      } else later(250, settleThere); // after the line has its dot
      // scrolled while it is still hopping on the headline: the headline has moved away from under it, so it carries on
      // from where it is, at the speed it had (no stop in mid-air, no jump cut), lands at the bottom of the screen and
      // says hello
      const dropNow = () => {
        if (now.current === "waiting") return void (scrolledFirst = true); // not in yet: it will just drop in
        if (now.current !== "moving" || document.querySelector(".poky__ball[data-held]")) return;
        window.removeEventListener("scroll", dropNow);
        stop();
        timers.forEach(window.clearTimeout);
        const cap = (v: number) => Math.max(-700, Math.min(700, v));
        stop = simulate(el, { vx: cap(vel.vx) * 0.8, vy: cap(vel.vy) }, [], () => hello());
      };
      window.addEventListener("scroll", dropNow, { passive: true });
      return () => {
        gone = true;
        cancelAnimationFrame(track);
        window.removeEventListener("scroll", dropNow);
        stop();
        timers.forEach(window.clearTimeout);
        root.classList.remove("poky-hero");
      };
    }
    const mode = entrance === "thread" ? (window.matchMedia("(min-width: 1025px)").matches ? "rail" : "end") : entrance;
    if (mode === "rail") {
      // Case studies on desktop: Poky rolls in from the left edge of the screen along the thread's first run (the line
      // above the card) and sits on it while you read. Near the end of the story (85%) it rolls along to the corner,
      // round it, falls off where the line turns down, stays where it lands and says its comment (Pulse only).
      // Drag it off or open it and it is just Poky.
      // Reduced motion, or a page opened part-way down: it is simply in its corner.
      const el = ball.current;
      if (!el) return;
      const timers: number[] = [];
      let raf = 0;
      let L = 0; // where Poky is along the line (path length)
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
        stop = simulate(el, { vx: Math.max(0, Math.min(700, v.x)), vy: Math.max(0, Math.min(900, v.y)) }, [], () => {
          // it stays where it lands, and says its comment there (Pulse: "so, what do you think 👀")
          if (!notes?.[0]) return go("resting", "about");
          setNote(notes[0]);
          go("resting", "note");
        });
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
          if (now.current !== "resting" || document.querySelector(".poky__ball[data-held]")) return void ((free = true), (riding.current = false), unlock());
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
      // sits on the line above the card while you read; rolls off near the end
      const ride = () => {
        raf = 0;
        if (free || rolling) return;
        if (now.current !== "resting" || document.querySelector(".poky__ball[data-held]")) return void ((free = true), (riding.current = false), unlock()); // picked up or chatting: it is just Poky now
        const R = threadRide.current;
        if (!R) return void (raf = requestAnimationFrame(ride)); // the line is being re-laid (a resize): wait for it
        put(); // stays put on the line (the line itself does not move while the card is pinned)
        const f = (R.drawn() - R.top) / R.down; // how far through the story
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

  // a tip shows for a while, then hides ("hello" stays until you start scrolling down: you are doing what it asks)
  useEffect(() => {
    if (!tip) return;
    if (tip === "hello") {
      const y0 = window.scrollY;
      const onScroll = () => Math.abs(window.scrollY - y0) > 24 && setTip((t) => (t === "hello" ? null : t));
      window.addEventListener("scroll", onScroll, { passive: true });
      return () => window.removeEventListener("scroll", onScroll);
    }
    const hide = window.setTimeout(() => setTip(null), tip === "drag" ? DRAG_TIP_MS : TIP_MS);
    return () => window.clearTimeout(hide);
  }, [tip]);

  // resting and untouched for a while: the drag hint (Home waits for its hello to go first)
  useEffect(() => {
    if (state !== "resting" || tip) return;
    const t = window.setTimeout(dragTip, UNTOUCHED_MS);
    return () => window.clearTimeout(t);
  }, [state, tip]);
  // Home: once the visitor scrolls past the hero, the drag hint too (if Poky is free to show it)
  useEffect(() => {
    if (entrance !== "hero") return;
    const onScroll = () => {
      if (window.scrollY < window.innerHeight * 0.8) return;
      window.removeEventListener("scroll", onScroll);
      window.setTimeout(dragTip, 400); // after the hello has faded
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [entrance]);

  // a tip never just vanishes: when it goes (timed out, Poky moves, you scroll) it fades out first
  const visibleTip = tip && state === "resting" ? tip : null;
  const [shownTip, setShownTip] = useState<{ tip: Tip; leaving: boolean } | null>(null);
  useEffect(() => {
    if (visibleTip) return setShownTip({ tip: visibleTip, leaving: false });
    setShownTip((s) => (s ? { ...s, leaving: true } : s));
    const gone = window.setTimeout(() => setShownTip(null), 220);
    return () => window.clearTimeout(gone);
  }, [visibleTip]);

  // after settle: "Ask me about Rana", then at least 5s before the drag hint
  useEffect(() => {
    if (state !== "resting" || tip !== "about" || entrance === "hero") return;
    const t = window.setTimeout(() => {
      if (now.current !== "resting") return;
      introDone.current = true;
      setTip(null);
      window.setTimeout(dragTip, 250); // the "about" tip fades first: one tip at a time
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
  // down under it, it simply falls to the new floor. A ResizeObserver on a screen-sized box runs after the new
  // layout and before it is painted, so not even one frame shows Poky in the wrong place (a resize event can
  // arrive a frame late)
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
    const screen = document.createElement("div");
    screen.style.cssText = "position:fixed;inset:0;pointer-events:none;visibility:hidden";
    document.body.appendChild(screen);
    const ro = new ResizeObserver(refit);
    ro.observe(screen);
    window.addEventListener("resize", refit);
    return () => (window.removeEventListener("resize", refit), ro.disconnect(), screen.remove(), stop());
  }, []);

  const landed = state !== "waiting" && state !== "entering";

  // drag and throw
  useEffect(() => {
    const el = ball.current;
    if (!el || !landed) return;
    return makeThrowable(el, {
      canStart: () => now.current === "resting",
      onStart: () => ((visit.dragged = true), go("moving")),
      onEnd: () => (go("resting"), window.setTimeout(talkTip, 300)), // after the first throw: "I can talk too"
      onThrow: (speed) => {
        if (speed < WHEE_SPEED || visit.whees >= 2 || Math.random() > 0.25) return;
        visit.whees += 1;
        setWhee(true);
      },
    });
  }, [landed]);

  // scrolling moves Poky, always vertically: on the floor it hops straight up (higher for a faster
  // scroll); on top of a piece, the piece slides away under it and it falls to the floor
  useEffect(() => {
    if (!landed || reducedMotion() || entrance === "hero") return; // Home: it stays put at the bottom while you read
    let lastY = window.scrollY;
    let lastT = performance.now();
    let stop = () => {};
    const onScroll = () => {
      const t = performance.now();
      const speed = (window.scrollY - lastY) / Math.max(16, t - lastT) * 1000; // px/s, + = down
      lastY = window.scrollY;
      lastT = t;
      const el = ball.current;
      if (!el || riding.current || now.current !== "resting" || Math.abs(speed) < 150) return; // a real scroll, not drift
      const onPiece = positionOf(el).y < restOf(el).y - 1;
      const push = Math.min(1, (Math.abs(speed) - 150) / 3000); // 0 (gentle) → 1 (flick)
      go("moving");
      // floor only while scrolling, since the pieces are moving
      stop = simulate(el, { vx: 0, vy: onPiece ? 0 : -(180 + 1100 * push) }, playPlatforms(), () => go("resting"));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => (window.removeEventListener("scroll", onScroll), stop());
  }, [landed, entrance]);

  // "whee!": shown for a moment while it flies; the bubble keeps its side so it doesn't flip mid-air
  useEffect(() => {
    const el = ball.current;
    if (!whee || !el) return;
    el.dataset.sideLock = "1";
    const t = window.setTimeout(() => setWhee(false), 1100);
    return () => {
      window.clearTimeout(t);
      delete el.dataset.sideLock;
    };
  }, [whee]);

  // a quiet spell (no input for QUIET_MS) while Poky rests with nothing to say: now and then, "Take your time. I live here."
  useEffect(() => {
    if (!landed) return;
    let timer = 0;
    const arm = () => {
      window.clearTimeout(timer);
      if (visit.quietSaid) return;
      timer = window.setTimeout(() => {
        if (visit.quietSaid || now.current !== "resting" || tipNow.current || document.hidden) return;
        visit.quietSaid = true; // one roll a visit: half the time it stays quiet
        if (Math.random() < 0.5) setTip("idle");
      }, QUIET_MS);
    };
    const events = ["pointermove", "pointerdown", "keydown", "scroll", "touchstart"] as const;
    events.forEach((e) => window.addEventListener(e, arm, { passive: true }));
    arm();
    return () => (window.clearTimeout(timer), events.forEach((e) => window.removeEventListener(e, arm)));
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
        if (reducedMotion()) return dragTip();
        go("moving");
        stop = idleHop(el, () => (go("resting"), window.setTimeout(dragTip, 200)));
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

  // hero: at the bottom of the page Poky does a small hop where it sits, then plays the end-of-page round: along the
  // footer line, onto "Say hi!", then a couple of hops back on the line, where it stays (playBall.ts), then "Ask me
  // about Rana".
  // Scrolled back up mid-round: the round stops where Poky is and real physics takes over, so it keeps its speed and
  // bounces on the line (moving with the page) until it settles. The round plays once per visit to the page: the first
  // time you reach the bottom, never again after scrolling up and back down.
  // Left resting up on the line, a later scroll drops it to the bottom of the screen.
  useEffect(() => {
    if (entrance !== "hero") return;
    let playing = false;
    let armed = true; // the round plays once: the first time you reach the bottom
    let readySince = 0; // when the line and "Say hi!" were both there
    let inRound = false; // past the small hop: playBall moves it, and `live` says where it is
    let stop = () => {};
    const live = { x: 0, y: 0, vx: 0, vy: 0 };
    const atBottom = () => window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 8;
    const check = () => {
      const el = ball.current;
      if (playing || !armed || !el || now.current !== "resting" || reducedMotion() || !atBottom()) return;
      if (document.querySelector(".poky__ball[data-held]")) return;
      // the stage has to be there first: the line fully drawn (it glides in after your scroll) and "Say hi!" fully
      // faded in, else Poky would land on words still arriving and on a line not drawn yet. Pages without the line
      // (phones) only wait for the words.
      const root = document.documentElement;
      if (root.classList.contains("has-reading-path") && !root.classList.contains("line-done")) return void (readySince = 0);
      const hi = document.querySelector(".hi__big");
      if (hi && root.classList.contains("has-reading-reveal") && !hi.classList.contains("is-reached")) return void (readySince = 0);
      if (!readySince) readySince = performance.now();
      if (performance.now() - readySince < 650) return; // "Say hi!" takes 0.6s to fade in once reached
      playing = true;
      armed = false;
      const { r } = restOf(el);
      const from = positionOf(el);
      go("moving");
      // a small hop where it sits (a "here we go"), then the round on "Say hi!" from where it lands (playBall.ts)
      const hop = arcTo(el, from.x, from.y, 70);
      stop = simulate(el, { vx: 0, vy: hop.vy }, [], () => {
        squash(el);
        const at = positionOf(el);
        Object.assign(live, { x: at.x + r, y: at.y + r, vx: 0, vy: 0 });
        inRound = true;
        stop = playBall(el, {
          home: () => ({ x: restOf(el).x + r, y: restOf(el).y + r }),
          from: { x: at.x + r, y: at.y + r },
          live,
          done: () => {
            playing = inRound = false;
            document.documentElement.classList.add("ball-pacman"); // from now on, scrolling back up, the line's tip is Pac-Man (ReadingPath)
            const rest = restOf(el);
            if (Math.abs(live.y - r - rest.y) < 1 && Math.abs(live.x - r - rest.x) < 1) settle(el); // no line: docked in its corner
            else {
              // sitting on the footer line: put it exactly on the line as it is now, wherever the round thought it was
              // (the footer can still be settling in while the round plays)
              const floorY = Number(document.querySelector<SVGElement>(".reading-path")?.dataset.floorY);
              const lineY = floorY ? floorY - window.scrollY : NaN;
              const y = Number.isFinite(lineY) && Math.abs(lineY - (live.y + r)) < 120 ? lineY - 2 * r : live.y - r;
              place(el, live.x - r, y, positionOf(el).spin); // keep its tilt: snapping it to 0 flicked the face
            }
            go("resting");
            // a beat once it is still, then the tip (not the instant it lands)
            window.setTimeout(() => now.current === "resting" && setTip("ask"), 650);
          },
        });
      });
    };
    // scrolled up while it plays: cut the round short and let it fall and bounce on the line from where it is
    const cut = () => {
      const el = ball.current;
      if (!playing || !el || atBottom()) return;
      stop();
      const { r } = restOf(el);
      const at = positionOf(el);
      if (inRound) place(el, live.x - r, live.y - r, at.spin); // the round drew it itself: put it where it is
      const v = inRound ? { vx: live.vx * 0.6, vy: live.vy } : { vx: 0, vy: 0 };
      playing = inRound = false;
      stop = simulate(el, v, playPlatforms(), () => go("resting"), true);
    };
    // resting up on the line (or a card) after that: the page moves it away, so it drops to the bottom of the screen
    const drop = () => {
      const el = ball.current;
      if (playing || !el || now.current !== "resting" || !isAway(el) || atBottom()) return;
      if (positionOf(el).y >= restOf(el).y - 1) return;
      go("moving");
      stop = simulate(el, { vx: 0, vy: 0 }, [], () => go("resting"));
    };
    const onScroll = () => {
      cut();
      drop();
      check();
    };
    const tick = window.setInterval(check, 150); // often enough that it starts soon after the stage is ready
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearInterval(tick);
      window.removeEventListener("scroll", onScroll);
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

  return (
    <div className="poky">
      {state === "chatting" ? <PokyChat starters={starters} onClose={() => (go("resting"), ball.current?.focus())} /> : null}
      <button
        ref={ball}
        type="button"
        data-state={state}
        className={["poky__ball", landed && "is-in is-landed", state === "resting" && hover && "is-hovered", wiggle && "is-wiggling"].filter(Boolean).join(" ")}
        hidden={state === "chatting"}
        aria-label="Ask Poky"
        aria-expanded={state === "chatting"}
        onClick={() => now.current === "resting" && ((visit.chatted = true), go("chatting"))}
      >
        <PokyMark />
        <PokyFace />
        {whee && state === "moving" && !shownTip ? (
          <span className="poky__tip" role="status">
            whee!
          </span>
        ) : null}
        {shownTip ? (
          <span className={shownTip.leaving ? "poky__tip is-leaving" : "poky__tip"} role="status">
            {shownTip.tip === "note" ? note : TIPS[shownTip.tip]}
          </span>
        ) : null}
      </button>
    </div>
  );
}
