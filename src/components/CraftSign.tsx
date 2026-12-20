import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { asset } from "../asset";
import { CRAFT_WORDS } from "./handwriting";

// the Handcrafted page as you see it on screen, from the top as you scroll down it
const screens = ["/work/craft-1.webp", "/work/craft-2.webp", "/work/craft-3.webp"];
const STEP_MS = 1600; // how long each screen stays before the preview "scrolls" to the next

// Home's sign-off: "Check out my handcrafted work." in Rana's own hand. The reading line (ReadingPath.tsx) runs along
// the footer and hands over to a hand-drawn arrow, in the same pen, that points into the words. White; orange on hover,
// when a small window onto the Handcrafted page appears above it and scrolls down it, like the project cards.
export function CraftSign() {
  const [peeking, setPeeking] = useState(false);
  const [at, setAt] = useState(0);

  useEffect(() => {
    setAt(0);
    if (!peeking || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const step = window.setInterval(() => setAt((i) => Math.min(i + 1, screens.length - 1)), STEP_MS);
    return () => window.clearInterval(step);
  }, [peeking]);

  return (
    <p className="craft-sign">
      <Link
        className="craft-sign__link"
        to="/handcrafted"
        viewTransition
        onPointerEnter={(e) => e.pointerType === "mouse" && setPeeking(true)}
        onPointerLeave={() => setPeeking(false)}
        onFocus={() => setPeeking(true)}
        onBlur={() => setPeeking(false)}
      >
        <svg className="craft-sign__words" viewBox={`${CRAFT_WORDS.x0} 0 ${CRAFT_WORDS.w} ${CRAFT_WORDS.h}`} role="img" aria-label="Check out my handcrafted work.">
          <path className="craft-sign__arrow" d={CRAFT_WORDS.arrow} strokeWidth={CRAFT_WORDS.stroke} />
          <path fillRule="evenodd" d={CRAFT_WORDS.d} />
          <path d={CRAFT_WORDS.dot} />
        </svg>
        <span className={["craft-sign__peek", peeking && "is-peeking"].filter(Boolean).join(" ")} aria-hidden="true">
          {screens.map((src, i) => (
            <img
              key={src}
              className={["craft-sign__screen", i < at && "is-past", i === at && "is-shown"].filter(Boolean).join(" ")}
              src={asset(src)}
              alt=""
              loading="lazy"
              decoding="async"
            />
          ))}
        </span>
      </Link>
    </p>
  );
}
