import { useState } from "react";
import { Link } from "react-router-dom";

export type Work = {
  key: string;
  name: string;
  to: string;
  context: string;
  description: string;
  cover: { src: string; alt: string }; // the project's key screen, softly blurred behind the words
  page: { src: string; ratio: number }; // the case study page itself, top first (ratio = height / width)
};

// One project on Home: a window onto the case study. At rest the key screen sits softly blurred behind the project's
// name and line. Hover it (or tab to it) and the case study page itself comes up in the window and scrolls down at
// an easy reading pace: a preview of the page. With reduced motion the page shows, still.
export function WorkCard({ item, big }: { item: Work; big?: boolean }) {
  const [peeking, setPeeking] = useState(false);
  // the preview reads at about the same pace whatever the page's length
  const read = `${Math.max(6, (item.page.ratio - 0.625) * 9).toFixed(1)}s`;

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
          <img className="work-card__shot" src={item.cover.src} alt={item.cover.alt} loading="lazy" decoding="async" />
          <img
            className="work-card__page"
            src={item.page.src}
            alt=""
            loading="lazy"
            decoding="async"
            style={{ ["--shot" as string]: item.page.ratio.toFixed(4), ["--read" as string]: read }}
          />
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
