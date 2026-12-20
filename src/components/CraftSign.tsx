import { useState } from "react";
import { Link } from "react-router-dom";
import { asset } from "../asset";
import { CRAFT_WORDS } from "./handwriting";

// Home's sign-off: "Check out my handcrafted work." in Rana's own hand. The reading line (ReadingPath.tsx) runs along
// the footer and hands over to a hand-drawn arrow, in the same pen, that points into the words. White; orange on hover,
// when a small window onto the Handcrafted page appears above it and slowly scrolls down the whole page (one tall
// capture of it, public/work/craft-scroll.webp; the scroll itself is CSS).
export function CraftSign() {
  const [peeking, setPeeking] = useState(false);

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
          <img className="craft-sign__screen" src={asset("/work/craft-scroll.webp")} alt="" width={480} height={944} loading="lazy" decoding="async" />
        </span>
      </Link>
    </p>
  );
}
