// Poky's mark: a plain solid ball. Its face (PokyFace.tsx) sits on top and does all the expressing.
// small: the chat header; big: Poky on the line under Home's headline on phones (PokyWave.tsx).
export function PokyMark({ small, big }: { small?: boolean; big?: boolean }) {
  return <span className={["poky-mark", small && "is-small", big && "is-big"].filter(Boolean).join(" ")} aria-hidden="true" />;
}
