import { useEffect, useRef, useState } from "react";
import { asset } from "../asset";
import { Dots, Footer, Nav } from "../components/Chrome";

type Piece = { title: string; year?: string; image: string; alt: string; verse?: string; idea: string; tools: string[] };

const pieces: Piece[] = [
  {
    title: "Queen Falling",
    year: "2019",
    image: "/images/hand/queen-falling.webp",
    alt: "An ink collage of a queen in profile, filled with small drawn icons",
    verse: "I'd rather watch my kingdom fall, I want it all or not at all",
    idea: "An icon collage built around a verse from Kingdom Fall by Claire Wyndham, drawn in ink and calligraphy pen.",
    tools: ["Paper", "Ink pen", "Tracing paper"],
  },
  {
    title: "3D Color Wheel",
    year: "2019",
    image: "/images/hand/color-wheel.webp",
    alt: "A hand-cut paper color wheel arranged as a starburst",
    idea: "Hand-painted paper diamonds, cut and layered from dark edges toward a bright center.",
    tools: ["Bristol paper", "Acrylic paint"],
  },
  {
    title: "Deciphered Map",
    year: "2019",
    image: "/images/hand/halftone.webp",
    alt: "A film sheet of a halftone portrait laid over a map",
    idea: "The film sheet deciphers the map.",
    tools: ["Paper", "Ink pen", "Polka-dot film sheet"],
  },
];

function slotOf(index: number, active: number, count: number) {
  let d = index - active;
  const half = count / 2;
  if (d > half) d -= count;
  if (d < -half) d += count;
  return d;
}

const Chevron = ({ left }: { left?: boolean }) => (
  <svg viewBox="0 0 16 16" aria-hidden="true">
    <path d={left ? "M10 3 5 8l5 5" : "M6 3l5 5-5 5"} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export function Handcrafted() {
  const [open, setOpen] = useState<number | null>(null);
  const drag = useRef({ x: 0, swiped: false });
  const count = pieces.length;
  const show = (i: number | null) => setOpen(i);
  const go = (step: number) => setOpen((i) => (i === null ? i : (i + step + count) % count));
  const jump = (to: number) => setOpen(to);
  const piece = open === null ? null : pieces[open];
  // a piece that wraps round (far left to far right) jumps instead of flying across the screen
  const lastSlots = useRef<number[]>([]);
  const slots = pieces.map((_, i) => (open === null ? 0 : slotOf(i, open, count)));
  const wraps = slots.map((s, i) => lastSlots.current[i] !== undefined && Math.abs(s - lastSlots.current[i]) > 1);
  useEffect(() => {
    lastSlots.current = open === null ? [] : slots;
  });

  useEffect(() => {
    document.title = "Handcrafted · Rana Ebrahim";
  }, []);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") show(null);
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <div className="page" id="top">
      <Dots />
      <Nav />
      <main className="craft">
        <ul className="gallery">
          {pieces.map((p, i) => (
            <li key={p.title}>
              <button type="button" className="gallery__item" onClick={() => show(i)}>
                <span className="gallery__frame">
                  <img src={asset(p.image)} alt={p.alt} loading="lazy" />
                </span>
                <span className="gallery__title">{p.title}</span>
              </button>
            </li>
          ))}
        </ul>
      </main>
      {open !== null && piece ? (
        <div
          className="gallery-view"
          role="dialog"
          aria-modal="true"
          aria-label={`${piece.title}. Click outside to close`}
          onClick={() => show(null)}
          onPointerDown={(e) => {
            drag.current = { x: e.clientX, swiped: false };
          }}
          onPointerMove={(e) => {
            if (Math.abs(e.clientX - drag.current.x) > 12) drag.current.swiped = true;
          }}
          onPointerUp={(e) => {
            const dx = e.clientX - drag.current.x;
            if (drag.current.swiped && Math.abs(dx) > 50) {
              e.stopPropagation();
              go(dx < 0 ? 1 : -1);
            }
          }}
        >
          <button className="gallery-view__nav is-prev" type="button" aria-label="Previous piece" onClick={(e) => (e.stopPropagation(), go(-1))}>
            <Chevron left />
          </button>
          <div className="gallery-view__stage" onClick={(e) => e.stopPropagation()}>
            {pieces.map((p, i) => {
              const slot = slots[i];
              return (
                <button
                  key={p.title}
                  type="button"
                  className="gallery-view__card"
                  data-slot={slot}
                  data-wrap={wraps[i] ? "" : undefined}
                  aria-current={slot === 0 ? "true" : undefined}
                  aria-label={p.title}
                  tabIndex={slot === 0 ? 0 : -1}
                  onClick={() => {
                    if (drag.current.swiped) return;
                    jump(i);
                  }}
                >
                  <img src={asset(p.image)} alt={p.alt} draggable={false} />
                </button>
              );
            })}
          </div>
          <button className="gallery-view__nav is-next" type="button" aria-label="Next piece" onClick={(e) => (e.stopPropagation(), go(1))}>
            <Chevron />
          </button>
          <div className="gallery-view__caption" key={piece.title} onClick={(e) => e.stopPropagation()}>
            <strong>
              {piece.title}
              {piece.year ? <span> · {piece.year}</span> : null}
            </strong>
            {piece.verse ? <em>“{piece.verse}”</em> : null}
            <p>{piece.idea}</p>
            <small>{piece.tools.join(" · ")}</small>
          </div>
          <div className="gallery-view__dots" onClick={(e) => e.stopPropagation()}>
            {pieces.map((p, i) => (
              <button
                key={p.title}
                type="button"
                aria-label={`Show ${p.title}`}
                aria-current={i === open ? "true" : undefined}
                onClick={() => jump(i)}
              />
            ))}
          </div>
        </div>
      ) : null}
      <Footer plain />
    </div>
  );
}
