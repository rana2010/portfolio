import { positionOf, reducedMotion, restOf } from "./stage";

// Which face Poky shows (PokyFace.tsx), decided every frame from what it is really doing. Sets `data-face` on the ball
// (no attribute = no face: a plain ball) and moves the pupils. One face at a time; highest wins:
//   held      while it is being dragged
//   flying    moving fast (thrown or falling): over FLY px/s, until it slows below LAND px/s
//   on the go moving slower (the intro hops, idle hops, a roll): eyes open, looking where it is heading
//   a cue     dizzy after a hard, fast landing (1s); happy when it lands on the dotted line, reaches "Say hi!", or on
//             a cue from Poky.tsx ("I can talk too")
//   happy     the cursor is on it (is-hovered, set in Poky.tsx): a click opens the chat
//   at a tip  eyes open, looking up at its tip ("help me get to the bottom", "psst, drag me", "Ask Poky!")
//   sleepy    after 45s with no interaction; the cursor coming near wakes it with a blink
//   nearby    the cursor within 120px; the pupils follow it by up to 2px. It stays for 3.5s after the cursor leaves or
//             after it lands
//   none      otherwise
// While the chat is open the ball is hidden and the chat header's Poky has its own faces (PokyChat.tsx).
// Eyes open (nearby) blink every 3-5s for 120ms. Reduced motion: the faces stay, but no blinking or pupil following.
export type Face = "nearby" | "blink" | "held" | "flying" | "dizzy" | "happy" | "thinking" | "sleepy" | "chatting";
export type FaceApi = { cue: (face: Face, ms: number, look?: { x: number; y: number }) => void; stop: () => void };

const NEAR = 120; // px from the ball's centre
const STAY = 3500; // ms the eyes stay after the last interaction
const SLEEP = 45000; // ms with no interaction before it dozes off
const FLY = 650; // px/s to start looking "flying"
const LAND = 250; // px/s to stop: in between it keeps its face, so it never flickers at the top of a hop
const HARD = 1700; // px/s at impact: a hard, fast landing
const UNIT = 2; // svg units per px (60 units across a 30px ball)

export function startFaces(el: HTMLElement): FaceApi {
  const reduced = reducedMotion();
  const pupils = el.querySelector<SVGGElement>(".poky-face .pupils");
  let face: Face | null = null;
  let cue: { face: Face; until: number; look?: { x: number; y: number } } | null = null;
  let lastNear = -Infinity;
  let lastActive = performance.now();
  let sleeping = false;
  let cursor: { x: number; y: number } | null = null;
  let nextBlink = performance.now() + 3000 + Math.random() * 2000;
  let blinkUntil = 0;
  let last: { x: number; y: number; t: number } | null = null;
  let speed = 0;
  let heading = { x: 0, y: 0 }; // which way it is travelling, smoothed
  let wasMoving = false;
  let impact = 0;
  let flying = false;
  let flyingSince = 0;
  let raf = 0;

  const set = (f: Face | null) => {
    if (f === face) return;
    face = f;
    if (f) el.dataset.face = f;
    else delete el.dataset.face;
  };
  const centre = () => {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  };
  const lookAt = (dx: number, dy: number) => {
    if (!pupils) return;
    const d = Math.hypot(dx, dy);
    const k = d > 0.01 ? Math.min(2, d) / d : 0; // up to 2px
    pupils.setAttribute("transform", `translate(${(dx * k * UNIT).toFixed(2)} ${(dy * k * UNIT).toFixed(2)})`);
  };

  const frame = (t: number) => {
    raf = requestAnimationFrame(frame);
    const c = centre();
    if (last) {
      const dt = (t - last.t) / 1000;
      if (dt > 0) speed = speed * 0.5 + (Math.hypot(c.x - last.x, c.y - last.y) / dt) * 0.5;
      heading = { x: heading.x * 0.7 + (c.x - last.x) * 0.3, y: heading.y * 0.7 + (c.y - last.y) * 0.3 };
    }
    last = { x: c.x, y: c.y, t };
    const held = "held" in el.dataset;
    const state = el.dataset.state;
    const moving = state === "moving" || state === "entering";

    // a landing: hard and fast is dizzy; on the dotted line (or anywhere above the floor) is happy
    if (moving && !held) impact = speed;
    if (wasMoving && !moving && state === "resting") {
      if (impact > HARD) cue = { face: "dizzy", until: t + 1000 };
      else if (positionOf(el).y < restOf(el).y - 1) cue = { face: "happy", until: t + 1200 };
      impact = 0;
    }
    wasMoving = moving;

    // moving keeps the eyes open, and they stay open for a while after it lands (STAY), so a run of hops never makes
    // the face blink on and off
    if (moving) lastNear = t;
    const near = !!cursor && Math.hypot(cursor.x - c.x, cursor.y - c.y) < NEAR && state === "resting";
    if (near) {
      if (sleeping) (sleeping = false), (blinkUntil = t + 120); // woken by the cursor: a blink first
      lastNear = t;
      lastActive = t;
    }
    if (!sleeping && state === "resting" && t - lastActive > SLEEP) sleeping = true;

    // flying: on above FLY, off only below LAND (or when it stops moving), and for at least a quarter second
    if (!moving || held) flying = false;
    else if (!flying && speed > FLY) (flying = true), (flyingSince = t);
    else if (flying && speed < LAND && t - flyingSince > 250) flying = false;

    let f: Face | null;
    let look: { x: number; y: number } | null = null;
    if (held) f = "held";
    else if (flying) f = "flying";
    else if (cue && t < cue.until) (f = cue.face), (look = cue.look ?? null);
    else if (moving) (f = "nearby"), (look = { x: heading.x * 2, y: heading.y * 2 });
    else if (state === "resting" && el.classList.contains("is-hovered")) f = "happy";
    else if (state === "resting" && el.querySelector(".poky__tip:not(.is-leaving)")) {
      f = "nearby";
      look = { x: el.dataset.side === "right" ? 1.4 : -1.4, y: -1.4 }; // the tip sits on that side, a little above
      sleeping = false;
    } else if (sleeping) f = "sleepy";
    else if (state === "resting" && t - lastNear < STAY) f = "nearby";
    else f = null;
    if (cue && t >= cue.until) cue = null;

    // eyes open blink now and then
    if (f === "nearby" && !reduced) {
      if (t >= nextBlink) (blinkUntil = t + 120), (nextBlink = t + 3000 + Math.random() * 2000);
      if (t < blinkUntil) f = "blink";
    } else if (t < blinkUntil) f = "blink";
    set(f);

    if (f === "nearby") {
      if (look) lookAt(look.x, look.y);
      else if (!reduced && cursor) lookAt(cursor.x - c.x, cursor.y - c.y);
      else lookAt(0, 0);
    }
  };

  const onPointer = (e: PointerEvent) => {
    lastActive = performance.now();
    if (e.pointerType === "mouse") cursor = { x: e.clientX, y: e.clientY };
  };
  const onActive = () => (lastActive = performance.now());
  const onCue = (e: Event) => {
    const { face: f, ms } = (e as CustomEvent<{ face: Face; ms: number }>).detail;
    cue = { face: f, until: performance.now() + ms };
  };
  window.addEventListener("pointermove", onPointer, { passive: true });
  window.addEventListener("pointerdown", onPointer, { passive: true });
  window.addEventListener("keydown", onActive);
  window.addEventListener("scroll", onActive, { passive: true });
  el.addEventListener("poky-cue", onCue); // from playBall.ts: landing on "Say hi!"
  raf = requestAnimationFrame(frame);

  return {
    cue: (f, ms, look) => (cue = { face: f, until: performance.now() + ms, look }),
    stop: () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("keydown", onActive);
      window.removeEventListener("scroll", onActive);
      el.removeEventListener("poky-cue", onCue);
      delete el.dataset.face;
    },
  };
}
