import { useState } from "react";
import { asset } from "../asset";
import { Laptop } from "./Laptop";

/* Click-through prototype of the final Create Ticket flow, built from Rana's own screens. Guided the same way as
   Pulse's dashboard prototype: a soft pulsing outline on the one thing to press, and a small tooltip saying what
   happens. Hotspots are fitted to the real buttons (in % of the screen, measured from the images). */
const STEPS = [
  { src: "/images/echo/echo-final-step1.webp", alt: "Step 1: department and layout", hint: "Pick a department and layout, then Next", spot: { left: 93.85, top: 88.7, w: 4.65, h: 4.25 } },
  { src: "/images/echo/echo-final-step2.webp", alt: "Step 2: only this ticket's fields", hint: "Only this ticket’s fields appear. Submit", spot: { left: 92.65, top: 92.75, w: 5.85, h: 4.3 } },
  { src: "/images/echo/echo-final-required.webp", alt: "A missed required field, flagged", hint: "A missed field is flagged. Submit to start again", spot: { left: 92.65, top: 86.35, w: 5.85, h: 4.3 } },
];

export function EchoFlow() {
  const [step, setStep] = useState(0);
  const s = STEPS[step];
  return (
    <figure className="pv-proto echo-flow">
      <Laptop label="Create Ticket, click-through prototype">
        <div className="echo-flow__screen">
          {STEPS.map((st, i) => (
            <img key={st.src} className={i === step ? "is-on" : undefined} src={asset(st.src)} alt={i === step ? st.alt : ""} />
          ))}
          <button
            type="button"
            className="pv-hot echo-flow__spot"
            style={{ left: `${s.spot.left}%`, top: `${s.spot.top}%`, width: `${s.spot.w}%`, height: `${s.spot.h}%` }}
            aria-label={s.hint}
            onClick={() => setStep((step + 1) % STEPS.length)}
          >
            <span className="pv-pulse" aria-hidden="true" />
            <span className="pv-tip" aria-hidden="true">
              {s.hint}
            </span>
          </button>
          <p className="sr-only" aria-live="polite">
            {s.alt}
          </p>
        </div>
      </Laptop>
    </figure>
  );
}
