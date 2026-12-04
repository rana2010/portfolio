import { useEffect, useRef, useState } from "react";
import { idleHop } from "./idleHop";
import { kickIn } from "./kickIn";
import { PokyChat } from "./PokyChat";
import { PokyMark } from "./PokyMark";
import { reducedMotion, settle } from "./stage";
import { makeThrowable } from "./throwBall";

const IDLE_MS = 10000;
const TIPS = { ask: "Ask Poky!", drag: "Drag Poky!" };

// Poky: Rana's AI chat, as a ball. About 2.5s after the page opens it is dribbled in from the left,
// settles bottom-right and says "Ask Poky!". It shows its AI core while it introduces itself and on
// hover; the rest of the time it is just a ball that plays: drag and throw it. Leave the page alone
// for 10s and it says "Drag Poky!". A click opens the chat.
export function Poky({ delay = 2500 }: { delay?: number }) {
  const ball = useRef<HTMLButtonElement>(null);
  const busy = useRef(true); // the entrance counts as busy
  const openRef = useRef(false);
  const [landed, setLanded] = useState(false);
  const [tip, setTip] = useState<keyof typeof TIPS | null>(null);
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState(false);
  const [pressed, setPressed] = useState(false);
  openRef.current = open;

  // entrance
  useEffect(() => {
    let stop = () => {};
    const wait = window.setTimeout(() => {
      if (!ball.current) return;
      stop = kickIn(
        ball.current,
        () => {
          busy.current = false;
          setLanded(true);
          setTip("ask");
        },
        reducedMotion(),
      );
    }, delay);
    return () => (window.clearTimeout(wait), stop());
  }, [delay]);

  // the tip (and the AI core) shows for a while, then Poky is just a ball again
  useEffect(() => {
    if (!tip || open) return;
    const hide = window.setTimeout(() => setTip(null), 6000);
    return () => window.clearTimeout(hide);
  }, [tip, open]);

  // hover comes from where the mouse really is: the browser does not report "left" when Poky
  // moves or hides under a still cursor, so :hover and pointerleave can get stuck
  useEffect(() => {
    const track = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const over = !!ball.current && ball.current.contains(e.target as Node) && !busy.current;
      setHover((h) => (h === over ? h : over));
    };
    window.addEventListener("pointermove", track, { passive: true });
    return () => window.removeEventListener("pointermove", track);
  }, []);

  // Poky stays where it lands; if the window changes size, it goes back to its corner
  useEffect(() => {
    const home = () => ball.current && !busy.current && settle(ball.current);
    window.addEventListener("resize", home);
    return () => window.removeEventListener("resize", home);
  }, []);

  // drag and throw
  useEffect(() => {
    const el = ball.current;
    if (!el || !landed) return;
    return makeThrowable(el, {
      canStart: () => !busy.current && !openRef.current,
      onStart: () => ((busy.current = true), setTip(null), setHover(false)), // it flies out from under the cursor
      onEnd: () => (busy.current = false),
    });
  }, [landed]);

  // after 10s without input Poky jumps onto a piece (when there is room for a clean arc), lands,
  // stays there and says "Drag Poky!"; otherwise it just says it where it sits. Once per quiet spell.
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
        if (!el || !armed || busy.current || openRef.current || document.hidden || document.querySelector(".gallery-view")) return;
        armed = false;
        setTip(null);
        setHover(false);
        if (reducedMotion()) return setTip("drag");
        busy.current = true;
        stop = idleHop(el, () => {
          busy.current = false;
          setTip("drag"); // they have seen it move: tell them they can play with it
        });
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

  return (
    <div className="poky">
      {open ? <PokyChat onClose={() => (setOpen(false), setHover(false), ball.current?.focus())} /> : null}
      <button
        ref={ball}
        type="button"
        className={["poky__ball", landed && "is-in is-landed", (hover || pressed) && "is-talking"].filter(Boolean).join(" ")}
        hidden={open}
        aria-label="Ask Poky"
        aria-expanded={open}
        onClick={() => {
          if (busy.current) return;
          setOpen((o) => !o);
          setTip(null);
          setHover(false);
        }}
        onPointerEnter={(e) => {
          if (e.pointerType !== "mouse" || !landed || busy.current || open) return;
          setTip("ask");
        }}
        onPointerDown={() => {
          setPressed(true);
          const release = () => setPressed(false);
          window.addEventListener("pointerup", release, { once: true });
          window.addEventListener("pointercancel", release, { once: true });
        }}
      >
        <PokyMark />
        {tip && !open ? (
          <span className="poky__tip" role="status">
            {TIPS[tip]}
          </span>
        ) : null}
      </button>
    </div>
  );
}
