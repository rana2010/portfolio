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
const R = SIZE / 2;
const G = 2400; // gravity, px/s², the same as Poky's physics on the web
type Pluck = { x: number; a: number; at: number };

// a hand-drawn-feeling line: a smooth curve through hills of different sizes (not a regular wave)
function curve(w: number, h: number) {
  const a = Math.min(44, h * 0.15);
  const base = h * 0.7;
  const anchors: [number, number][] = [
    [-60, base + a * 0.3],
    [w * 0.14, base - a * 0.75],
    [w * 0.36, base + a * 0.4],
    [w * 0.6, base - a],
    [w * 0.83, base + a * 0.2],
    [w + 60, base - a * 0.45],
  ];
  const pts: [number, number][] = [];
  for (let i = 0; i < anchors.length - 1; i++) {
    const p0 = anchors[Math.max(0, i - 1)], p1 = anchors[i], p2 = anchors[i + 1], p3 = anchors[Math.min(anchors.length - 1, i + 2)];
    for (let k = 0; k < 24; k++) {
      const t = k / 24, t2 = t * t, t3 = t2 * t;
      const f = (a0: number, a1: number, a2: number, a3: number) => 0.5 * (2 * a1 + (-a0 + a2) * t + (2 * a0 - 5 * a1 + 4 * a2 - a3) * t2 + (-a0 + 3 * a1 - 3 * a2 + a3) * t3);
      pts.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  pts.push(anchors[anchors.length - 1]);
  return (x: number) => {
    let i = 1;
    while (i < pts.length - 1 && pts[i][0] < x) i++;
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    return y0 + (y1 - y0) * Math.min(1, Math.max(0, (x - x0) / (x1 - x0 || 1)));
  };
}

// Phones and iPads, until the mobile version is ready: a holding page instead of the site. Poky is the star. It
// dribbles in along a curvy stretch of the site's dotted line, settles, does a few small dribbles, settles again, then
// takes a big jump somewhere else on the line, bouncing out the landing, again and again. It moves with real gravity,
// and the line gives under it like a string when it lands. Its reactions match the web: eyes on where it's going in
// the air (the flying face when it's fast), a squash and a happy face on a big landing, blinking while it rests.
// Under it: the note, a copyable link, the résumé, email and LinkedIn, and "Rana Ebrahim, product designer" at the
// bottom.
export function MobileHold() {
  const [copied, setCopied] = useState(false);
  const stage = useRef<HTMLSpanElement>(null);
  const line = useRef<SVGPathElement>(null);
  const poky = useRef<HTMLSpanElement>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const fit = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const el = poky.current;
    const path = line.current;
    if (!size || !el || !path) return;
    const { w, h } = size;
    const base = curve(w, h);
    const plucks: Pluck[] = [];
    // the line gives under a landing and wobbles back, like a plucked string
    const give = (x: number, now: number) =>
      plucks.reduce((sum, p) => {
        const age = (now - p.at) / 1000;
        return sum + p.a * Math.exp(-(((x - p.x) / 70) ** 2)) * Math.exp(-age / 0.32) * Math.cos(age * 17);
      }, 0);
    const lineY = (x: number, now: number) => base(x) + give(x, now);
    const draw = (now: number) => {
      let d = "";
      for (let x = -10; x <= w + 10; x += 5) d += `${d ? "L" : "M"}${x} ${lineY(x, now).toFixed(1)}`;
      path.setAttribute("d", d);
    };
    const pupils = el.querySelector(".pupils");
    const look = (x: number, y: number) => pupils?.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    const put = (x: number, y: number, sx: number, sy: number) =>
      (el.style.transform = `translate(${(x - R).toFixed(1)}px, ${(y - SIZE).toFixed(1)}px) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      draw(0);
      el.dataset.face = "happy";
      return void put(w * 0.6, base(w * 0.6), 1, 1);
    }

    // y is the ball's bottom. It dribbles in from the left edge
    let x = -SIZE, y = base(0) - 140, vx = 300, vy = 0;
    let phase: "air" | "roll" | "rest" = "air";
    let entering = true;
    let restUntil = 0;
    let next: "kick" | "jump" = "kick";
    let squashAt = -1e9, squashK = 0, happyUntil = 0, nextBlink = 0, blinkUntil = 0, last = 0, raf = 0;

    const land = (now: number, impact: number) => {
      plucks.push({ x, a: Math.min(16, impact / 75), at: now });
      if (plucks.length > 6) plucks.shift();
      squashAt = now;
      squashK = Math.min(1, impact / 900);
      if (impact > 450) happyUntil = now + 800;
    };
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = last ? Math.min(0.033, (now - last) / 1000) : 0;
      last = now;

      if (phase === "rest" && now >= restUntil) {
        if (next === "kick") {
          // a few small dribbles, toward the roomier side
          const dir = x < w / 2 ? 1 : -1;
          (vx = dir * (110 + Math.random() * 60)), (vy = -380);
          next = "jump";
        } else {
          // a big jump to somewhere else on the line: a real ballistic arc that lands on the target
          const dir = x < w / 2 ? 1 : -1;
          const tx = Math.max(R + 12, Math.min(w - R - 12, x + dir * w * (0.3 + Math.random() * 0.14)));
          const ty = base(tx);
          const peak = Math.min(y, ty) - Math.max(40, Math.min(150, Math.min(y, ty) - SIZE - 8)); // as high as fits on the stage
          vy = -Math.sqrt(2 * G * (y - peak));
          const t = (-vy + Math.sqrt(vy * vy - 2 * G * (y - ty))) / G;
          vx = (tx - x) / t;
          next = "kick";
        }
        phase = "air";
      }

      if (phase === "air") {
        vy += G * dt;
        x += vx * dt;
        y += vy * dt;
        if (entering && x > R + 8) entering = false;
        if (!entering && ((x < R + 6 && vx < 0) || (x > w - R - 6 && vx > 0))) vx = -vx * 0.6; // off the edges: bounce back
        const ground = lineY(x, now);
        if (y >= ground && vy > 0) {
          const impact = vy;
          y = ground;
          land(now, impact);
          if (impact < 170) phase = "roll";
          else (vy = -impact * 0.5), (vx *= 0.8); // the bounce out of a landing: the dribble
        }
      } else {
        // rolling to a stop on the line, then resting
        if (phase === "roll") {
          x += vx * dt;
          vx *= Math.exp(-4.5 * dt);
          if (Math.abs(vx) < 6) (phase = "rest"), (restUntil = now + (next === "jump" ? 900 : 1400));
        }
        y = lineY(x, now);
      }

      // squash on landing (and spring back), a slight stretch in the air
      const age = (now - squashAt) / 1000;
      let sy = 1;
      if (age < 0.07) sy = 1 - 0.24 * squashK * (age / 0.07);
      else if (age < 0.2) sy = 1 - 0.24 * squashK + 0.3 * squashK * ((age - 0.07) / 0.13);
      else if (age < 0.34) sy = 1 + 0.06 * squashK * (1 - (age - 0.2) / 0.14);
      if (phase === "air") sy = Math.max(sy, 1 + Math.min(0.08, Math.abs(vy) / 9000));
      put(x, y, 2 - sy, sy);

      // faces
      let face = "nearby";
      if (phase === "air") {
        face = Math.hypot(vx, vy) > 650 ? "flying" : "nearby";
        look(Math.sign(vx) * 2.5, vy < 0 ? -2 : 2);
      } else {
        look(0, 0);
        if (now < happyUntil) face = "happy";
        else {
          // a blink every 3-5 s while it rests
          if (!nextBlink) nextBlink = now + 2500;
          if (now >= nextBlink) (blinkUntil = now + 120), (nextBlink = now + 3000 + Math.random() * 2000);
          if (now < blinkUntil) face = "blink";
        }
      }
      if (el.dataset.face !== face) el.dataset.face = face;
      draw(now);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [size]);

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
        <svg className="mobile-hold__line" width={size?.w ?? 0} height={size?.h ?? 0} viewBox={`0 0 ${size?.w ?? 0} ${size?.h ?? 0}`}>
          <path ref={line} />
        </svg>
        <span className="mobile-hold__poky" ref={poky} data-face="happy">
          <PokyMark big />
          <PokyFace />
        </span>
      </span>
      {/* a teaser of what waits on a computer: an iPad and a phone slowly scrolling through the Pulse case study */}
      <span className="mobile-hold__devices" aria-hidden="true">
        <span className="mobile-hold__device is-ipad">
          <img src={asset("/work/pulse-scroll.webp")} alt="" decoding="async" />
        </span>
        <span className="mobile-hold__device is-phone">
          <img src={asset("/work/pulse-scroll.webp")} alt="" decoding="async" />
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
