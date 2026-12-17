const STRIKE_MS = 900;

// Handcrafted only: landing on a piece makes it react. Landing on all three is the game.
export function watchCraftPlay(onClear: () => void) {
  const seen = new Set<string>();
  const onLand = (e: Event) => {
    const frame = (e as CustomEvent<{ el: HTMLElement }>).detail?.el;
    const piece = frame?.dataset.piece;
    if (!frame || !piece) return;

    frame.dataset.hit = "";
    frame.classList.remove("is-struck");
    void frame.offsetWidth;
    frame.classList.add("is-struck");
    window.setTimeout(() => frame.classList.remove("is-struck"), STRIKE_MS);

    if (piece === "wheel") {
      const now = Number.parseFloat(frame.style.getPropertyValue("--wheel")) || 0;
      frame.style.setProperty("--wheel", `${now + 120}deg`);
    }

    if (seen.has(piece)) return;
    seen.add(piece);
    if (seen.size === 3) onClear();
  };
  window.addEventListener("poky-land", onLand);
  return () => window.removeEventListener("poky-land", onLand);
}
