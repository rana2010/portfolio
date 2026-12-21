import { useEffect, useRef, useState } from "react";
import { asset } from "../asset";
import { EMAIL } from "./CopyEmail";
import { LINKEDIN } from "./ContactMenu";
import { RESUME } from "./Nav";
import { PokyMark } from "./poky/PokyMark";
import { PokyFace } from "./poky/PokyFace";

// phones and iPads (touch screens up to iPad Pro width) get the holding page for now
const HOLD = "(max-width: 1100px), (pointer: coarse) and (max-width: 1400px)";

export function usePhone() {
  const [hold, setHold] = useState(() => window.matchMedia(HOLD).matches);
  useEffect(() => {
    const mq = window.matchMedia(HOLD);
    const on = () => setHold(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return hold;
}

const SIZE = 52; // Poky's size here, px (it is the main thing on this page)
const HOP_MS = 720; // in the air
const REST_MS = 420; // on a crest: squash, then a happy face

// Phones and iPads, until the mobile version is ready: a holding page instead of the site. Poky is the star: it hops
// from crest to crest along a wavy stretch of the site's dotted line, with the same reactions as on the web (eyes on
// where it's going in the air, a squash and a happy face when it lands). Under it: the note, a copyable link, the
// résumé, email and LinkedIn, and "Rana Ebrahim, product designer" at the bottom.
export function MobileHold() {
  const [copied, setCopied] = useState(false);
  const stage = useRef<HTMLSpanElement>(null);
  const poky = useRef<HTMLSpanElement>(null);
  const [wave, setWave] = useState<{ w: number; h: number; d: string } | null>(null);

  // the wave: a gentle sine across the stage; Poky lands on its crests
  const shape = (w: number, h: number) => {
    const len = Math.max(150, Math.min(260, w / 2.4)); // one hill to the next
    const amp = Math.min(26, h * 0.12);
    const base = h - amp - 8;
    const y = (x: number) => base - amp * Math.cos(((x - len * 0.35) / len) * Math.PI * 2);
    const crests: number[] = [];
    for (let x = len * 0.35; x < w - SIZE / 2; x += len) if (x > SIZE / 2) crests.push(x);
    return { len, y, crests };
  };

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const fit = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      const { y } = shape(w, h);
      let d = "";
      for (let x = -10; x <= w + 10; x += 6) d += `${d ? "L" : "M"}${x.toFixed(1)} ${y(x).toFixed(1)}`;
      setWave({ w, h, d });
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // the hops
  useEffect(() => {
    const el = poky.current;
    if (!wave || !el) return;
    const { y, crests, len } = shape(wave.w, wave.h);
    const pupils = el.querySelector(".pupils");
    const place = (x: number, cy: number, sx = 1, sy = 1) => {
      el.style.transform = `translate(${x - SIZE / 2}px, ${cy - SIZE}px) scale(${sx}, ${sy})`;
    };
    if (!crests.length) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.dataset.face = "happy";
      return place(crests[0], y(crests[0]));
    }
    let at = 0;
    let dir = 1;
    let t0 = performance.now();
    let raf = 0;
    const lift = Math.min(90, len * 0.45);
    const frame = (t: number) => {
      raf = requestAnimationFrame(frame);
      let next = at + dir;
      if (next < 0 || next >= crests.length) (dir = -dir), (next = at + dir);
      if (next < 0 || next >= crests.length) next = at; // only one crest fits: hop in place
      const k = (t - t0) / HOP_MS;
      if (k < 1) {
        // in the air: a parabola from this crest to the next, eyes on where it's heading
        const x = crests[at] + (crests[next] - crests[at]) * k;
        const ground = y(crests[at]) + (y(crests[next]) - y(crests[at])) * k;
        const up = k < 0.5;
        place(x, ground - lift * 4 * k * (1 - k), up ? 0.94 : 0.97, up ? 1.06 : 1.03);
        el.dataset.face = "nearby";
        pupils?.setAttribute("transform", `translate(${(next === at ? 0 : Math.sign(crests[next] - crests[at])) * 3} ${up ? -2 : 2})`);
        return;
      }
      // landed: a squash that springs back, and a happy face
      const r = (t - t0 - HOP_MS) / REST_MS;
      const s = r < 0.35 ? 1 - (r / 0.35) * 0.16 : 0.84 + Math.min(1, (r - 0.35) / 0.4) * 0.16;
      place(crests[next], y(crests[next]), 2 - s, s);
      el.dataset.face = "happy";
      if (r >= 1) (at = next), (t0 = t);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [wave]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin + window.location.pathname);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      /* clipboard blocked: the address bar still has the link */
    }
  };

  return (
    <main className="mobile-hold">
      <span className="mobile-hold__stage" ref={stage} aria-hidden="true">
        {wave ? (
          <svg className="mobile-hold__line" width={wave.w} height={wave.h} viewBox={`0 0 ${wave.w} ${wave.h}`}>
            <path d={wave.d} />
          </svg>
        ) : null}
        <span className="mobile-hold__poky" ref={poky} data-face="happy">
          <PokyMark big />
          <PokyFace />
        </span>
      </span>
      <p className="mobile-hold__note">The phone version is still in the oven. For now, the full site lives on a computer.</p>
      <div className="mobile-hold__actions">
        <button type="button" className="mobile-hold__primary" onClick={() => void copy()}>
          {copied ? "Link copied" : "Copy link"}
        </button>
        <a href={asset(RESUME)} target="_blank" rel="noreferrer">
          Résumé
        </a>
        <a href={`mailto:${EMAIL}`}>Email</a>
        <a href={LINKEDIN} target="_blank" rel="noreferrer">
          LinkedIn
        </a>
      </div>
      <footer className="mobile-hold__foot">Rana Ebrahim, product designer</footer>
    </main>
  );
}
