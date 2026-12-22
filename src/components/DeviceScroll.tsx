import { useEffect, useRef } from "react";

// One device on the holding page (MobileHold.tsx): a frame whose screen scrolls down a tall capture like a normal page,
// from the top down to the end, then a pause, a fade, and back to the top. The scroll distance is measured in pixels
// and handed to the animation (Safari mishandles percentages mixed with variables inside CSS keyframes).
export function DeviceScroll({ src, kind }: { src: string; kind: "ipad" | "phone" }) {
  const frame = useRef<HTMLSpanElement>(null);
  const img = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const box = frame.current;
    const pic = img.current;
    if (!box || !pic || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let anim: Animation | null = null;
    const start = () => {
      anim?.cancel();
      const travel = pic.clientHeight - box.clientHeight;
      if (travel <= 0) return;
      const down = `translateY(${-travel}px)`;
      anim = pic.animate(
        [
          { offset: 0, transform: "translateY(0px)", opacity: 1 },
          { offset: 0.06, transform: "translateY(0px)", opacity: 1, easing: "ease-in-out" },
          { offset: 0.78, transform: down, opacity: 1 },
          { offset: 0.88, transform: down, opacity: 1 },
          { offset: 0.94, transform: down, opacity: 0 },
          { offset: 0.95, transform: "translateY(0px)", opacity: 0 },
          { offset: 1, transform: "translateY(0px)", opacity: 1 },
        ],
        { duration: 10000, iterations: Infinity },
      );
    };
    if (pic.complete) start();
    else pic.addEventListener("load", start, { once: true });
    const ro = new ResizeObserver(start);
    ro.observe(box);
    return () => {
      ro.disconnect();
      pic.removeEventListener("load", start);
      anim?.cancel();
    };
  }, []);

  return (
    <span ref={frame} className={`mobile-hold__device is-${kind}`}>
      <img ref={img} src={src} alt="" decoding="async" />
    </span>
  );
}
