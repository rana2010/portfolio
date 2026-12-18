import { useEffect, useRef, useState } from "react";
import { PHONE } from "./usePhone";

// Phones only: a desktop screenshot shown as a crop (img[data-zoom], with --fx/--fy for the focus) opens here at a
// readable size. The full image scrolls both ways, starting at the same focus, and can be pinch-zoomed; close is a
// 44px button top-right, clear of the notch. Mounted once in App and listens for taps anywhere.
type Shot = { src: string; alt: string; fx: number; fy: number };

export function ZoomView() {
  const [shot, setShot] = useState<Shot | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const onTap = (e: MouseEvent) => {
      if (!window.matchMedia(PHONE).matches) return;
      const box = (e.target as HTMLElement).closest<HTMLElement>(".m-zoom");
      const img = box?.querySelector<HTMLImageElement>("img[data-zoom].is-on, img[data-zoom]:only-of-type") ?? box?.querySelector<HTMLImageElement>("img[data-zoom]");
      if (!box || !img) return;
      e.preventDefault();
      e.stopPropagation();
      const css = getComputedStyle(img);
      opener.current = box;
      setShot({ src: img.currentSrc || img.src, alt: img.alt, fx: parseFloat(css.getPropertyValue("--fx")) || 0.5, fy: parseFloat(css.getPropertyValue("--fy")) || 0 });
    };
    document.addEventListener("click", onTap, true);
    return () => document.removeEventListener("click", onTap, true);
  }, []);

  useEffect(() => {
    if (!shot) return;
    const close = (e: KeyboardEvent) => e.key === "Escape" && setShot(null);
    window.addEventListener("keydown", close);
    document.body.style.overflow = "hidden";
    closeBtn.current?.focus();
    return () => {
      window.removeEventListener("keydown", close);
      document.body.style.overflow = "";
      opener.current?.focus({ preventScroll: true });
    };
  }, [shot]);

  if (!shot) return null;
  return (
    <div className="zoom-view" role="dialog" aria-modal="true" aria-label={`${shot.alt}, full size`}>
      <button ref={closeBtn} type="button" className="zoom-view__close" aria-label="Close" onClick={() => setShot(null)}>
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="M4 4l8 8M12 4l-8 8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </button>
      <div className="zoom-view__scroll" ref={scroller}>
        <img
          src={shot.src}
          alt={shot.alt}
          onLoad={(e) => {
            const s = scroller.current, im = e.currentTarget;
            if (!s) return;
            s.scrollLeft = (im.offsetWidth - s.clientWidth) * shot.fx;
            s.scrollTop = (im.offsetHeight - s.clientHeight) * shot.fy;
          }}
        />
      </div>
      <p className="zoom-view__hint">Scroll or pinch to look around</p>
    </div>
  );
}
