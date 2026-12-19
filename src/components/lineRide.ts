// Home's reading line, for Poky to ride (ReadingPath.tsx writes it, Poky.tsx reads it). dots: the line's dots in path
// order, in the svg's coordinates (len: length along the line); drawn(): how far it is drawn now; introLen: where the
// zip in stops.
export type LineRide = { svg: SVGSVGElement; dots: { x: number; y: number; len: number }[]; drawn: () => number; introLen: number };

export const lineRide: { current: LineRide | null } = { current: null };
