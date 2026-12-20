import { DOT_PITCH, snapX, snapY } from "../grid";
import { pokyWaiting, summonPoky } from "../poky/summon";

/* The home page ball, once per page load. It stays out of sight until you reach the end of the page, then
   drops into the bottom-right corner, plays one round (low hops along the footer line, a jump onto "Say hi!",
   a drop to the bottom-left floor, bounces back alternating floor and footer line), settles in its corner
   and dissolves into the nearest background dots. Scroll up mid-play and it hops home and dissolves. After
   that it lives on as Pac-Man: the reading line's tip eats the line as you scroll back up (ReadingPath,
   via the "ball-pacman" class on <html>). Every flight is a true parabola under one gravity; bounce heights
   follow a coefficient of restitution. Returns a cleanup function. */
/* The footer line the ball plays on: the reading path's dotted floor when the home page has one,
   otherwise the footer hairline. Viewport coordinates. On Home the line ends where the handwriting starts. */
function footerLine() {
  const base = document.querySelector<HTMLElement>(".site-footer__base")?.getBoundingClientRect();
  if (!base) return undefined;
  const floorY = Number(document.querySelector<SVGElement>(".reading-path")?.dataset.floorY);
  const top = floorY && Math.abs(floorY - window.scrollY - base.top) < 30 ? floorY - window.scrollY : base.top;
  const sign = document.querySelector(".craft-sign__words")?.getBoundingClientRect();
  return { top, left: base.left, right: sign && sign.top < base.top ? sign.left : base.right }; // phones: the words sit under the line
}

let playedThisLoad = false;
const PACMAN = "ball-pacman";

// opts (Home on the web, Poky.tsx): play the round on another element (Poky), starting from where it is (`from`, its
// centre): along the footer line, onto "Say hi!", then a couple of hops on the line, where it stays (`done` once it
// has; without a line it goes back to `home()`, its corner). No drop-in,
// no dissolve, no Pac-Man, not tied to the scroll.
// live: kept up to date every frame with where the ball is (centre) and how fast it moves, so the caller can cut the
// round short and hand the ball to its own physics mid-flight
type Live = { x: number; y: number; vx: number; vy: number };
type RoundOpts = { home: () => { x: number; y: number }; from: { x: number; y: number }; done: () => void; live?: Live };

export function playBall(el: HTMLElement, opts?: RoundOpts) {
  const G = 2600; // gravity, px/s²
  const E = 0.62; // restitution: speed kept per bounce (height kept = E²)
  const R = el.offsetWidth / 2 || 15; // the real ball radius

  type V = { x: number; y: number };
  type Hit = "floor" | "line" | "say" | null;
  // one flight: from a to b, peaking `apex` px above the higher end; gDown > G = pushed down (dribble)
  type Arc = { a: V; b: V; Y: number; tUp: number; tDown: number; gDown: number; hit: Hit };
  const arc = (a: V, b: V, apex: number, hit: Hit, gDown = G): Arc => {
    const Y = Math.min(a.y, b.y) - apex;
    const tUp = Math.sqrt((2 * (a.y - Y)) / G);
    const tDown = Math.sqrt((2 * (b.y - Y)) / gDown);
    return { a, b, Y, tUp, tDown, gDown, hit };
  };

  let origin: V = { x: 0, y: 0 };
  let pos: V = { x: 0, y: 0 };
  let vy = 0;
  let squash = 0;
  let arcs: Arc[] = [];
  let ai = 0;
  let t0 = 0;
  let raf = 0;
  let lastNow = 0;
  let done: () => void = () => {};
  let wait = 0;
  let playing = false;
  let gone = false;

  // home = where CSS parks the button (fixed, right/bottom). Read from the stylesheet, never from the
  // moving element, so it is right even mid-flight.
  const homeCentre = () => {
    if (opts) return opts.home();
    const cs = getComputedStyle(el);
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    return { x: window.innerWidth - parseFloat(cs.right) - w / 2, y: window.innerHeight - parseFloat(cs.bottom) - h / 2 };
  };

  // the words of "Say hi!" (not the whole line box): where the ball can actually land
  const sayBox = () => {
    const el2 = document.querySelector<HTMLElement>(".hi__big");
    if (!el2) return null;
    const range = document.createRange();
    range.selectNodeContents(el2);
    const r = range.getBoundingClientRect();
    if (!r.width || r.top < 70 || r.bottom > origin.y) return null;
    return { left: r.left + 4, right: r.right - 10, top: r.top + r.height * 0.16 - R, width: r.width };
  };

  // part 1: from the bottom-right corner, low hops along the footer line until close to "Say hi!",
  // a jump up onto the words, a second bounce on them, then a drop to the bottom-left floor
  const planOver = (onLine = false): Arc[] => {
    origin = homeCentre();
    const W = window.innerWidth;
    const floor = origin.y;
    const leftX = W - origin.x;
    const list: Arc[] = [];
    let p: V = { ...pos };
    const say = sayBox();
    const lineR = footerLine();
    const hasLine = lineR && lineR.top < floor - 10 && lineR.top > 80;

    if (hasLine && lineR) {
      const ly = lineR.top - R;
      // up onto the line
      const first = { x: Math.min(lineR.right - R, p.x - 90), y: ly };
      list.push(arc(p, first, 120, "line")); // high: it clears the handwriting at the line's right end on Home
      p = first;
      // low, even hops leftwards until just past the end of "Say hi!"
      const stopX = say ? say.right + 150 : W * 0.45;
      const HOP = 42;
      const stepX = 150;
      let guard = 0;
      while (p.x - stepX > stopX && guard++ < 20) {
        const q = { x: p.x - stepX, y: ly };
        list.push(arc(p, q, HOP, "line"));
        p = q;
      }
    }

    if (say) {
      // jump up onto the near end of the words
      const land1 = { x: say.right - say.width * 0.15, y: say.top };
      list.push(arc(p, land1, 90, "say"));
      // one more bounce on the words (lower: height × E²), moving left
      const drop = land1.y - (Math.min(p.y, land1.y) - 90);
      const h2 = Math.max(40, drop * E * E);
      const land2 = { x: say.left + say.width * 0.4, y: say.top };
      list.push(arc(land1, land2, h2, "say"));
      const h3 = Math.max(24, h2 * E * E);
      if (onLine && hasLine && lineR) {
        // Poky on Home: back down onto the footer line to the right of the words, two smaller hops along it, and it
        // stays there (no trip to the floor and back)
        const ly = lineR.top - R;
        const end = Math.min(lineR.right - R * 3, say.right + 230);
        const a1 = { x: Math.min(end - 70, say.right + 80), y: ly };
        const a2 = { x: Math.min(end - 22, a1.x + 60), y: ly };
        list.push(arc(land2, a1, h3, "line"));
        list.push(arc(a1, a2, Math.max(18, h3 * E * E), "line"));
        list.push(arc(a2, { x: Math.max(a2.x, end), y: ly }, Math.max(7, h3 * E ** 4), "line"));
        return list;
      }
      // off the left end and down to the floor
      const down = { x: Math.max(leftX, say.left - R), y: floor };
      list.push(arc(land2, down, h3, "floor"));
      p = down;
    } else {
      const down = { x: leftX + 40, y: floor };
      list.push(arc(p, down, 160, "floor"));
      p = down;
    }

    return list;
  };

  // Poky's round on Home (opts): it waits at the bottom of the screen, under "Say hi!", so the round goes one way only,
  // left to right, never back and forth: one jump up onto the words near where it is, a bounce along them, a hop down
  // onto the footer line past them, two smaller hops along it, and it stays there. Null when there is no "Say hi!" or
  // no footer line on screen (then the corner round below plays).
  const planPoky = (): Arc[] | null => {
    origin = homeCentre();
    const say = sayBox();
    const lineR = footerLine();
    const floor = origin.y;
    if (!say || !lineR || !(lineR.top < floor - 10 && lineR.top > 80)) return null;
    const ly = lineR.top - R;
    const list: Arc[] = [];
    const p: V = { ...pos };
    const land1 = { x: Math.max(say.left + say.width * 0.5, Math.min(say.right - say.width * 0.3, p.x + 40)), y: say.top };
    list.push(arc(p, land1, 70, "say"));
    const fall = land1.y - (Math.min(p.y, land1.y) - 70);
    const h2 = Math.max(36, fall * E * E);
    const land2 = { x: say.right - say.width * 0.08, y: say.top };
    list.push(arc(land1, land2, h2, "say"));
    // down onto the line, then dying bounces like a real ball: each lower (height × E²), each as long as its time in
    // the air at the sideways speed it carries (slowing a little each time), never past the line's end
    const lim = lineR.right - R * 3;
    const h3 = Math.max(24, h2 * E * E);
    const a1 = { x: Math.min(lim - 60, say.right + 80), y: ly };
    const down = arc(land2, a1, h3, "line");
    const vx = (a1.x - land2.x) / (down.tUp + down.tDown);
    const air = (h: number) => 2 * Math.sqrt((2 * h) / G);
    const h4 = Math.max(12, h3 * E * E), h5 = Math.max(5, h4 * E * E);
    const a2 = { x: Math.min(lim - 20, a1.x + vx * 0.85 * air(h4)), y: ly };
    const a3 = { x: Math.min(lim, a2.x + vx * 0.7 * air(h5)), y: ly };
    list.push(down);
    list.push(arc(a1, a2, h4, "line"));
    list.push(arc(a2, a3, h5, "line"));
    return list;
  };

  // part 2: no stop. From the drop it bounces back to its corner, alternating one bounce on the floor
  // and one on the footer line, at an easy pace; near the corner the bounces die out (height × E²).
  const planBack = (dropH: number): Arc[] => {
    origin = homeCentre();
    const floor = origin.y;
    const list: Arc[] = [];
    let p: V = { ...pos };
    const lineR = footerLine();
    const ly = lineR && lineR.top < floor - 10 && lineR.top > 80 ? lineR.top - R : null;
    const lineLeft = lineR ? lineR.left + R : 0;
    const lineRight = lineR ? lineR.right - R : 0;
    const VX = 190; // px/s: relaxed
    const H = Math.min(120, Math.max(90, dropH * E * E)); // apex above the higher end of each hop
    const flight = (a: V, b: V, h: number) => {
      const Y = Math.min(a.y, b.y) - h;
      return Math.sqrt((2 * (a.y - Y)) / G) + Math.sqrt((2 * (b.y - Y)) / G);
    };
    // the dying bounces at the end, on the floor
    const tail: number[] = [];
    for (let h = H * E * E; h > 6; h *= E * E) tail.push(h);
    const tailDist = tail.reduce((d, h) => d + VX * 2 * Math.sqrt((2 * h) / G), 0);
    let onLine: boolean = false;
    let guard = 0;
    while (guard++ < 40) {
      const left = origin.x - p.x;
      if (left <= tailDist + 40) break;
      // next surface: alternate line / floor (the line only where it exists under the ball)
      const wantLine: boolean = !onLine && ly !== null;
      const y = wantLine ? (ly as number) : floor;
      const est = VX * flight(p, { x: p.x + 100, y }, H);
      let qx = p.x + Math.min(est, left - tailDist);
      if (wantLine) qx = Math.max(lineLeft, Math.min(lineRight, qx));
      const q = { x: qx, y };
      list.push(arc(p, q, H, wantLine ? "line" : "floor"));
      p = q;
      onLine = wantLine;
    }
    // finish on the floor and let it settle into the corner
    if (onLine) {
      const q = { x: p.x + Math.min(VX * flight(p, { x: p.x, y: floor }, H * 0.8), (origin.x - p.x) * 0.5), y: floor };
      list.push(arc(p, q, H * 0.8, "floor"));
      p = q;
    }
    const totalTail = tail.reduce((a, h) => a + 2 * Math.sqrt((2 * h) / G), 0) || 1;
    const rest = origin.x - p.x;
    tail.forEach((h, k) => {
      const q = { x: k === tail.length - 1 ? origin.x : p.x + (rest * 2 * Math.sqrt((2 * h) / G)) / totalTail, y: floor };
      list.push(arc(p, q, h, "floor"));
      p = q;
    });
    if (Math.abs(p.x - origin.x) > 0.5) list.push(arc(p, { x: origin.x, y: floor }, 3, "floor"));
    return list;
  };

  // the ball lands on "Say hi!": the words dip under it and turn orange for a moment
  const dipSay = () => {
    const say = document.querySelector<HTMLElement>(".hi__big");
    if (!say) return;
    say.classList.add("is-hit");
    window.setTimeout(() => say.classList.remove("is-hit"), 900);
    say.animate(
      [{ transform: "translateY(0)" }, { transform: "translateY(4px)" }, { transform: "translateY(0)" }],
      { duration: 300, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" },
    );
  };

  const render = () => {
    const stretch = Math.min(0.05, Math.abs(vy) / 30000);
    const sx = 1 + 0.1 * squash - stretch * 0.5;
    const sy = 1 - 0.12 * squash + stretch;
    const lift = (1 - sy) * R; // keep the bottom on the surface while squashed
    el.style.transform = `translate(${(pos.x - origin.x).toFixed(1)}px, ${(pos.y - origin.y + lift).toFixed(1)}px) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
  };

  const frame = (now: number) => {
    raf = 0;
    const dt = Math.min(0.05, (now - lastNow) / 1000);
    lastNow = now;
    squash = Math.max(0, squash - dt * 8);
    const a = arcs[ai];
    if (!a) {
      render();
      return;
    }
    const t = (now - t0) / 1000;
    const T = a.tUp + a.tDown;
    const tt = Math.min(t, T);
    const x = a.a.x + (a.b.x - a.a.x) * (tt / T);
    const y = tt < a.tUp ? a.Y + 0.5 * G * (a.tUp - tt) ** 2 : a.Y + 0.5 * a.gDown * (tt - a.tUp) ** 2;
    vy = tt < a.tUp ? -G * (a.tUp - tt) : a.gDown * (tt - a.tUp);
    pos = { x, y };
    if (opts?.live) Object.assign(opts.live, { x, y, vx: (a.b.x - a.a.x) / T, vy });
    if (t >= T) {
      const impact = a.gDown * a.tDown;
      squash = Math.min(1, impact / 1500);
      const k = Math.min(1.45, 0.5 + impact / 1600);
      // Poky's round (opts) lands softly: no wave along the line, which redraws hundreds of dots and made the end lag
      if (a.hit === "line" && !opts) window.dispatchEvent(new CustomEvent("line-hit", { detail: { x: pos.x, y: pos.y + R, k } }));
      if (a.hit === "say") {
        dipSay();
        if (opts) el.dispatchEvent(new CustomEvent("poky-cue", { detail: { face: "happy", ms: 900 } })); // Poky reaches "Say hi!" (faceController.ts)
      }
      ai += 1;
      t0 = now - (t - T) * 1000; // carry the leftover time into the next arc
      if (ai >= arcs.length) {
        vy = 0;
        render();
        squash = 0;
        vy = 0;
        render(); // rest perfectly round, never squashed
        const d = done;
        d(); // may start the next plan, which schedules its own frame
        return;
      }
    }
    render();
    raf = requestAnimationFrame(frame);
  };
  const run = (list: Arc[], then: () => void) => {
    arcs = list;
    ai = 0;
    t0 = lastNow = performance.now();
    done = then;
    if (raf) cancelAnimationFrame(raf);
    raf = requestAnimationFrame(frame);
  };

  // subtle exit into the dots: the ball quietly shrinks and blurs while it comes apart into
  // dot-sized specks. Each speck drifts a short way to the nearest background dot, warms to the accent
  // for a moment, then fades into that dot. No swell, no flash: everything eases out.
  const vanish = () => {
    gone = true;
    const cs = getComputedStyle(document.documentElement);
    const accent = cs.getPropertyValue("--signal").trim() || "#f97316";
    const ink = getComputedStyle(el).backgroundColor;
    const STEP = DOT_PITCH;
    const W = window.innerWidth;
    const H = window.innerHeight;
    const cx = pos.x;
    const cy = pos.y;
    const base = el.style.transform || "none";
    el.animate(
      [
        { transform: base, opacity: 1, filter: "blur(0px)" },
        { transform: `${base} scale(0.2)`, opacity: 0, filter: "blur(4px)" },
      ],
      { duration: 1000, easing: "cubic-bezier(0.4, 0, 0.2, 1)", fill: "forwards" },
    );
    // the nearest grid dots around the ball, closest first
    const spots: { x: number; y: number; d: number }[] = [];
    for (let gx = -3; gx <= 3; gx++)
      for (let gy = -3; gy <= 2; gy++) {
        const x = snapX(cx) + gx * STEP;
        const y = snapY(cy) + gy * STEP;
        if (y > H - 4 || x < 4 || x > W - 4) continue;
        spots.push({ x, y, d: Math.hypot(x - cx, y - cy) });
      }
    spots.sort((a, b) => a.d - b.d);
    spots.slice(0, 16).forEach((t, k) => {
      const sp = document.createElement("span");
      sp.className = "ball-speck";
      // start somewhere inside the ball
      const a = Math.random() * Math.PI * 2;
      const r0 = Math.random() * R * 0.7;
      const sx = cx + Math.cos(a) * r0;
      const sy = cy + Math.sin(a) * r0;
      sp.style.left = `${sx}px`;
      sp.style.top = `${sy}px`;
      document.body.appendChild(sp);
      const to = `translate(calc(-50% + ${(t.x - sx).toFixed(1)}px), calc(-50% + ${(t.y - sy).toFixed(1)}px))`;
      sp.animate(
        [
          { transform: "translate(-50%, -50%)", opacity: 0, backgroundColor: ink },
          { transform: "translate(-50%, -50%)", opacity: 0.9, backgroundColor: ink, offset: 0.15 },
          { transform: to, opacity: 0.85, backgroundColor: accent, offset: 0.6 },
          { transform: to, opacity: 0, backgroundColor: accent },
        ],
        { duration: 1900, delay: 150 + k * 35, easing: "cubic-bezier(0.25, 0.8, 0.25, 1)", fill: "forwards" },
      );
      window.setTimeout(() => sp.remove(), 2800);
    });
    window.setTimeout(() => window.dispatchEvent(new CustomEvent("dot-ripple", { detail: { x: cx, y: cy, k: 0.45 } })), 500);
    // from now on the ball lives on in the reading line, as Pac-Man
    window.setTimeout(() => {
      el.classList.remove("is-playing");
      document.documentElement.classList.add(PACMAN);
    }, 1000);
  };
  // on Home this ball is Poky: it stays, wakes up and offers to talk (no dissolve, no Pac-Man)
  const handOff = () => {
    gone = true;
    summonPoky(pos.x, pos.y);
    el.classList.remove("is-playing");
    el.style.transform = "";
  };
  // in: dropped from above the screen into the corner, dying bounces where it lands
  const dropIn = (then: () => void) => {
    origin = homeCentre();
    pos = { x: origin.x, y: -R * 2 };
    const list: Arc[] = [arc(pos, origin, 0, "floor")];
    for (let h = (origin.y + R * 2) * E * E; h > 6; h *= E * E) list.push(arc(origin, origin, h, "floor"));
    run(list, then);
  };
  // the one round: over to the left, back to the corner, gone
  const playRound = () => {
    if (!playing) return;
    origin = homeCentre();
    pos = { ...origin };
    const over = planOver();
    const lastDrop = over.length ? over[over.length - 1].b.y - over[over.length - 1].Y : 200;
    run(over, () => {
      if (!playing) return;
      run(planBack(lastDrop), () => {
        wait = window.setTimeout(() => (pokyWaiting() ? handOff() : vanish()), 600);
      });
    });
  };
  // scrolled away mid-play: hop home, then dissolve
  const goHome = () => {
    origin = homeCentre();
    const list = Math.hypot(pos.x - origin.x, pos.y - origin.y) < 1 ? [] : [arc(pos, { ...origin }, 60, "floor")];
    if (!list.length) return vanish();
    run(list, vanish);
  };

  const atBottom = () => {
    const vv = window.visualViewport;
    const bottom = vv ? vv.pageTop + vv.height : window.scrollY + window.innerHeight;
    return bottom >= document.documentElement.scrollHeight - 8;
  };
  const onScroll = () => {
    if (gone || document.documentElement.classList.contains("poky-hero")) return; // Home on the web: Poky is already out, from the hero
    const bottom = atBottom();
    if (bottom && !playing) {
      playing = true;
      playedThisLoad = true;
      document.documentElement.classList.add(PACMAN);
      wait = window.setTimeout(() => {
        el.classList.add("is-playing");
        dropIn(() => {
          wait = window.setTimeout(playRound, 800);
        });
      }, 1000); // a beat after reaching the end
    } else if (!bottom && playing) {
      playing = false;
      window.clearTimeout(wait);
      if (el.classList.contains("is-playing")) goHome();
      else playedThisLoad = false; // left before it dropped: it can still come later
    }
  };
  if (opts) {
    // the round from where the element already is, then home
    origin = homeCentre();
    pos = { ...opts.from };
    // the line on Home: the round ends sitting on it; no line: back to the corner as before
    const over = planPoky() ?? planOver(true);
    const last = over[over.length - 1];
    if (last?.hit === "line") run(over, opts.done);
    else run(over, () => run(planBack(last ? last.b.y - last.Y : 200), opts.done));
    return () => {
      if (raf) cancelAnimationFrame(raf);
    };
  }
  if (playedThisLoad) {
    // already played on this page load: straight to Pac-Man
    gone = true;
    document.documentElement.classList.add(PACMAN);
  } else {
    window.addEventListener("scroll", onScroll, { passive: true });
    window.visualViewport?.addEventListener("scroll", onScroll, { passive: true });
    window.visualViewport?.addEventListener("resize", onScroll, { passive: true });
    onScroll();
  }
  return () => {
    window.removeEventListener("scroll", onScroll);
    window.visualViewport?.removeEventListener("scroll", onScroll);
    window.visualViewport?.removeEventListener("resize", onScroll);
    window.clearTimeout(wait);
    if (raf) cancelAnimationFrame(raf);
    el.getAnimations().forEach((a) => a.cancel());
    el.style.transform = "";
    el.classList.remove("is-playing");
    // leave PACMAN on: Nav remounts (and React Strict Mode) would otherwise wipe Pac-Man off the line
  };
}
