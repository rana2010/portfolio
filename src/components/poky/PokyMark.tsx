// Poky's mark: a plain solid ball. Its face (PokyFace.tsx) sits on top and does all the expressing.
// small: the chat header; big: the phone and iPad holding page (MobileHold.tsx).
export function PokyMark({ small, big }: { small?: boolean; big?: boolean }) {
  return <span className={["poky-mark", small && "is-small", big && "is-big"].filter(Boolean).join(" ")} aria-hidden="true" />;
}
