// The UX law or principle behind a design decision. One small label, used the same way on every case study:
// an orange dot and the law's name; hovering (or a screen reader) gives the one-line meaning.
export type Law = { name: string; meaning: string };

export const LAWS = {
  proximity: { name: "Law of proximity", meaning: "Things placed close together are read as belonging together." },
  disclosure: { name: "Progressive disclosure", meaning: "Show what most people need first; keep the rest one step away." },
  hick: { name: "Hick’s law", meaning: "The more options on screen, the longer it takes to decide." },
  jakob: { name: "Jakob’s law", meaning: "People expect a product to work like the ones they already use." },
} satisfies Record<string, Law>;

export function UxLaw({ law }: { law: Law }) {
  return (
    <span className="ux-law" title={law.meaning}>
      <span className="ux-law__dot" aria-hidden="true" />
      {law.name}
      <span className="sr-only">: {law.meaning}</span>
    </span>
  );
}
