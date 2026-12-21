import { useEffect, useRef, useState, type ReactNode } from "react";

// A hand-drawn orange underline under a few words: one light, slightly crinkly pen stroke that draws itself in once,
// when the words scroll into view (like the reading line and the handwritten sign-off). Used for "ink and paper" in Home's About.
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
        <path pathLength={1} d="M2.0 12.4 Q5.8 12.4 9.7 13.5 Q13.4 13.5 17.1 12.0 Q21.0 12.0 24.8 10.7 Q28.6 10.7 32.4 11.7 Q36.6 11.7 40.8 9.8 Q44.2 9.8 47.7 9.5 Q51.9 9.5 56.1 11.1 Q59.2 11.1 62.2 11.8 Q66.7 11.8 71.1 10.6 Q75.0 10.6 79.0 8.9 Q82.0 8.9 85.0 10.0 Q88.1 10.0 91.2 8.9 Q94.5 8.9 97.9 8.4 Q101.6 8.4 105.3 9.6 Q109.6 9.6 113.8 9.9 Q117.8 9.9 121.7 10.0 Q125.7 10.0 129.7 10.0 Q133.2 10.0 136.6 11.8 Q141.1 11.8 145.6 11.6 Q149.6 11.6 153.7 10.3 Q157.0 10.3 160.4 10.5 Q163.5 10.5 166.6 12.1 Q170.2 12.1 173.8 12.7 Q177.4 12.7 180.9 13.3 Q185.2 13.3 189.5 10.8 Q192.8 10.8 196.1 13.8 Q197.1 13.8 198.0 9.8" />
      </svg>
    </span>
  );
}
