import { useEffect, useRef, useState, type ReactNode } from "react";

// A loose, hand-drawn orange underline under a few words: two quick pen strokes that draw themselves in once, when the
// words scroll into view (like the reading line and the handwritten sign-off). Used for "ink and paper" in Home's About.
export function InkMark({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setDrawn(true);
        io.disconnect();
      },
      { rootMargin: "0px 0px -20% 0px" }, // a little way into the screen, so the reader sees it draw
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <span ref={ref} className={drawn ? "ink-mark is-drawn" : "ink-mark"}>
      {children}
      <svg className="ink-mark__pen" viewBox="0 0 200 22" preserveAspectRatio="none" aria-hidden="true">
        <path pathLength={1} d="M3 11.5 C 38 8.2, 86 13.6, 132 9.4 S 186 9.8, 197 7.2 M 22 17.6 C 64 14.2, 118 18.4, 168 14.1" />
      </svg>
    </span>
  );
}
