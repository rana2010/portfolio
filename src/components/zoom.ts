import type { CSSProperties } from "react";

// Phones: a desktop screenshot shows as a readable crop around (fx, fy), 0-1 across and down; r is its height / width.
// Its box needs the class m-zoom; tapping it opens the whole image (ZoomView). Ignored on desktop.
export type Zoom = { fx: number; fy: number; r: number };

export const zoomProps = (z?: Zoom) =>
  z ? { "data-zoom": "", style: { "--fx": z.fx, "--fy": z.fy, "--r": z.r } as CSSProperties } : {};
