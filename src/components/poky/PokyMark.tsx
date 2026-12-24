// Poky's mark: a plain solid ball. Its face (PokyFace.tsx) sits on top and does all the expressing.
// small: the chat header.
export function PokyMark({ small }: { small?: boolean }) {
  return <span className={small ? "poky-mark is-small" : "poky-mark"} aria-hidden="true" />;
}
