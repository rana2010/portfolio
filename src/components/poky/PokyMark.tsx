// Poky's mark: a solid ball with two soft rings breathing around it.
export function PokyMark({ small }: { small?: boolean }) {
  return (
    <span className={small ? "poky-mark is-small" : "poky-mark"} aria-hidden="true">
      <i />
      <i />
      <b />
    </span>
  );
}
