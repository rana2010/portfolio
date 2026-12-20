import { Link } from "react-router-dom";
import { asset } from "../asset";
import { CRAFT_WORDS } from "./handwriting";

// the three pieces that fan out over the words on hover: a peek at what's on the Handcrafted page
const peek = ["/images/hand/queen-falling.webp", "/images/hand/color-wheel.webp", "/images/hand/halftone.webp"];

// Home, after the projects: a link to Handcrafted written in Rana's own hand. The reading line (ReadingPath.tsx)
// curls into the start of the words and out of the end of them, so the words read as part of the line.
export function CraftTeaser() {
  return (
    <section className="craft-teaser">
      <h2 className="sr-only">Handcrafted</h2>
      <p className="craft-teaser__line">
        <Link className="craft-teaser__link" to="/handcrafted" viewTransition>
          <svg className="craft-teaser__words" viewBox={`0 0 ${CRAFT_WORDS.w} ${CRAFT_WORDS.h}`} role="img" aria-label="Check out my handcrafted work">
            <path fillRule="evenodd" d={CRAFT_WORDS.d} />
          </svg>
          <span className="craft-teaser__peek" aria-hidden="true">
            {peek.map((src) => (
              <img key={src} src={asset(src)} alt="" loading="lazy" decoding="async" />
            ))}
          </span>
        </Link>
      </p>
    </section>
  );
}
