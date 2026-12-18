// The case-study thread, for Poky to ride (CaseThread.tsx writes it, Poky.tsx reads it).
// pts: the line's dots in path order, in the svg's own coordinates (len = length along the path);
// top: where the turn into the gap ends; down: the length of the gap run; drawn(): how far the line is drawn now;
// dy(): how far the line has travelled up with the card once it lets go.
export type ThreadRide = {
  svg: SVGSVGElement;
  pts: { x: number; y: number; len: number }[];
  top: number;
  down: number;
  drawn: () => number;
  dy: () => number;
};

export const threadRide: { current: ThreadRide | null } = { current: null };
