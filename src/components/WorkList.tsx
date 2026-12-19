import { WorkCard, type Work } from "./WorkCard";

export const work: Work[] = [
  {
    key: "pulse",
    name: "Pulse",
    to: "/work/pulse",
    context: "noon · Shipped",
    description: "Everything agents need in one workspace, and 20% lower handling\u00a0time",
    cover: { src: "/pulse/workspace.webp", alt: "Pulse: the agent workspace with an AI summary, the chat and the conversation details" },
    page: { src: "/work/page-pulse.webp", ratio: 2250 / 1200 },
  },
  {
    key: "analyst",
    name: "CS Analytics Bot",
    to: "/work/analyst",
    context: "noon · Internal tool",
    description: "Ask your support data a question. Try the live\u00a0demo",
    cover: { src: "/work/analyst-1.webp", alt: "CS Analytics Bot: the start screen, asking what to look into" },
    page: { src: "/work/page-analyst.webp", ratio: 1788 / 1200 },
  },
  {
    key: "echo",
    name: "Ticket Creation",
    to: "/work/echo",
    context: "noon · CRM",
    description: "Three versions to get a form agents can fill\u00a0mid-call",
    cover: { src: "/images/echo/echo-final-step1.webp", alt: "Ticket Creation: the final ticket form, first step" },
    page: { src: "/work/page-echo.webp", ratio: 2250 / 1200 },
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
