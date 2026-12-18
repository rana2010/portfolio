import { useState } from "react";
import { asset } from "../asset";
import { Laptop } from "./Laptop";
import { zoomProps } from "./zoom";

/* Click-through prototype of the final Create Ticket flow, built from Rana's own screens. Guided the same way as
   Pulse's dashboard prototype: a soft pulsing outline on the one thing to press. No tooltip: it covered the form. Hotspots are fitted to the real buttons (in % of the screen, measured from the images). */
const STEPS = [
  { src: "/images/echo/echo-final-step1.webp", alt: "Step 1: department and layout", tab: "Department", zoom: { fx: 0.5, fy: 0.13, r: 1138 / 1600 }, hint: "Pick a department and layout, then Next", spot: { left: 93.85, top: 88.7, w: 4.65, h: 4.25 } },
  { src: "/images/echo/echo-final-step2.webp", alt: "Step 2: only this ticket's fields", tab: "Fields", zoom: { fx: 0.5, fy: 0.2, r: 1138 / 1600 }, hint: "Only this ticket’s fields appear. Submit", spot: { left: 92.65, top: 92.75, w: 5.85, h: 4.3 } },
  { src: "/images/echo/echo-final-required.webp", alt: "A missed required field, flagged", tab: "Missed field", zoom: { fx: 0.95, fy: 0.9, r: 1138 / 1600 }, hint: "A missed field is flagged. Submit to start again", spot: { left: 92.65, top: 86.35, w: 5.85, h: 4.3 } },
];

export function EchoFlow() {
  const [step, setStep] = useState(0);
  const s = STEPS[step];
  return (
    <figure className="pv-proto echo-flow">
      {/* phones: steps as tabs instead of the small hotspot (hidden on desktop) */}
      <div className="pv-tabs echo-flow__tabs" role="tablist" aria-label="Ticket form steps">
        {STEPS.map((st, i) => (
          <button key={st.tab} type="button" role="tab" aria-selected={i === step} className={i === step ? "is-on" : undefined} onClick={() => setStep(i)}>
            {st.tab}
          </button>
        ))}
      </div>
      <Laptop label="Create Ticket, click-through prototype">
        <div className="echo-flow__screen m-zoom">
          {STEPS.map((st, i) => (
            <img key={st.src} className={i === step ? "is-on" : undefined} src={asset(st.src)} alt={i === step ? st.alt : ""} {...zoomProps(st.zoom)} />
          ))}
          <button
            type="button"
            className="pv-hot echo-flow__spot"
            style={{ left: `${s.spot.left}%`, top: `${s.spot.top}%`, width: `${s.spot.w}%`, height: `${s.spot.h}%` }}
            aria-label={s.hint}
            onClick={() => setStep((step + 1) % STEPS.length)}
          >
            <span className="pv-pulse" aria-hidden="true" />
          </button>
          <p className="sr-only" aria-live="polite">
            {s.alt}
          </p>
        </div>
      </Laptop>
    </figure>
  );
}
