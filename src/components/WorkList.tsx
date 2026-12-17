import type { PointerEvent } from "react";
import { Link } from "react-router-dom";

// hovering a project says "you can open this" through the dots: a ripple spreads from the cursor
// (titles stay still; the dot grid also leans toward the cursor over anything clickable)
const tapDots = (e: PointerEvent) => {
  if (e.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  window.dispatchEvent(new CustomEvent("dot-ripple", { detail: { x: e.clientX, y: e.clientY, k: 0.6 } }));
};

export const work = [
  {
    name: "Pulse",
    to: "/work/pulse",
    context: "noon · Shipped",
    description: "AI · Customer Support Chat",
  },
  {
    name: "CS Analytics Bot",
    to: "/work/analyst",
    context: "noon · Internal tool",
    description: "AI analyst used for product discovery",
  },
  {
    name: "Ticket Creation",
    to: "/work/echo",
    context: "noon · In development",
    description: "Understanding user needs and iterating for the best UI",
  },
];

export function WorkList({ heading = "Selected work" }: { heading?: string }) {
  return (
    <section className="work-list" id="work">
      <div className="work-list__head">
        <h2>{heading}</h2>
      </div>
      <ol>
        {work.map((item) => (
          <li key={item.name}>
            <Link to={item.to} viewTransition onPointerEnter={tapDots}>
              <span className="work-list__context">{item.context}</span>
              <span className="work-list__name" style={{ viewTransitionName: `work-${item.to.split("/").pop()}` }}>{item.name}</span>
              <span className="work-list__meta">{item.description}</span>
              <span className="work-list__arrow" aria-hidden="true">
                →
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
