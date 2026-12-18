import { DOT_PITCH } from "./grid";

// Shared by the reading lines (case studies, Handcrafted).
export type V = { x: number; y: number; r?: number; rv?: number }; // a corner; r caps its turn, rv (optional) its vertical side for a steeper turn

const P = DOT_PITCH;
const K = 0.5523; // cubic handle length for a quarter circle

// Home's corner rule: every corner becomes a quarter ellipse taking up to half of each side it shares with another
// corner (all of an end side), capped by its r and never wider than 1.6× its height.
export function roundRoute(route: V[]): string {
  const f = (n: number) => n.toFixed(1);
  const isCorner = (i: number) => i > 0 && i < route.length - 1;
  const side = (i: number, j: number) => Math.hypot(route[j].x - route[i].x, route[j].y - route[i].y) / (isCorner(i) && isCorner(j) ? 2 : 1);
  const dir = (v: number) => (Math.abs(v) < 0.5 ? 0 : Math.sign(v));
  let d = `M ${f(route[0].x)} ${f(route[0].y)}`;
  for (let i = 1; i < route.length - 1; i++) {
    const prev = route[i - 1], here = route[i], next = route[i + 1];
    const inDir = { x: dir(here.x - prev.x), y: dir(here.y - prev.y) };
    const outDir = { x: dir(next.x - here.x), y: dir(next.y - here.y) };
    let rIn = side(i - 1, i), rOut = side(i, i + 1);
    const v = inDir.y ? rIn : rOut;
    const h = Math.min(inDir.x ? rIn : rOut, here.r ?? P * 10, Math.max(v * 1.6, P * 2));
    const vv = Math.min(v, here.rv ?? here.r ?? P * 14);
    if (inDir.x) [rIn, rOut] = [h, vv];
    else [rIn, rOut] = [vv, h];
    const a = { x: here.x - inDir.x * rIn, y: here.y - inDir.y * rIn };
    const b = { x: here.x + outDir.x * rOut, y: here.y + outDir.y * rOut };
    d += ` L ${f(a.x)} ${f(a.y)} C ${f(a.x + inDir.x * rIn * K)} ${f(a.y + inDir.y * rIn * K)} ${f(b.x - outDir.x * rOut * K)} ${f(b.y - outDir.y * rOut * K)} ${f(b.x)} ${f(b.y)}`;
  }
  const last = route[route.length - 1];
  return d + ` L ${f(last.x)} ${f(last.y)}`;
}
