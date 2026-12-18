import { useId } from "react";

// The UX law or usability principle behind a design decision. One small label, used the same way on every case study:
// the law's name, underlined with dots like a defined term. Hover it, or reach it with the keyboard, and a
// small tooltip gives its meaning in one line.
export type Law = { name: string; meaning: string };

export const LAWS = {
  proximity: { name: "Law of proximity", meaning: "Things placed close together are read as belonging together." },
  recognition: { name: "Recognition over recall", meaning: "Show people what they need instead of making them remember or go find it." },
  control: { name: "User control and freedom", meaning: "People need an easy way to change or undo what the system did for them." },
  disclosure: { name: "Progressive disclosure", meaning: "Show what most people need first; keep the rest one step away." },
  hick: { name: "Hick’s law", meaning: "The more options on screen, the longer it takes to decide." },
  jakob: { name: "Jakob’s law", meaning: "People expect a product to work like the ones they already use." },
  surprise: { name: "Principle of least astonishment", meaning: "A screen shouldn’t change under people in ways they don’t expect." },
} satisfies Record<string, Law>;

export function UxLaw({ law }: { law: Law }) {
  const tip = useId();
  return (
    <span className="ux-law" tabIndex={0} aria-describedby={tip}>
      <span className="ux-law__name">{law.name}</span>
      <span className="ux-law__tip" role="tooltip" id={tip}>
        {law.meaning}
      </span>
    </span>
  );
}
