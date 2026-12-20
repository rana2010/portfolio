import { useState } from "react";
import { asset } from "../asset";

// shot: a screenshot of Rana working in that tool, shown on hover (desktop). Confidential details are blurred in the
// images themselves: the noon Zendesk address (Design), the recorded session with noon's tool, customers and agents
// (Research). Ship has no screenshot yet.
const flow = [
  { step: "Research", tools: "Dovetail", shot: "/work/flow-research.webp" },
  { step: "Design", tools: "Figma", shot: "/work/flow-design.webp" },
  { step: "Build", tools: "Claude and Cursor", shot: "/work/flow-build.webp" },
  { step: "Ship", tools: "GitHub", shot: undefined },
];

// Home's "How I work": four steps on the reading line. Hovering a step shows a small window above it with a
// screenshot of that step's work, like the project cards' preview in miniature.
export function HowIWork() {
  const [at, setAt] = useState<{ i: number; x: number } | null>(null);

  return (
    <div className="home-flow-wrap">
      <ol className="home-flow">
        {flow.map((f, i) => (
          <li
            key={f.step}
            onPointerEnter={(e) => f.shot && e.pointerType === "mouse" && setAt({ i, x: e.currentTarget.offsetLeft })}
            onPointerLeave={() => setAt(null)}
          >
            <span className="home-flow__step">{f.step}</span>
            <span className="home-flow__tools">{f.tools}</span>
          </li>
        ))}
      </ol>
      <span className={["home-flow__shot", at && "is-on"].filter(Boolean).join(" ")} style={{ left: at?.x ?? 0 }} aria-hidden="true">
        {flow.map((f, i) =>
          f.shot ? <img key={f.step} className={at?.i === i ? "is-shown" : undefined} src={asset(f.shot)} alt="" loading="lazy" decoding="async" /> : null,
        )}
      </span>
    </div>
  );
}
