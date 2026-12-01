import { useEffect, useRef, useState } from "react";
import { asset } from "../asset";
import { Dots, Footer, Nav } from "../components/Chrome";

type Piece = { title: string; year?: string; image: string; alt: string; idea: string; concept?: string; tools: string[] };

const pieces: Piece[] = [
  {
    title: "Queen Falling",
    year: "2019",
    image: "/images/hand/queen-falling.webp",
    alt: "An ink collage of a queen in profile, filled with small drawn icons",
    idea: "An icon collage built around a verse from Kingdom Fall by Claire Wyndham. I traced each icon on butter paper, curated them, then drew the final piece in ink and calligraphy pen.",
    concept: "Figure-ground and closure: hundreds of small icons read together as one profile. Hierarchy comes from scale, line weight and negative space, so the eye finds the face first and the details second.",
    tools: ["Paper", "Ink pen", "Tracing paper"],
  },
  {
    title: "3D Color Wheel",
    year: "2019",
    image: "/images/hand/color-wheel.webp",
    alt: "A hand-cut paper color wheel arranged as a starburst",
    idea: "Can sharp-edged, hand-painted paper diamonds make a color wheel feel smooth and glow? Each point is a step in the spectrum, from dark edges toward a bright center, cut and layered by hand.",
    concept: "Simultaneous contrast, after Albers’ Interaction of Color: a bright center against dark edges makes the middle seem to give off light. The overlapping spiral borrows from phyllotaxis, the way petals and seeds are arranged.",
    tools: ["Bristol paper", "Acrylic paint"],
  },
  {
    title: "Deciphered Map",
    image: "/images/hand/halftone.webp",
    alt: "A film sheet of a halftone portrait laid over a map",
    idea: "The film sheet deciphers the map.",
    tools: ["Paper", "Ink pen", "Polka-dot film sheet"],
  },
];


const Chevron = ({ left }: { left?: boolean }) => (
  <svg viewBox="0 0 16 16" aria-hidden="true">
    <path d={left ? "M10 3 5 8l5 5" : "M6 3l5 5-5 5"} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export function Handcrafted() {
  const [open, setOpen] = useState<number | null>(null);
  const swipe = useRef<number | null>(null);
  const go = (step: number) => setOpen((i) => (i === null ? i : (i + step + pieces.length) % pieces.length));

  useEffect(() => {
    document.title = "Handcrafted · Rana Ebrahim";
  }, []);
  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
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

  const piece = open === null ? null : pieces[open];
  return (
    <div className="page" id="top">
      <Dots />
      <Nav />
      <main className="craft">
        <ul className="gallery">
          {pieces.map((p, i) => (
            <li key={p.title}>
              <button type="button" className="gallery__item" onClick={() => setOpen(i)}>
                <span className="gallery__frame">
                  <img src={asset(p.image)} alt={p.alt} loading="lazy" />
                </span>
                <span className="gallery__title">{p.title}</span>
              </button>
            </li>
          ))}
        </ul>
      </main>
      {piece ? (
        <div
          className="gallery-view"
          role="dialog"
          aria-modal="true"
          aria-label={`${piece.title}. Click outside to close`}
          onClick={() => setOpen(null)}
          onPointerDown={(e) => (swipe.current = e.clientX)}
          onPointerUp={(e) => {
            const dx = swipe.current === null ? 0 : e.clientX - swipe.current;
            swipe.current = null;
            if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1); // swipe left or right
          }}
        >
          <button className="gallery-view__nav is-prev" type="button" aria-label="Previous piece" onClick={(e) => (e.stopPropagation(), go(-1))}>
            <Chevron left />
          </button>
          <figure key={piece.title} onClick={(e) => e.stopPropagation()}>
            <img src={asset(piece.image)} alt={piece.alt} draggable={false} />
            <figcaption>
              <strong>
                {piece.title}
                {piece.year ? <span className="gallery-view__year">{piece.year}</span> : null}
              </strong>
              <span className="gallery-view__idea">{piece.idea}</span>
              {piece.concept ? (
                <span className="gallery-view__concept">
                  <em>Concept</em>
                  {piece.concept}
                </span>
              ) : null}
              <span className="gallery-view__tools">{piece.tools.join(" · ")}</span>
              <span className="gallery-view__count">
                {open! + 1} / {pieces.length}
              </span>
            </figcaption>
          </figure>
          <button className="gallery-view__nav is-next" type="button" aria-label="Next piece" onClick={(e) => (e.stopPropagation(), go(1))}>
            <Chevron />
          </button>
        </div>
      ) : null}
      <Footer plain />
    </div>
  );
}
