import { useState, type CSSProperties } from "react";
import { Link, useNavigate } from "react-router-dom";
import { pokyPortal } from "./poky/pokyPortal";

export type Work = {
  key: string;
  name: string;
  to: string;
  description: string;
  shot: { src: string; w: number; h: number }; // one tall capture of the case study page, from the top down
  alt: string;
};

const FRAME = 10 / 16; // the card's window: height / width
const SECONDS_PER_SCREEN = 2.2; // the glide keeps the same reading speed whatever the page's length

// One project on Home: a window onto the case study page. At rest its first screen sits softly blurred under a dark
// veil, behind the project's name and one line (the same in light and dark mode). Hover it (or tab to it) and it comes
// into focus and glides down the page, the way you would scroll it (CSS, from --travel and --glide). With reduced
// motion it comes into focus and stays at the top.
export function WorkCard({ item, big }: { item: Work; big?: boolean }) {
  const [peeking, setPeeking] = useState(false);
  const navigate = useNavigate();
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
        onClick={(e) => {
          // a plain click: Poky's portal into the case study (new tab, cmd-click and so on behave as usual)
          if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
          e.preventDefault();
          const card = e.currentTarget.getBoundingClientRect();
          pokyPortal(() => navigate(item.to), card);
        }}
      >
        <span className={["work-card__frame", peeking && "is-peeking"].filter(Boolean).join(" ")}>
          <img className="work-card__screen" style={glide} src={item.shot.src} width={item.shot.w} height={item.shot.h} alt={item.alt} loading="lazy" decoding="async" />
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
