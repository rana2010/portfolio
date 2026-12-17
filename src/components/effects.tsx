import { useEffect } from "react";

/* A small ring that expands from where a link or button is tapped or clicked */
export function useTapRing() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const onDown = (e: PointerEvent) => {
      document.documentElement.style.setProperty("--vt-x", `${e.clientX}px`);
      document.documentElement.style.setProperty("--vt-y", `${e.clientY}px`);
      const target = (e.target as Element | null)?.closest("a, button, [role='tab']");
      if (!target || e.button > 0) return;
      if (target.closest(".poky")) return; // Poky has its own motion; don't pulse the field
      // the tap travels through the dotted background instead of drawing its own ring
      window.dispatchEvent(new CustomEvent("dot-ripple", { detail: { x: e.clientX, y: e.clientY, k: 0.55 } }));
    };
    // hovering a link or button sends a soft pulse through the dots
    let last: Element | null = null;
    const onOver = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const t = (e.target as Element | null)?.closest("a, button, [role='tab']") ?? null;
      if (t === last) return;
      last = t;
      if (t && !t.closest(".poky")) window.dispatchEvent(new CustomEvent("dot-ripple", { detail: { x: e.clientX, y: e.clientY, k: 0.28 } }));
    };
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerover", onOver, { passive: true });
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerover", onOver);
    };
  }, []);
}
