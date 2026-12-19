import { useState } from "react";
import { Link } from "react-router-dom";

export type Work = {
  key: string;
  name: string;
  to: string;
  description: string;
  page: { src: string; alt: string; ratio: number }; // the case study page itself, top first (ratio = height / width)
};

// One project on Home: a window onto the case study page. At rest the page sits softly blurred behind the project's
// name and one line. Hover it (or tab to it) and it comes into focus and scrolls down at an easy reading pace: a
// preview of the page. With reduced motion it comes into focus but stays still.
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
          <img
            className="work-card__page"
            src={item.page.src}
            alt={item.page.alt}
            loading="lazy"
            decoding="async"
            style={{ ["--shot" as string]: item.page.ratio.toFixed(4), ["--read" as string]: read }}
          />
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
