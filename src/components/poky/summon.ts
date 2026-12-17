// How Poky arrives on Home: it is the same ball you have been watching. Two things can hand over to it,
// once per visit: the end-of-page ball (after its round on "Say hi!") and Pac-Man (after you stop on a
// section for 3 seconds while scrolling back up). Whichever happens first wins; after that Poky stays.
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
