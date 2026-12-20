import { useEffect, useRef, useState } from "react";
import { CopyEmail } from "./CopyEmail";

export const LINKEDIN = "https://www.linkedin.com/in/rana-ebrahimm/";

/* The nav's Contact: a small menu with Copy email and LinkedIn. It opens on click (or Enter/Space), and closes on
   Escape, a click outside, or once LinkedIn is opened. Copying keeps it open so "Email copied" can be seen. */
export function ContactMenu() {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", key);
    box.current?.querySelector<HTMLElement>(".contact-menu__item")?.focus();
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", key);
    };
  }, [open]);

  return (
    <div className="contact-menu" ref={box}>
      <button
        ref={button}
        type="button"
        className="site-nav__link"
        aria-expanded={open}
        aria-controls="contact-menu"
        onClick={() => setOpen((o) => !o)}
      >
        Contact
      </button>
      {open ? (
        <div className="contact-menu__panel" id="contact-menu">
          <CopyEmail className="contact-menu__item" label="Copy email" copiedLabel="Email copied" />
          <a className="contact-menu__item" href={LINKEDIN} target="_blank" rel="noreferrer" onClick={() => setOpen(false)}>
            LinkedIn
          </a>
        </div>
      ) : null}
    </div>
  );
}
