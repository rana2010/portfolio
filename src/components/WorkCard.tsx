import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

export type Work = {
  key: string;
  name: string;
  to: string;
  description: string;
  screens: string[]; // the case study page as you see it on screen, from the top as you scroll down it
  alt: string;
};

const STEP_MS = 1900; // how long each screen stays before the page "scrolls" to the next

// One project on Home: a window onto the case study page. At rest its first screen sits softly blurred under a dark
// veil, behind the project's name and one line (the same in light and dark mode). Hover it (or tab to it) and it comes
// into focus and scrolls down the page, screen by screen, the way you would read it. With reduced motion it comes into
// focus and stays on the first screen.
export function WorkCard({ item, big }: { item: Work; big?: boolean }) {
  const [peeking, setPeeking] = useState(false);
  const [at, setAt] = useState(0);

  useEffect(() => {
    setAt(0);
    if (!peeking || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const step = window.setInterval(() => setAt((i) => Math.min(i + 1, item.screens.length - 1)), STEP_MS);
    return () => window.clearInterval(step);
  }, [peeking, item.screens.length]);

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
          {item.screens.map((src, i) => (
            <img
              key={src}
              className={["work-card__screen", i < at && "is-past", i === at && "is-shown"].filter(Boolean).join(" ")}
              src={src}
              alt={i === 0 ? item.alt : ""}
              loading="lazy"
              decoding="async"
            />
          ))}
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
