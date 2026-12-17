import { useEffect, useRef, type PointerEvent } from "react";
import { Link } from "react-router-dom";

// hovering a project says "you can open this" through the dots: the dots inside the row light up as a
// rectangle and one wave runs to its edges (DotField, "dot-box"). Titles stay still. Mouse only.
const sendBox = (el: Element | null) =>
  window.dispatchEvent(new CustomEvent("dot-box", { detail: el ? el.getBoundingClientRect().toJSON() : null }));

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
  const hovered = useRef<Element | null>(null);
  useEffect(() => {
    const follow = () => hovered.current && sendBox(hovered.current); // the row moves while you scroll
    window.addEventListener("scroll", follow, { passive: true });
    return () => {
      window.removeEventListener("scroll", follow);
      if (hovered.current) sendBox(null);
    };
  }, []);
  const enter = (e: PointerEvent<HTMLAnchorElement>) => {
    if (e.pointerType !== "mouse") return;
    hovered.current = e.currentTarget;
    sendBox(e.currentTarget);
  };
  const leave = () => {
    hovered.current = null;
    sendBox(null);
  };
  return (
    <section className="work-list" id="work">
      <div className="work-list__head">
        <h2>{heading}</h2>
      </div>
      <ol>
        {work.map((item) => (
          <li key={item.name}>
            <Link to={item.to} viewTransition onPointerEnter={enter} onPointerLeave={leave} onClick={leave}>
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
