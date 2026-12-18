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
              <path d="M5 1.75h4.1c.4 0 .8.16 1.06.44l2.4 2.4c.28.28.44.66.44 1.06v7.6c0 .83-.67 1.5-1.5 1.5H5c-.83 0-1.5-.67-1.5-1.5v-10c0-.83.67-1.5 1.5-1.5Z" />
              <path d="M9.25 1.9v2.35c0 .55.45 1 1 1h2.35M6.25 8.75h3.5M6.25 11h2" />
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
