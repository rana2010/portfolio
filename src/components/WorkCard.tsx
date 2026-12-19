import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";

export type Work = {
  key: string;
  name: string;
  to: string;
  context: string;
  description: string;
  shot: { src: string; alt: string; ratio: number }; // a tall stack of the project's key screens; ratio = height / width
};

// One project on Home: a window onto the project's key screens, scrolling slowly through them, then its name and one
// line. Pulse is the big one. The window scrolls only while it is on screen; with reduced motion it stays still.
export function WorkCard({ item, big }: { item: Work; big?: boolean }) {
  const card = useRef<HTMLLIElement>(null);
  useEffect(() => {
    const el = card.current;
    if (!el) return;
    const seen = new IntersectionObserver(([e]) => el.classList.toggle("is-away", !e.isIntersecting));
    seen.observe(el);
    return () => seen.disconnect();
  }, []);


  return (
    <li ref={card} className={["work-card", big && "work-card--big"].filter(Boolean).join(" ")}>
      <Link to={item.to} viewTransition className="work-card__link">
        <span className="work-card__frame">
          <img className="work-card__shot" src={item.shot.src} alt={item.shot.alt} loading="lazy" decoding="async" style={{ ["--shot" as string]: item.shot.ratio.toFixed(4) }} />
        </span>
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
      </Link>
    </li>
  );
}
