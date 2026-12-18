// The Home intro (web only, first visit): the signature writes itself, glides into the nav, its ink carries on as
// the reading line, the headline comes in line by line and Poky drops off the end of the line.
//
// <html> classes: "intro-run" while the intro plays (the nav signature, headline and line wait for it),
// "intro-line" once the line starts drawing (the headline lines fade in), "poky-hero" on Home's web layout, where
// Poky lives in the hero from the start (the end-of-page ball stays away).
// Events: INTRO_LINE when the line should draw from the signature, INTRO_DONE when Poky should drop.
// detail.instant: true when the intro was skipped or not played (no animation, straight to the final state).

export const WEB = "(min-width: 768px)";
export const INTRO_LINE = "intro-line";
export const INTRO_DONE = "intro-done";
export type IntroDetail = { instant: boolean };
const SEEN = "rana-intro-seen";

export const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export const onWeb = () => window.matchMedia(WEB).matches;
export const introRunning = () => document.documentElement.classList.contains("intro-run");

export function introSeen() {
  try {
    return localStorage.getItem(SEEN) === "1";
  } catch {
    return false;
  }
}
export function markIntroSeen() {
  try {
    localStorage.setItem(SEEN, "1");
  } catch {
    /* private mode: it plays again next time, which is fine */
  }
}

// what has fired on this page load, so a listener that mounts late still gets it
export const fired: Record<string, IntroDetail | undefined> = {};
export const fire = (name: string, instant: boolean) => {
  fired[name] = { instant };
  window.dispatchEvent(new CustomEvent<IntroDetail>(name, { detail: { instant } }));
};
// run fn once the event has fired (now, if it already has); returns a cleanup
export function onIntro(name: string, fn: (d: IntroDetail) => void) {
  const got = fired[name];
  if (got) {
    fn(got);
    return () => {};
  }
  const h = (e: Event) => fn((e as CustomEvent<IntroDetail>).detail);
  window.addEventListener(name, h, { once: true });
  return () => window.removeEventListener(name, h);
}
