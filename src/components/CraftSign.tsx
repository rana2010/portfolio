import { Link } from "react-router-dom";
import { asset } from "../asset";
import { CRAFT_WORDS } from "./handwriting";

// the three pieces that fan out over the words on hover: a peek at what's on the Handcrafted page
const peek = ["/images/hand/queen-falling.webp", "/images/hand/color-wheel.webp", "/images/hand/halftone.webp"];

// Home's sign-off: "Check out my handcrafted work." in Rana's own hand, sitting on the footer line at its right end.
// The reading line (ReadingPath.tsx) runs along the footer and turns into the words, so the page ends in her writing.
export function CraftSign() {
  return (
    <p className="craft-sign">
      <Link className="craft-sign__link" to="/handcrafted" viewTransition>
        <svg className="craft-sign__words" viewBox={`0 0 ${CRAFT_WORDS.w} ${CRAFT_WORDS.h}`} role="img" aria-label="Check out my handcrafted work.">
          <path fillRule="evenodd" d={CRAFT_WORDS.d} />
          <path d={CRAFT_WORDS.dot} />
        </svg>
        <span className="craft-sign__peek" aria-hidden="true">
          {peek.map((src) => (
            <img key={src} src={asset(src)} alt="" loading="lazy" decoding="async" />
          ))}
        </span>
      </Link>
    </p>
  );
}
