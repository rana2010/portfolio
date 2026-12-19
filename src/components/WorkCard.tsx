import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

export type Work = {
  key: string;
  name: string;
  to: string;
  context: string;
  description: string;
  slides: { src: string; alt: string }[]; // the case study's key screens; the first is the cover
};

const SLIDE_MS = 2200; // a calm pace: long enough to take each screen in

// One project on Home: a window onto the case study. At rest the cover screen sits softly blurred behind the project's
// name and line. Hover it (or tab to it) and the blur lifts, the words step aside and it moves through the case
// study's key screens at a calm pace: a preview of what the page holds. With reduced motion: the cover, sharp, no cycling.
export function WorkCard({ item, big }: { item: Work; big?: boolean }) {
  const [shown, setShown] = useState(0);
  const [peeking, setPeeking] = useState(false);
  const timer = useRef(0);

  useEffect(() => {
    window.clearInterval(timer.current);
    if (!peeking || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setShown(0);
    setShown(1 % item.slides.length);
    timer.current = window.setInterval(() => setShown((i) => (i + 1) % item.slides.length), SLIDE_MS);
    return () => window.clearInterval(timer.current);
  }, [peeking, item.slides.length]);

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
          {item.slides.map((sl, i) => (
            <img
              key={sl.src}
              className={["work-card__shot", i === shown && "is-shown"].filter(Boolean).join(" ")}
              src={sl.src}
              alt={i === 0 ? sl.alt : ""}
              loading={i === 0 ? "lazy" : undefined}
              decoding="async"
            />
          ))}
          <span className="work-card__veil" aria-hidden="true" />
          <span className="work-card__body">
            <span className="work-card__context">{item.context}</span>
            <span className="work-card__name" style={{ viewTransitionName: `work-${item.key}` }}>
              {item.name}
              <svg className="work-card__arrow" viewBox="0 0 16 16" width="18" height="18" aria-hidden="true">
                <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <span className="work-card__meta">{item.description}</span>
          </span>
        </span>
      </Link>
    </li>
  );
}
