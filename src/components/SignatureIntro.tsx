import { useLayoutEffect, useRef, useState } from "react";
import { asset } from "../asset";
import { fire, fired, INTRO_DONE, INTRO_LINE, introSeen, markIntroSeen, onWeb, reduced } from "./heroIntro";

// First visit on the web: "Rana" writes itself large in the middle, as one stroke (a pen path traced over Rana's own
// signature, used as a mask, so the letters are exactly hers), then glides into the nav. From there the line takes
// over (ReadingPath draws from the signature's tail), the headline comes in and Poky drops (Poky.tsx, "hero").
// Any click, scroll, touch or key skips to the end. Returning visitors, phones and reduced motion get no intro.

// the pen's path through the signature, in the PNG's own pixels (1142 x 489); traced from it, covers 98.8% of the ink
const PEN =
  "M290 168C295 171 311 178 320 185C329 192 338 202 342 212C346 222 350 236 345 245C340 254 324 252 310 265C296 278 278 300 260 320C242 340 218 367 200 385C182 403 167 417 150 430C133 443 116 454 100 462C84 470 66 476 55 476C44 476 36 470 32 462C28 454 27 439 30 425C33 411 40 396 48 380C56 364 66 348 80 330C94 312 110 291 130 270C150 249 172 228 200 205C228 182 267 156 300 135C333 114 367 98 400 82C433 66 471 53 500 42C529 31 555 21 575 16C595 11 606 10 620 12C634 14 654 20 662 28C670 36 673 47 670 60C667 73 659 89 645 105C631 121 608 140 585 155C562 170 532 184 505 193C478 202 447 210 425 212C403 214 379 215 375 208C371 201 387 186 400 172C413 158 435 140 455 122C475 104 499 81 520 65C541 49 578 25 580 24C582 23 550 44 530 60C510 76 482 100 460 118C438 136 418 154 400 170C382 186 363 200 355 215C347 230 349 246 352 262C355 278 364 291 372 310C380 329 388 358 398 375C408 392 418 409 430 415C442 421 454 416 470 410C486 404 509 391 525 380C541 369 553 355 565 345C577 335 588 330 595 320C602 310 606 295 605 285C604 275 598 264 590 258C582 252 572 247 560 247C548 247 532 251 520 258C508 265 494 278 485 290C476 302 469 318 468 330C467 342 473 359 480 362C487 365 499 356 510 350C521 344 533 333 545 328C557 323 570 320 580 322C590 324 593 337 605 340C617 343 638 345 650 338C662 331 667 310 675 300C683 290 693 281 700 276C707 271 715 268 715 272C715 276 708 288 700 300C692 312 667 337 670 342C673 347 703 337 720 330C737 323 757 308 770 300C783 292 792 284 800 283C808 282 811 288 815 295C819 302 815 315 822 322C829 329 849 339 855 338C861 337 863 320 860 315C857 310 833 310 835 308C837 306 854 304 870 300C886 296 910 290 930 285C950 280 972 273 990 270C1008 267 1024 266 1035 268C1046 270 1057 280 1058 285C1059 290 1051 296 1040 298C1029 300 1008 297 990 300C972 303 948 310 930 315C912 320 890 329 880 330C870 331 863 327 870 322C877 317 898 307 920 300C942 293 978 282 1000 282C1022 282 1037 294 1050 300C1063 306 1066 313 1080 318C1094 323 1126 328 1135 330";

const WRITE_MS = 1100; // the signature writes itself
const GLIDE_AT = 1200; // then shrinks into the nav
const GLIDE_MS = 600;
const LINE_AT = 1500; // the ink carries on as the line while it lands
const DROP_AT = 2250; // Poky drops off the end of the line

export function SignatureIntro() {
  const [on, setOn] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const plan = useRef<boolean | null>(null);

  // decided before the first paint, so nothing flashes in its final place first
  useLayoutEffect(() => {
    const root = document.documentElement;
    delete fired[INTRO_LINE];
    delete fired[INTRO_DONE];
    // decided once per mount (React's strict mode runs this effect twice in development)
    // "?intro" in the address replays it, to review it without clearing the browser
    const replay = new URLSearchParams(window.location.search).has("intro");
    plan.current ??= onWeb() && !reduced() && (replay || !introSeen()) && window.scrollY < 8;
    const play = plan.current;
    if (onWeb()) markIntroSeen(); // a phone visit does not use up the web intro
    if (!play) {
      setOn(false);
      // final state straight away: the line is already at the hero dot and Poky is there
      requestAnimationFrame(() => (fire(INTRO_LINE, true), fire(INTRO_DONE, true)));
      return;
    }
    root.classList.add("intro-run");
    setOn(true);
    const timers: number[] = [];
    let done = false;
    const at = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));
    const finish = (instant: boolean) => {
      if (done) return;
      done = true;
      timers.forEach(window.clearTimeout);
      root.classList.remove("intro-run", "intro-sig-home");
      setOn(false);
      if (instant) {
        root.classList.remove("intro-line"); // skipped: everything simply in place, no fades
        fire(INTRO_LINE, true);
        fire(INTRO_DONE, true);
      } else {
        fire(INTRO_DONE, false);
        timers.push(window.setTimeout(() => root.classList.remove("intro-line"), 1200)); // the last fades end, then tidy up
      }
      stopListening();
    };
    const skip = () => finish(true);
    const events = ["pointerdown", "wheel", "touchstart", "keydown"] as const;
    const stopListening = () => events.forEach((e) => window.removeEventListener(e, skip, true));
    events.forEach((e) => window.addEventListener(e, skip, { capture: true, passive: true }));

    // the glide: from the big centred signature to the nav's, as one transform
    at(GLIDE_AT, () => {
      const el = box.current, nav = document.querySelector<HTMLElement>(".site-nav__sig");
      if (!el || !nav) return;
      const a = el.getBoundingClientRect(), b = nav.getBoundingClientRect();
      const s = b.width / a.width;
      el.animate(
        [{ transform: "none" }, { transform: `translate(${b.left - a.left}px, ${b.top - a.top}px) scale(${s})` }],
        { duration: GLIDE_MS, easing: "cubic-bezier(0.65, 0, 0.35, 1)", fill: "forwards" },
      );
    });
    at(LINE_AT, () => {
      root.classList.add("intro-line");
      fire(INTRO_LINE, false);
    });
    at(GLIDE_AT + GLIDE_MS, () => root.classList.add("intro-sig-home")); // the nav's own signature takes over
    at(DROP_AT, () => finish(false));
    return () => {
      timers.forEach(window.clearTimeout);
      stopListening();
      root.classList.remove("intro-run", "intro-sig-home", "intro-line");
    };
  }, []);

  if (!on) return null;
  return (
    <div className="sig-intro" aria-hidden="true">
      <div className="sig-intro__sig" ref={box}>
        <svg viewBox="0 0 1142 489">
          <defs>
            <mask id="sig-ink" maskUnits="userSpaceOnUse" x="0" y="0" width="1142" height="489" style={{ maskType: "alpha" }}>
              <image href={asset("/signature.png?v=7")} width="1142" height="489" />
            </mask>
            <mask id="sig-pen" maskUnits="userSpaceOnUse" x="0" y="0" width="1142" height="489">
              <path className="sig-intro__pen" d={PEN} pathLength={1} style={{ animationDuration: `${WRITE_MS}ms` }} />
            </mask>
          </defs>
          <g mask="url(#sig-pen)">
            <rect width="1142" height="489" fill="currentColor" mask="url(#sig-ink)" />
          </g>
          {/* the last few hairlines the pen misses, filled in as it lifts */}
          <rect className="sig-intro__rest" width="1142" height="489" fill="currentColor" mask="url(#sig-ink)" style={{ animationDelay: `${WRITE_MS - 150}ms` }} />
        </svg>
      </div>
    </div>
  );
}
