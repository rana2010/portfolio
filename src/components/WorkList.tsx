import { WorkCard, type Work } from "./WorkCard";

export const work: Work[] = [
  {
    key: "pulse",
    name: "Pulse",
    to: "/work/pulse",
    description: "Everything agents need in one workspace, and 20% lower handling\u00a0time",
    shot: { src: "/work/pulse-scroll.webp", light: "/work/pulse-scroll-light.webp", w: 1800, h: 4500 },
    alt: "A preview of the Pulse case study page",
  },
  {
    key: "analyst",
    name: "CS Analytics Bot",
    to: "/work/analyst",
    description: "Ask your support data a question. Try the live\u00a0demo",
    shot: { src: "/work/analyst-scroll.webp", light: "/work/analyst-scroll-light.webp", w: 1800, h: 2708 },
    alt: "A preview of the CS Analytics Bot case study page",
  },
  {
    key: "echo",
    name: "Ticket Creation",
    to: "/work/echo",
    description: "Three versions to get a form agents can fill\u00a0mid-call",
    shot: { src: "/work/echo-scroll.webp", light: "/work/echo-scroll-light.webp", w: 1800, h: 3576 },
    alt: "A preview of the Ticket Creation case study page",
  },
];

// Home's projects: Pulse in the middle, then CS Analytics Bot and Ticket Creation side by side (stacked on phones).
// The reading line (ReadingPath.tsx) runs behind Pulse, splits from its bottom, runs behind the two smaller ones and
// meets itself again under them.
export function WorkList() {
  return (
    <section className="work-list" id="work">
      <h2 className="sr-only">Work</h2>
      <ol className="work-list__grid">
        {work.map((item, i) => (
          <WorkCard key={item.key} item={item} big={i === 0} />
        ))}
      </ol>
    </section>
  );
}
