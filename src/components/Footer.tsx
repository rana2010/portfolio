import { Link } from "react-router-dom";
import { CraftSign } from "./CraftSign";

export function Footer({
  next,
  plain,
  craft,
}: {
  giant?: boolean;
  next?: { name: string; to: string };
  plain?: boolean; // just the base line, no "Say hi!"
  craft?: boolean; // Home: the handwritten link to Handcrafted on the right end of the base line
}) {
  // the bottom line: just the name (Email and LinkedIn are in the nav's Contact menu, the resume is in the nav)
  const base = (
    <div className="site-footer__base">
      <p>© 2026 Rana Ebrahim</p>
      {craft && <CraftSign />}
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
      {/* the sign-off is the email link */}
      <a className="hi__big" href="mailto:ranaebrahim012@gmail.com">
        Say <em>hi!</em>
      </a>
      {base}
    </footer>
  );
}
