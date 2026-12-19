import { WorkCard, type Work } from "./WorkCard";

export const work: Work[] = [
  {
    key: "pulse",
    name: "Pulse",
    to: "/work/pulse",
    context: "noon · Shipped",
    description: "Everything agents need in one workspace, and 20% lower handling\u00a0time",
    shot: { src: "/work/pulse-tall.webp", alt: "Pulse: the agent workspace, AI replies, the VIP queue and the team-lead dashboard", ratio: 3412 / 1200 },
  },
  {
    key: "analyst",
    name: "CS Analytics Bot",
    to: "/work/analyst",
    context: "noon · Internal tool",
    description: "Ask your support data a question. Try the live\u00a0demo",
    shot: { src: "/work/analyst-tall.webp", alt: "CS Analytics Bot: the start screen and two of its reports", ratio: 2250 / 1200 },
  },
  {
    key: "echo",
    name: "Ticket Creation",
    to: "/work/echo",
    context: "noon · CRM",
    description: "Three versions to get a form agents can fill\u00a0mid-call",
    shot: { src: "/work/echo-tall.webp", alt: "Ticket Creation: the final ticket form, step by step, with a missing required field", ratio: 2562 / 1200 },
  },
];

// Home's projects: Pulse large, then CS Analytics Bot and Ticket Creation side by side (stacked on phones).
// The reading line (ReadingPath.tsx) runs over Pulse, splits round the two smaller ones and meets again under them.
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
