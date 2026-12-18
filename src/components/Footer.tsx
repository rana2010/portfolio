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
  // case studies and Handcrafted have no "Say hi!" block, so their base line carries the contact links
  // pages without the "Say hi!" block carry Email and LinkedIn in their bottom line (the resume is in the nav)
  const base = (withLinks: boolean) => (
    <div className="site-footer__base">
      <p>© 2026 Rana Ebrahim</p>
      {withLinks ? (
        <p className="site-footer__contact">
          <CopyEmail className="u-link" label="Email" copiedLabel="Email copied ✓" />
          <a className="u-link" href="https://www.linkedin.com/in/rana-ebrahimm/" target="_blank" rel="noreferrer">
            LinkedIn
          </a>
        </p>
      ) : null}
    </div>
  );

  if (plain) return <footer className="site-footer">{base(true)}</footer>;

  if (next) {
    return (
      <footer className="site-footer site-footer--case">
        <Link className="ds-next" to={next.to} viewTransition={!next.to.includes("#")}>{/* to a spot on a page (#work): straight there, no cross-fade to wait for */}
          <span className="sr-only">Next project: </span>
          <span className="ds-next__title">{next.name}</span>
        </Link>
        {base(true)}
      </footer>
    );
  }

  return (
    <footer className="site-footer site-footer--hi" id="contact">
      <div className="site-footer__links">
        <CopyEmail className="u-link" label="Email" copiedLabel="Email copied ✓" />
        <a className="u-link" href="https://www.linkedin.com/in/rana-ebrahimm/" target="_blank" rel="noreferrer">
          LinkedIn
        </a>
      </div>
      <p className="hi__big">
        Say <em>hi!</em>
      </p>
      {base(false)}
    </footer>
  );
}
