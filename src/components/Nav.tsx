import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { MoonIcon, SunIcon, useTheme } from "./theme";
import { playBall } from "./ball/playBall";
import { asset } from "../asset";
import { CopyEmail } from "./CopyEmail";

const RESUME = "/Rana_Ebrahim_resume.pdf"; // the current resume (Rana, 17 Dec, 12:17)

export function Nav() {
  const { theme, toggle } = useTheme();
  // the ball: home page only. It waits out of sight until the end of the page (see playBall).
  const ball = useRef<HTMLSpanElement>(null);
  const { pathname } = useLocation();
  const onHome = pathname === "/" || pathname === "/home";
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (!ball.current || !onHome) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    return playBall(ball.current);
  }, [onHome]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header className={scrolled ? "site-nav is-scrolled" : "site-nav"}>
        <Link className="site-nav__name" to="/" viewTransition aria-label="Rana Ebrahim, home">
          {/* Rana's own signature, drawn in the text colour (the PNG is only used as a mask) */}
          <span className="site-nav__sig" style={{ "--sig": `url(${asset("/signature.png?v=7")})` } as CSSProperties} />
        </Link>
        <nav className="site-nav__links" aria-label="Main">
          <NavLink to="/handcrafted" viewTransition>
            Handcrafted
          </NavLink>
          <CopyEmail label="Contact" copiedLabel="Copied" />
          {/* Resume as an icon, next to the theme switch, so the nav stays two words */}
          <a className="site-nav__icon" href={asset(RESUME)} target="_blank" rel="noreferrer" title="Resume (PDF)" aria-label="Resume, PDF, opens in a new tab">
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M4 1.75h5.5L12.5 4.75v9.5H4z" />
              <path d="M9.5 1.75v3h3M6 8h4.5M6 10.5h4.5" />
            </svg>
          </a>
          <button
            className="site-nav__theme"
            type="button"
            onClick={toggle}
            aria-label={theme === "light" ? "Switch to dark theme" : "Switch to light theme"}
          >
            {theme === "light" ? <SunIcon /> : <MoonIcon />}
          </button>
        </nav>
      </header>
      {onHome && <span ref={ball} className="ball" aria-hidden="true" />}
    </>
  );
}
