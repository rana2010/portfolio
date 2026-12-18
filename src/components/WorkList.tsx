import { Link } from "react-router-dom";

// hovering the project name (or focusing the row): the title turns orange (CSS) and its ring lights up
// (ReadingPath listens for "project-hover" with the project's index, or null when it ends)
const hover = (index: number | null) => window.dispatchEvent(new CustomEvent("project-hover", { detail: index }));

export const work = [
  {
    name: "Pulse",
    to: "/work/pulse",
    context: "noon · Shipped",
    description: "Everything agents need in one workspace, and 20% lower handling\u00a0time",
  },
  {
    name: "CS Analytics Bot",
    to: "/work/analyst",
    context: "noon · Internal tool",
    description: "Ask your support data a question. Try the live\u00a0demo",
  },
  {
    name: "Ticket Creation",
    to: "/work/echo",
    context: "noon · CRM",
    description: "Three versions to get a form agents can fill\u00a0mid-call",
  },
];

export function WorkList() {
  return (
    <section className="work-list" id="work">
      <h2 className="sr-only">Work</h2>
      <ol>
        {work.map((item, i) => (
          <li key={item.name}>
            <Link
              to={item.to}
              viewTransition
              onFocus={() => hover(i)}
              onBlur={() => hover(null)}
            >
              <span className="work-list__context">{item.context}</span>
              <span
                className="work-list__name"
                style={{ viewTransitionName: `work-${item.to.split("/").pop()}` }}
                onPointerEnter={() => hover(i)}
                onPointerLeave={() => hover(null)}
              >
                {item.name}
              </span>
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
