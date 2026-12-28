import { useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";

export type Work = {
  key: string;
  name: string;
  to: string;
  description: string;
  shot: { src: string; light: string; w: number; h: number }; // one tall capture of the case study page, from the top down, in dark and light mode
  alt: string;
};

const FRAME = 10 / 16; // the card's window: height / width
const SECONDS_PER_SCREEN = 3.2; // the glide keeps the same reading speed whatever the page's length

// One project on Home: a window onto the case study page. At rest its first screen sits softly blurred under a dark
// veil, behind the project's name and one line (the same in light and dark mode). Hover it (or tab to it) and it comes
// into focus and glides down the page, the way you would scroll it (CSS, from --travel and --glide). With reduced
// motion it comes into focus and stays at the top.
export function WorkCard({ item, big }: { item: Work; big?: boolean }) {
  const [peeking, setPeeking] = useState(false);
  const tall = item.shot.h / item.shot.w; // the capture's height / width
  const screens = tall / FRAME; // how many windows tall the capture is
  const glide = { "--travel": `${((1 - FRAME / tall) * -100).toFixed(2)}%`, "--glide": `${((screens - 1) * SECONDS_PER_SCREEN).toFixed(1)}s` } as CSSProperties;

  return (
    <li className={["work-card", big && "work-card--big"].filter(Boolean).join(" ")}>
      <Link
        to={item.to}
        viewTransition
        className="work-card__link"
        onPointerEnter={(e) => e.pointerType === "mouse" && setPeeking(true)}
        onPointerLeave={() => setPeeking(false)}
        onFocus={() => setPeeking(true)}
        onBlur={() => setPeeking(false)}
      >
        <span className={["work-card__frame", peeking && "is-peeking"].filter(Boolean).join(" ")}>
          {/* the capture in the site's current theme; the other one is hidden, so it never loads */}
          <img className="work-card__screen is-dark" style={glide} src={item.shot.src} width={item.shot.w} height={item.shot.h} alt={item.alt} loading="lazy" decoding="async" />
          <img className="work-card__screen is-light" style={glide} src={item.shot.light} width={item.shot.w} height={item.shot.h} alt={item.alt} loading="lazy" decoding="async" />
          <span className="work-card__veil" aria-hidden="true" />
          <span className="work-card__body">
            <span className="work-card__name" style={{ viewTransitionName: `work-${item.key}` }}>
              {item.name}
            </span>
            <span className="work-card__meta">{item.description}</span>
          </span>
        </span>
      </Link>
    </li>
  );
}
