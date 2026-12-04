import { useEffect, useRef, useState } from "react";
import { kickIn } from "./kickIn";
import { PokyChat } from "./PokyChat";

// Poky: Rana's AI, as a ball. About 2.5s after the page opens it is kicked in from the left,
// settles bottom-right and says "Ask Poky!". Clicking it opens a small chat box.
export function Poky({ delay = 2500 }: { delay?: number }) {
  const ball = useRef<HTMLButtonElement>(null);
  const [landed, setLanded] = useState(false);
  const [tip, setTip] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let stop = () => {};
    const wait = window.setTimeout(() => {
      if (!ball.current) return;
      stop = kickIn(ball.current, () => {
        setLanded(true);
        setTip(true);
      });
    }, delay);
    return () => (window.clearTimeout(wait), stop());
  }, [delay]);

  useEffect(() => {
    if (!tip || open) return;
    const hide = window.setTimeout(() => setTip(false), 6000);
    return () => window.clearTimeout(hide);
  }, [tip, open]);

  return (
    <div className="poky">
      {open ? <PokyChat onClose={() => (setOpen(false), ball.current?.focus())} /> : null}
      {tip && !open ? (
        <span className="poky__tip" role="status">
          Ask Poky!
        </span>
      ) : null}
      <button
        ref={ball}
        type="button"
        className={landed ? "poky__ball is-in is-landed" : "poky__ball"}
        aria-label={open ? "Close chat with Poky" : "Ask Poky, Rana's AI"}
        aria-expanded={open}
        onClick={() => (setOpen((o) => !o), setTip(false))}
        onMouseEnter={() => landed && !open && setTip(true)}
      >
        <span className="poky__core" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      </button>
    </div>
  );
}
