import { Link } from "react-router-dom";

// hovering (or focusing) a project: its title turns orange (CSS) and its ring on the reading line lights up
// (ReadingPath listens for "project-hover" with the project's index, or null when it ends)
const hover = (index: number | null) => window.dispatchEvent(new CustomEvent("project-hover", { detail: index }));

export const work = [
  {
    name: "Pulse",
    to: "/work/pulse",
    context: "noon · Shipped",
    description: "Customer support chat for agents, with AI built in",
  },
  {
    name: "CS Analytics Bot",
    to: "/work/analyst",
    context: "noon · Internal tool",
    description: "AI analyst that answers questions about support data",
  },
  {
    name: "Ticket Creation",
    to: "/work/echo",
    context: "noon · In development",
    description: "Ticket form for a new CRM, rebuilt after two failed versions",
  },
];

export function WorkList({ heading = "Selected work" }: { heading?: string }) {
  return (
    <section className="work-list" id="work">
      <div className="work-list__head">
        <h2>{heading}</h2>
      </div>
      <ol>
        {work.map((item, i) => (
          <li key={item.name}>
            <Link
              to={item.to}
              viewTransition
              onPointerEnter={() => hover(i)}
              onPointerLeave={() => hover(null)}
              onFocus={() => hover(i)}
              onBlur={() => hover(null)}
            >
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
