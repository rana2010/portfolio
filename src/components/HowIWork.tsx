import { useState } from "react";
import { asset } from "../asset";

// shot: a screenshot of Rana working in that tool, shown on hover (desktop). Confidential details are blurred in the
// images themselves: the noon Zendesk address (Design); in the recorded session (Research) only the words and the
// people's names and faces, so the layout stays sharp. Ship is this portfolio's own GitHub repo.
const flow = [
  { step: "Research", tools: "Dovetail", shot: "/work/flow-research.webp" },
  { step: "Design", tools: "Figma", shot: "/work/flow-design.webp" },
  { step: "Build", tools: "Claude and Cursor", shot: "/work/flow-build.webp" },
  { step: "Ship", tools: "GitHub", shot: "/work/flow-ship.webp" },
];

// Home's "How I work": four steps on the reading line. Hovering a step grows its dot on the line a little (the
// "flow-hover" event, ReadingPath.tsx) and shows a small window above it with a screenshot of that step's work.
export function HowIWork() {
  const [at, setAt] = useState({ i: -1, x: 0 }); // the step shown (kept while it fades out, so it never jumps)
  const [on, setOn] = useState(false);

  return (
    <div className="home-flow-wrap">
      <ol className="home-flow">
        {flow.map((f, i) => (
          <li
            key={f.step}
            onPointerEnter={(e) => {
              if (e.pointerType !== "mouse") return;
              const x = e.currentTarget.getBoundingClientRect().left;
              window.dispatchEvent(new CustomEvent("flow-hover", { detail: { x } }));
              if (!f.shot) return;
              setAt({ i, x: e.currentTarget.offsetLeft });
              setOn(true);
            }}
            onPointerLeave={() => {
              window.dispatchEvent(new CustomEvent("flow-hover", { detail: null }));
              setOn(false);
            }}
          >
            <span className="home-flow__step">{f.step}</span>
            <span className="home-flow__tools">{f.tools}</span>
          </li>
        ))}
      </ol>
      <span className={["home-flow__shot", on && "is-on"].filter(Boolean).join(" ")} style={{ left: at.x }} aria-hidden="true">
        {flow.map((f, i) =>
          f.shot ? <img key={f.step} className={at.i === i ? "is-shown" : undefined} src={asset(f.shot)} alt="" loading="lazy" decoding="async" /> : null,
        )}
      </span>
    </div>
  );
}
