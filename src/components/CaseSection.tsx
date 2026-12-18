import type { ReactNode } from "react";

// One section of a case study's story column: an id from its title (the reading thread puts a ring on it and
// jumps to it), the title, then the content.
const slug = (label: string) => label.toLowerCase().replace(/[^a-z]+/g, "-").replace(/^-|-$/g, "");

export function CaseSection({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section className="ds-section" id={slug(label)}>
      <h2 className="ds-section__label">{label}</h2>
      <div className="ds-section__body">{children}</div>
    </section>
  );
}
