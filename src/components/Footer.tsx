import { Link } from "react-router-dom";
import { CopyEmail } from "./CopyEmail";

export function Footer({
  next,
  plain,
}: {
  giant?: boolean;
  next?: { name: string; to: string };
  plain?: boolean; // just the base line, no "Say hi!"
}) {
  // every page carries Email (copy) and LinkedIn in its bottom line (the resume is in the nav)
  const base = (
    <div className="site-footer__base">
      <p>© 2026 Rana Ebrahim</p>
      <p className="site-footer__contact">
        <CopyEmail className="u-link" label="Email" copiedLabel="Email copied ✓" />
        <a className="u-link" href="https://www.linkedin.com/in/rana-ebrahimm/" target="_blank" rel="noreferrer">
          LinkedIn
        </a>
      </p>
    </div>
  );

  if (plain) return <footer className="site-footer">{base}</footer>;

  if (next) {
    return (
      <footer className="site-footer site-footer--case">
        <Link className="ds-next" to={next.to} viewTransition={!next.to.includes("#")}>{/* to a spot on a page (#work): straight there, no cross-fade to wait for */}
          <span className="sr-only">Next project: </span>
          <span className="ds-next__title">{next.name}</span>
        </Link>
        {base}
      </footer>
    );
  }

  return (
    <footer className="site-footer site-footer--hi" id="contact">
      {/* the sign-off is the email link; Email (copy) and LinkedIn sit in the bottom line */}
      <a className="hi__big" href="mailto:ranaebrahim012@gmail.com">
        Say <em>hi!</em>
      </a>
      {base}
    </footer>
  );
}
