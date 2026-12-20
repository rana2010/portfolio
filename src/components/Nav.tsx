import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { MoonIcon, SunIcon, useTheme } from "./theme";
import { playBall } from "./ball/playBall";
import { asset } from "../asset";
import { ContactMenu } from "./ContactMenu";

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
          <NavLink className="site-nav__link" to="/handcrafted" viewTransition>
            Handcrafted
          </NavLink>
          <ContactMenu />
          <a className="site-nav__link" href={asset(RESUME)} target="_blank" rel="noreferrer" aria-label="Résumé, PDF, opens in a new tab">
            Résumé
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
