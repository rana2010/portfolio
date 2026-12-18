import { useEffect, useRef, useState } from "react";
import { idleHop } from "./idleHop";
import { GRAVITY, playPlatforms, simulate } from "./physics";
import { kickIn } from "./kickIn";
import { PokyChat } from "./PokyChat";
import { PokyMark } from "./PokyMark";
import { isAway, place, positionOf, reducedMotion, restOf, ripple } from "./stage";
import { makeThrowable } from "./throwBall";
import { SUMMON, type SummonDetail } from "./summon";
import { INTRO_DONE, onIntro } from "../heroIntro";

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
//   hero      Home on the web: it drops off the end of the reading line in the hero once the intro is done
//             (SignatureIntro), says hello and stays there until you play with it
//   thread    case studies on desktop: the reading thread's last dot swells into a white ball and Poky drops
//             out of it (see CaseThread.tsx). Without the thread (phones, tablets): "end".

type State = "waiting" | "entering" | "resting" | "moving" | "chatting";
const TIPS = { ask: "Ask Poky!", drag: "Drag Poky!", about: "Ask me about Rana", hello: "hi, I’m Poky! help me get to the bottom? 👇" };
type Tip = keyof typeof TIPS;
const IDLE_MS = 10000;
const TIP_MS = 6000;

type Entrance = "kick" | "summoned" | "end" | "thread" | "hero";

export function Poky({ delay = 2500, entrance = "kick", starters }: { delay?: number; entrance?: Entrance; starters?: string[] }) {
  const ball = useRef<HTMLButtonElement>(null);
  const [state, setState] = useState<State>("waiting");
  const [tip, setTip] = useState<Tip | null>(null);
  const [hover, setHover] = useState(false);
  const now = useRef<State>("waiting");
  now.current = state;
  const mustLeave = useRef(false); // after a move, the mouse has to leave Poky once before hover counts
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
      // the drop of ink at the end of the line: falls from the hero dot, squashes, bounces, says hello
      root.classList.add("poky-hero");
      const off = onIntro(INTRO_DONE, ({ instant }) => {
        const el = ball.current;
        if (!el || now.current !== "waiting") return;
        const dot = document.querySelector(".reading-path__head")?.getBoundingClientRect();
        const { r, y: floor } = restOf(el);
        const cx = dot && dot.width ? dot.left + dot.width / 2 : window.innerWidth * 0.72;
        const cy = dot && dot.width ? dot.top + dot.height / 2 : window.innerHeight * 0.3;
        const x = Math.max(0, Math.min(window.innerWidth - 2 * r, cx - r));
        el.classList.add("is-in");
        if (instant || reducedMotion()) {
          place(el, x, floor, 0);
          return go("resting", "hello");
        }
        place(el, x, Math.min(floor, cy - r), 0);
        go("moving");
        // the first touch-down: a squash and a ripple through the dots
        const fall = Math.max(0, floor - (cy - r));
        const hit = window.setTimeout(() => {
          ripple(x + r, floor + 2 * r, 1.1);
          el.querySelector(".poky-mark")?.animate(
            [{ scale: "1 1" }, { scale: "1.3 0.7", offset: 0.25 }, { scale: "0.92 1.1", offset: 0.6 }, { scale: "1 1" }],
            { duration: 420, easing: "ease-out" },
          );
        }, Math.sqrt((2 * fall) / GRAVITY) * 1000);
        const stopSim = simulate(el, { vx: 0, vy: 0 }, [], () => go("resting", "hello"));
        stop = () => (window.clearTimeout(hit), stopSim());
      });
      return () => (off(), stop(), root.classList.remove("poky-hero"));
    }
    const mode = entrance === "thread" ? (window.matchMedia("(min-width: 1025px)").matches ? "summoned" : "end") : entrance;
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
    if (state !== "resting" || tip !== "about") return;
    const t = window.setTimeout(() => {
      if (now.current !== "resting") return;
      introDone.current = true;
      go("resting", "drag");
    }, 5000);
    return () => window.clearTimeout(t);
  }, [state, tip]);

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
      if (!el || now.current !== "resting" || !isAway(el)) return; // at home the CSS corner already follows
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
      if (!el || now.current !== "resting" || Math.abs(speed) < 150) return; // a real scroll, not drift
      const onPiece = positionOf(el).y < restOf(el).y - 1;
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
    if (!landed) return;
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
  }, [landed]);

  // hero: at rest, Poky leans a little toward the cursor, as if it is watching it
  useEffect(() => {
    const el = ball.current;
    if (entrance !== "hero" || state !== "resting" || !el || reducedMotion()) return;
    const lean = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const b = el.getBoundingClientRect();
      const dx = e.clientX - (b.left + b.width / 2), dy = e.clientY - (b.top + b.height / 2);
      const d = Math.hypot(dx, dy) || 1, k = Math.min(1, 180 / d) * Math.min(1, d / 40);
      el.style.setProperty("--lx", `${((dx / d) * 5 * k).toFixed(1)}px`);
      el.style.setProperty("--ly", `${((dy / d) * 5 * k).toFixed(1)}px`);
    };
    window.addEventListener("pointermove", lean, { passive: true });
    return () => {
      window.removeEventListener("pointermove", lean);
      el.style.removeProperty("--lx");
      el.style.removeProperty("--ly");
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
            {TIPS[tip]}
          </span>
        ) : null}
      </button>
    </div>
  );
}
