import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { asset } from "../asset";

const EMAIL = "ranaebrahim@aucegypt.edu";
const CV = "/Rana_Ebrahim_Product_Designer_CV.pdf"; // the final CV (Rana, 17 Dec)

/* "Email" copies the address; falls back to opening the mail app. */
function CopyEmail() {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(false), 2200);
    return () => window.clearTimeout(t);
  }, [copied]);
  return (
    <a
      className={`u-link copy-email${copied ? " is-copied" : ""}`}
      href={`mailto:${EMAIL}`}
      onClick={(e) => {
        if (!navigator.clipboard) return;
        e.preventDefault();
        navigator.clipboard.writeText(EMAIL).then(
          () => setCopied(true),
          () => (window.location.href = `mailto:${EMAIL}`),
        );
      }}
      title={EMAIL}
      aria-label={`Copy my email, ${EMAIL}`}
    >
      {copied ? "Email copied ✓" : "Email"}
    </a>
  );
}

export function Footer({
  next,
  plain,
}: {
  giant?: boolean;
  next?: { name: string; to: string };
  plain?: boolean; // just the base line, no "Say hi!"
}) {
  // case studies and Handcrafted have no "Say hi!" block, so their base line carries the contact links
  const base = (withLinks: boolean) => (
    <div className="site-footer__base">
      <p>© 2026 Rana Ebrahim</p>
      {withLinks ? (
        <p className="site-footer__contact">
          <CopyEmail />
          <a className="u-link" href="https://www.linkedin.com/in/rana-ebrahimm/" target="_blank" rel="noreferrer">
            LinkedIn
          </a>
          <a className="u-link" href={asset(CV)} target="_blank" rel="noreferrer">
            CV
          </a>
        </p>
      ) : null}
    </div>
  );

  if (plain) return <footer className="site-footer">{base(true)}</footer>;

  if (next) {
    return (
      <footer className="site-footer site-footer--case">
        <Link className="ds-next" to={next.to} viewTransition>
          <span className="ds-next__label">Next</span>
          <span className="ds-next__title">{next.name}</span>
        </Link>
        {base(true)}
      </footer>
    );
  }

  return (
    <footer className="site-footer site-footer--hi" id="contact">
      <div className="site-footer__links">
        <CopyEmail />
        <a className="u-link" href="https://www.linkedin.com/in/rana-ebrahimm/" target="_blank" rel="noreferrer">
          LinkedIn
        </a>
        <a className="u-link" href={asset(CV)} target="_blank" rel="noreferrer">
          CV
        </a>
      </div>
      <p className="hi__big">
        Say <em>hi!</em>
      </p>
      {base(false)}
    </footer>
  );
}
