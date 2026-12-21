import { useEffect, useState } from "react";
import { asset } from "../asset";
import { EMAIL } from "./CopyEmail";
import { LINKEDIN } from "./ContactMenu";
import { RESUME } from "./Nav";
import { PokyMark } from "./poky/PokyMark";
import { PokyFace } from "./poky/PokyFace";

const PHONE = "(max-width: 640px)";

// true on phone-sized screens (and it follows rotation or a window resize)
export function usePhone() {
  const [phone, setPhone] = useState(() => window.matchMedia(PHONE).matches);
  useEffect(() => {
    const mq = window.matchMedia(PHONE);
    const on = () => setPhone(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return phone;
}

// Phones, until the mobile version is ready: a friendly holding page instead of the site. Poky hops on a short stretch
// of the site's dotted line, says the full thing lives on a computer, and the essentials are still here: a copyable
// link, the résumé, email and LinkedIn.
export function MobileHold() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin + window.location.pathname);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      /* clipboard blocked: the address bar still has the link */
    }
  };

  return (
    <main className="mobile-hold">
      <span className="mobile-hold__stage" aria-hidden="true">
        <span className="mobile-hold__line" />
        <span className="mobile-hold__poky" data-face="happy">
          <PokyMark />
          <PokyFace />
        </span>
      </span>
      <h1 className="mobile-hold__label">Rana Ebrahim, product designer in Cairo, Egypt</h1>
      <p className="mobile-hold__note">The phone version is still in the oven. For now, the full site lives on a computer.</p>
      <div className="mobile-hold__actions">
        <button type="button" className="mobile-hold__primary" onClick={() => void copy()}>
          {copied ? "Link copied" : "Copy link"}
        </button>
        <a href={asset(RESUME)} target="_blank" rel="noreferrer">
          Résumé
        </a>
        <a href={`mailto:${EMAIL}`}>Email</a>
        <a href={LINKEDIN} target="_blank" rel="noreferrer">
          LinkedIn
        </a>
      </div>
    </main>
  );
}
