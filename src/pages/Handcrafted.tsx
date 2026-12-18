import { useEffect, useRef, useState, type CSSProperties } from "react";
import { asset } from "../asset";
import { Dots, Footer, Nav } from "../components/Chrome";
import { CraftThread } from "../components/CraftThread";
import { Poky } from "../components/poky/Poky";
import { PAGE_STARTERS } from "../components/poky/answers";

type Piece = { title: string; year?: string; image: string; alt: string; verse?: string; idea: string; medium: string; ratio: number }; // medium: the wall label's one line; ratio: the image's width / height

const pieces: Piece[] = [
  {
    title: "Queen Falling",
    year: "2019",
    image: "/images/hand/queen-falling.webp",
    alt: "An ink collage of a queen in profile, filled with small drawn icons",
    verse: "I'd rather watch my kingdom fall, I want it all or not at all",
    idea: "An icon collage inspired by a line from Kingdom Fall by Claire Wyndham.",
    medium: "Ink pen and tracing paper",
    ratio: 613 / 708,
  },
  {
    title: "3D Color Wheel",
    year: "2019",
    image: "/images/hand/color-wheel.webp",
    alt: "A hand-cut paper color wheel arranged as a starburst",
    idea: "Every shade painted and cut by hand, from dark edges to a bright center.",
    medium: "Acrylic on Bristol paper",
    ratio: 1205 / 1305,
  },
  {
    title: "Kemet",
    year: "2019",
    image: "/images/hand/halftone.webp",
    alt: "A film sheet of a halftone portrait laid over a map",
    idea: "An encrypted map of Egypt, “the Black Land”; a film sheet decodes its Nile.",
    medium: "Ink pen and a polka-dot film sheet",
    ratio: 1024 / 1005,
  },
];

function slotOf(index: number, active: number, count: number) {
  let d = index - active;
  const half = count / 2;
  if (d > half) d -= count;
  if (d < -half) d += count;
  return d;
}

export function Handcrafted() {
  const [open, setOpen] = useState<number | null>(null);
  const [loaded, setLoaded] = useState<boolean[]>(() => pieces.map(() => false));
  const markLoaded = (i: number) => setLoaded((l) => (l[i] ? l : l.map((v, j) => v || j === i)));
  const drag = useRef({ x: 0, swiped: false });
  const count = pieces.length;
  const show = (i: number | null) => setOpen(i);
  // closing the viewer puts keyboard focus back on the piece you were looking at
  const arts = useRef<(HTMLButtonElement | null)[]>([]);
  const wasOpen = useRef<number | null>(null);
  useEffect(() => {
    if (open === null && wasOpen.current !== null) arts.current[wasOpen.current]?.focus({ preventScroll: true });
    wasOpen.current = open;
  }, [open]);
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
    <div className={open === null ? "page" : "page is-viewing"} id="top">
      <Dots />
      <CraftThread />
      <Nav />
      <main className="craft">
        <header className="craft__head">
          <h1 className="craft__title">Before screens, I worked on paper…</h1>
        </header>
        <ol className="craft-rows">
          {pieces.map((p, i) => (
            <li key={p.title} className="craft-row" id={`piece-${i}`}>
              <button type="button" className="craft-row__art" ref={(el) => { arts.current[i] = el; }} onClick={() => show(i)} aria-label={`Open ${p.title} full screen`}>
                <span className={loaded[i] ? "craft-row__frame is-loaded" : "craft-row__frame"} style={{ aspectRatio: p.ratio, "--ratio": p.ratio } as CSSProperties}>
                  {!loaded[i] && (
                    <span className="stage-loader" aria-hidden="true">
                      <span />
                      <span />
                      <span />
                    </span>
                  )}
                  <img
                    src={asset(p.image)}
                    alt={p.alt}
                    loading="lazy"
                    ref={(el) => {
                      if (el?.complete && el.naturalWidth) markLoaded(i); // already cached: no onLoad
                    }}
                    onLoad={() => markLoaded(i)}
                  />
                </span>
              </button>
              <div className="craft-row__text">
                <h2 className="craft-row__title">{p.title}</h2>
                <p className="craft-row__idea">{p.idea}</p>
                <p className="craft-row__medium">{p.medium}</p>
              </div>
            </li>
          ))}
        </ol>
      </main>
      {open !== null && piece ? (
        <div
          className="gallery-view"
          role="dialog"
          aria-modal="true"
          aria-label={`${piece.title}. Click outside to close`}
          onClick={() => {
            if (!drag.current.swiped) show(null); // any click outside the pieces closes; a swipe does not
          }}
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
          <button className="gallery-view__close" type="button" aria-label="Close" onClick={(e) => (e.stopPropagation(), show(null))}>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M4 4l8 8M12 4l-8 8" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
          <div className="gallery-view__stage">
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
                  onClick={(e) => {
                    e.stopPropagation();
                    if (drag.current.swiped) return;
                    jump(i);
                  }}
                >
                  <img src={asset(p.image)} alt={p.alt} draggable={false} />
                </button>
              );
            })}
          </div>
          <div className="gallery-view__caption" key={piece.title}>
            <strong>
              {piece.title}
              {piece.year ? <span>, {piece.year}</span> : null}
            </strong>
            {piece.verse ? <em>“{piece.verse}”</em> : null}
            <p>{piece.idea}</p>
            <small>{piece.medium}</small>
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
      <Poky starters={PAGE_STARTERS.handcrafted} />
      <Footer next={{ name: "See my product work", to: "/#work" }} />
    </div>
  );
}
