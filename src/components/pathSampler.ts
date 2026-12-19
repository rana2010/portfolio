// Points along an SVG path by length, fast. path.getPointAtLength walks the path from its start on every call, so
// sampling a long line (Home's reading path is ~10,000px) every few pixels took half a second and froze the page
// (and Poky) while it loaded. Our lines are only M, L and C commands, so this reads the path's "d" once, measures
// each piece (curves through a small table of chords) and answers by binary search. Anything else falls back to the
// browser's own methods.

type Pt = { x: number; y: number };
type Piece = { from: number; len: number; at: (s: number) => Pt }; // s: length into the piece

const cubic = (a: Pt, b: Pt, c: Pt, d: Pt, t: number): Pt => {
  const u = 1 - t;
  return {
    x: u * u * u * a.x + 3 * u * u * t * b.x + 3 * u * t * t * c.x + t * t * t * d.x,
    y: u * u * u * a.y + 3 * u * u * t * b.y + 3 * u * t * t * c.y + t * t * t * d.y,
  };
};

function curvePiece(a: Pt, b: Pt, c: Pt, d: Pt, from: number): Piece {
  const N = 48;
  const lens = [0];
  let prev = a;
  for (let i = 1; i <= N; i++) {
    const p = cubic(a, b, c, d, i / N);
    lens.push(lens[i - 1] + Math.hypot(p.x - prev.x, p.y - prev.y));
    prev = p;
  }
  const len = lens[N];
  return {
    from,
    len,
    at: (s) => {
      let lo = 0, hi = N;
      while (hi - lo > 1) {
        const m = (lo + hi) >> 1;
        if (lens[m] < s) lo = m;
        else hi = m;
      }
      const span = lens[hi] - lens[lo] || 1;
      return cubic(a, b, c, d, (lo + (s - lens[lo]) / span) / N);
    },
  };
}

// path: the element, or just its "d" (then only M, L and C are understood)
export function pathSampler(path: SVGPathElement | string): { total: number; at: (len: number) => Pt } {
  const d = typeof path === "string" ? path : (path.getAttribute("d") ?? "");
  const el = typeof path === "string" ? null : path;
  const fallback = el ? { total: el.getTotalLength(), at: (l: number) => el.getPointAtLength(l) } : { total: 0, at: () => ({ x: 0, y: 0 }) };
  if (/[^MLC0-9eE.,\s-]/.test(d)) return fallback;
  const tokens = d.match(/[MLC]|-?[\d.]+(?:e-?\d+)?/g) ?? [];
  const pieces: Piece[] = [];
  let cur: Pt = { x: 0, y: 0 };
  let total = 0;
  let i = 0;
  const num = () => Number(tokens[i++]);
  while (i < tokens.length) {
    const cmd = tokens[i++];
    if (cmd === "M") cur = { x: num(), y: num() };
    else if (cmd === "L") {
      const a = cur, b = { x: num(), y: num() };
      const len = Math.hypot(b.x - a.x, b.y - a.y);
      if (len > 0) pieces.push({ from: total, len, at: (s) => ({ x: a.x + ((b.x - a.x) * s) / len, y: a.y + ((b.y - a.y) * s) / len }) });
      total += len;
      cur = b;
    } else if (cmd === "C") {
      const b = { x: num(), y: num() }, c = { x: num(), y: num() }, e = { x: num(), y: num() };
      const piece = curvePiece(cur, b, c, e, total);
      pieces.push(piece);
      total += piece.len;
      cur = e;
    } else return fallback;
  }
  if (!pieces.length) return fallback;
  const start = cur;
  return {
    total,
    at: (len) => {
      if (len <= 0) return pieces[0].at(0);
      let lo = 0, hi = pieces.length - 1;
      while (lo < hi) {
        const m = (lo + hi + 1) >> 1;
        if (pieces[m].from <= len) lo = m;
        else hi = m - 1;
      }
      const p = pieces[lo];
      return len >= total ? (pieces[pieces.length - 1].at(pieces[pieces.length - 1].len) ?? start) : p.at(Math.min(p.len, len - p.from));
    },
  };
}
