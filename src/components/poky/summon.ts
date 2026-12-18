// How Poky arrives on Home: it is the same ball you have been watching. After its round on "Say hi!",
// the end-of-page ball hands over to Poky instead of dissolving; after that Poky stays.
//
// <html> classes: "poky-waiting" while a summoned Poky is mounted and not out yet, "poky-out" once
// Poky is on screen (Pac-Man stays off from then on, so there are never two balls).

export const SUMMON = "poky-summon";
export type SummonDetail = { x: number; y: number }; // the ball's centre, viewport px

export const pokyWaiting = () => document.documentElement.classList.contains("poky-waiting");
export const pokyOut = () => document.documentElement.classList.contains("poky-out");

export function summonPoky(x: number, y: number) {
  window.dispatchEvent(new CustomEvent<SummonDetail>(SUMMON, { detail: { x, y } }));
}

// Home on the web: Poky, docked in its corner at the bottom of the page, asks the end-of-page ball to play its round
export const BALL_ROUND = "poky-ball-round";
