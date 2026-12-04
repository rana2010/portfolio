// Poky's mark: a solid ball with two soft rings breathing around it.
export function PokyMark({ small, busy }: { small?: boolean; busy?: boolean }) {
  const cls = ["poky-mark", small && "is-small", busy && "is-busy"].filter(Boolean).join(" ");
  return (
    <span className={cls} aria-hidden="true">
      <i />
      <i />
      <b />
    </span>
  );
}
