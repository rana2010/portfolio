import { useEffect, useRef, useState } from "react";

// The case study's table of contents, pinned in the left column: every section name stacked beside a thin
// line that fills with orange as you read. The section you're in is bright, the ones you've read are softer,
// the ones ahead are dim. Click a name to jump there. Hidden on tablets and phones, where each section
// shows its own heading instead.
export type RailItem = { id: string; label: string };

const reduce = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function SectionRail({ items }: { items: RailItem[] }) {
  const [active, setActive] = useState(0);
  const fill = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const els = items.map((i) => document.getElementById(i.id)).filter((el): el is HTMLElement => !!el);
      if (!els.length) return;
      const reading = window.innerHeight * 0.35; // where the eye is
      let at = 0;
      // a section counts from where its words start, not from the top of its padding
      const startOf = (el: HTMLElement) => el.getBoundingClientRect().top + parseFloat(getComputedStyle(el).paddingTop);
      els.forEach((el, k) => {
        if (startOf(el) <= reading) at = k;
      });
      setActive(at);
      const start = els[0].getBoundingClientRect().top + window.scrollY;
      const end = els[els.length - 1].getBoundingClientRect().bottom + window.scrollY;
      const p = Math.min(1, Math.max(0, (window.scrollY + reading - start) / Math.max(1, end - start)));
      if (fill.current) fill.current.style.transform = `scaleY(${p})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [items]);

  return (
    <nav className="rail" aria-label="On this page">
      <span className="rail__track" aria-hidden="true">
        <span className="rail__fill" ref={fill} />
      </span>
      <ol>
        {items.map((it, k) => (
          <li key={it.id}>
            <a
              href={`#${it.id}`}
              className={k === active ? "is-on" : k < active ? "is-past" : undefined}
              aria-current={k === active ? "location" : undefined}
              onClick={(e) => {
                e.preventDefault();
                document.getElementById(it.id)?.scrollIntoView({ behavior: reduce() ? "auto" : "smooth", block: "start" });
                history.replaceState(null, "", `#${it.id}`);
              }}
            >
              {it.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
