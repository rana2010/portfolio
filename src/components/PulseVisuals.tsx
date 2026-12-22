import { useEffect, useRef, useState, type ReactNode } from "react";
import { asset } from "../asset";
import { usePhone } from "./usePhone";
import { zoomProps, type Zoom } from "./zoom";

const reduce = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Before / after (or v1 / v2) toggle ---------- */
type CompareItem = { label: string; src: string; alt: string; zoom?: Zoom };

export function Compare({
  items,
  caption,
  tall = false,
}: {
  items: CompareItem[];
  caption?: string;
  tall?: boolean;
}) {
  const [active, setActive] = useState(items.length - 1);
  return (
    <figure className={tall ? "pv-compare pv-compare--tall" : "pv-compare"}>
      <div className="pv-tabs" role="tablist" aria-label="Compare versions">
        {items.map((item, i) => (
          <button
            key={item.label}
            type="button"
            role="tab"
            aria-selected={active === i}
            className={active === i ? "is-on" : undefined}
            onClick={() => setActive(i)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className={items.some((i) => i.zoom) ? "pv-compare__stage m-zoom" : "pv-compare__stage"}>
        {items.map((item, i) => (
          <img
            key={item.src}
            src={asset(item.src)}
            alt={item.alt}
            loading="lazy"
            className={active === i ? "is-on" : undefined}
            aria-hidden={active !== i}
            {...zoomProps(item.zoom)}
          />
        ))}
      </div>
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}

/* ---------- Floating components on a dark stage ---------- */
export function Stage({ children, caption, className }: { children: ReactNode; caption?: string; className?: string }) {
  return (
    <figure className={className ? `pv-stage ${className}` : "pv-stage"}>
      <div className="pv-stage__inner">{children}</div>
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}

export function Piece({ src, alt, w, className }: { src: string; alt: string; w: number; className?: string }) {
  return (
    <img
      className={className ? `pv-piece ${className}` : "pv-piece"}
      src={asset(src)}
      alt={alt}
      loading="lazy"
      style={{ width: `${w}px` }}
    />
  );
}

/* ---------- Animated loading skeleton of the team lead dashboard ---------- */
export function DashboardSkeleton() {
  return (
    <div className="pv-skel" aria-label="Dashboard loading" role="img">
      <div className="pv-skel__rail">
        <i />
        <i />
        <i />
        <i />
      </div>
      <div className="pv-skel__main">
        <div className="pv-skel__head">
          <div>
            <b style={{ width: "22%" }} />
            <b style={{ width: "38%", height: 8 }} />
          </div>
          <div className="pv-skel__btns">
            <b />
            <b />
            <b />
          </div>
        </div>
        <div className="pv-skel__cards">
          {[0, 1, 2, 3].map((i) => (
            <div key={i}>
              <b style={{ width: "45%" }} />
              <b style={{ width: "22%", height: 22 }} />
            </div>
          ))}
        </div>
        <div className="pv-skel__tables">
          {[0, 1].map((t) => (
            <div key={t}>
              <b style={{ width: "30%" }} />
              {[0, 1, 2, 3, 4, 5].map((r) => (
                <b key={r} className="pv-skel__row" />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------- Dashboard iterations: Before and v1 are screenshots; v2 is the playable prototype ---------- */
type Version = "before" | "v1" | "v2";
type View = "agent" | "loading" | "tl";
const DASH_VERSIONS: { id: Version; label: string }[] = [
  { id: "before", label: "Before" },
  { id: "v1", label: "v1 shipped" },
  { id: "v2", label: "v2 proposed" },
];

const ICONS: Record<string, ReactNode> = {
  inbox: (
    <>
      <path d="M22 12h-6l-2 3h-4l-2-3H2" />
      <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
    </>
  ),
  chart: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="m7 15 3-3 3 2 4-5" />
    </>
  ),
  team: (
    <>
      <rect x="9" y="2" width="6" height="5" rx="1" />
      <rect x="2" y="17" width="6" height="5" rx="1" />
      <rect x="16" y="17" width="6" height="5" rx="1" />
      <path d="M12 7v5M5 17v-3h14v3" />
    </>
  ),
  qa: (
    <>
      <path d="M12 2.5 14.6 4l3 .2.9 2.9 2 2.3-1 2.8 1 2.8-2 2.3-.9 2.9-3 .2L12 21.5 9.4 20l-3-.2-.9-2.9-2-2.3 1-2.8-1-2.8 2-2.3.9-2.9 3-.2z" />
      <path d="m8.5 12 2.5 2.5 4.5-4.5" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </>
  ),
};

function Icon({ name }: { name: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {ICONS[name]}
    </svg>
  );
}

export function PulsePrototype() {
  const [ver, setVer] = useState<Version>("v1"); // opens on what shipped; v2 was proposed, never built
  const [view, setView] = useState<View>("agent");
  const [drawer, setDrawer] = useState(false);
  const timer = useRef<number | null>(null);
  const live = ver === "v2";

  useEffect(() => () => {
    if (timer.current) window.clearTimeout(timer.current);
  }, []);

  function show(next: Version) {
    if (timer.current) window.clearTimeout(timer.current);
    setVer(next);
    setView("agent");
    setDrawer(false);
  }

  function go(next: "agent" | "tl") {
    setDrawer(false);
    if (timer.current) window.clearTimeout(timer.current);
    if (next === "tl" && view === "agent") {
      setView("loading");
      timer.current = window.setTimeout(() => setView("tl"), reduce() ? 300 : 1400);
    } else {
      setView(next);
    }
  }

  // phones: no hover hints or tiny hotspots; the tabs switch versions and v2 shows its dashboard
  const phone = usePhone();
  const shown: View = phone && live ? "tl" : view;
  const onDash = view !== "agent";

  return (
    <figure className="pv-proto pv-compare">
      <div className="pv-tabs" role="tablist" aria-label="Dashboard versions">
        {DASH_VERSIONS.map((v) => (
          <button
            key={v.id}
            type="button"
            role="tab"
            aria-selected={ver === v.id}
            className={ver === v.id ? "is-on" : undefined}
            onClick={() => show(v.id)}
          >
            {v.label}
          </button>
        ))}
      </div>
      <div className="pv-device">
        <div className="pv-device__lid">
          <span className="pv-device__cam" aria-hidden="true" />
          <div className="pv-proto__screen m-zoom">
            <img
              className={ver === "before" ? "is-on pv-proto__still" : "pv-proto__still"}
              src={asset("/pulse/c/dash-before.webp")}
              alt="The MVP dashboard, refreshed by hand"
              {...zoomProps({ fx: 0.87, fy: 0, r: 1645 / 2880 })}
            />
            <img className={ver === "v1" ? "is-on" : undefined} src={asset("/pulse/c/dash-v1.webp")} alt="Dashboard v1: breach banner, live counts, chats and agents" {...zoomProps({ fx: 0.07, fy: 0.11, r: 2048 / 2880 })} />
            <img className={live && shown === "agent" ? "is-on" : undefined} src={asset("/pulse/c/home.webp")} alt="Agent inbox" />
            <img className={live && shown === "tl" ? "is-on" : undefined} src={asset("/pulse/c/dash-v2.webp")} alt="Team lead realtime dashboard, proposed v2" {...zoomProps({ fx: 0.86, fy: 0.17, r: 2048 / 2880 })} />
            <div className={live && shown === "loading" ? "pv-proto__loading is-on" : "pv-proto__loading"} aria-hidden={!live || shown !== "loading"}>
              <DashboardSkeleton />
            </div>

            {live && !phone ? (
              <nav className="pv-rail" aria-label="Pulse navigation">
                <img className="pv-rail__logo" src={asset("/pulse/c/rail-logo.webp")} alt="" />
                <button type="button" className={!onDash ? "pv-rail__btn is-on" : "pv-rail__btn"} onClick={() => go("agent")} aria-label="Inbox" aria-current={!onDash}>
                  <Icon name="inbox" />
                </button>
                <button type="button" className={onDash ? "pv-rail__btn is-on" : "pv-rail__btn"} onClick={() => go("tl")} aria-label="Open the dashboard from the sidebar" aria-current={onDash}>
                  <Icon name="chart" />
                  {view === "agent" ? <span className="pv-pulse" aria-hidden="true" /> : null}
                  {view === "agent" ? <span className="pv-tip">Open the dashboard</span> : null}
                </button>
                <span className="pv-rail__btn is-idle" aria-hidden="true">
                  <Icon name="team" />
                </span>
                <span className="pv-rail__btn is-idle" aria-hidden="true">
                  <Icon name="qa" />
                </span>
                <span className="pv-rail__gap" />
                <span className="pv-rail__btn is-idle" aria-hidden="true">
                  <Icon name="search" />
                </span>
                <span className="pv-rail__btn is-idle" aria-hidden="true">
                  <Icon name="settings" />
                </span>
                <img className="pv-rail__avatar" src={asset("/pulse/c/rail-avatar.webp")} alt="" />
              </nav>
            ) : null}

            {live && !phone && view === "tl" ? (
              <button type="button" className="pv-hot pv-hot--agents" onClick={() => setDrawer(true)} aria-label="Click an agent in the Agents table">
                {!drawer ? <span className="pv-pulse pv-pulse--box" aria-hidden="true" /> : null}
                {!drawer ? <span className="pv-tip">Click an agent</span> : null}
              </button>
            ) : null}

            {live && !phone ? (
              <div className={drawer ? "pv-proto__drawer is-on" : "pv-proto__drawer"} aria-hidden={!drawer}>
                <img src={asset("/pulse/c/slider.webp")} alt="Agent actions: capacity, active chats, alerts and Message Agent" />
                <button type="button" className="pv-hot pv-hot--close" onClick={() => setDrawer(false)} aria-label="Close" tabIndex={drawer ? 0 : -1} />
              </div>
            ) : null}
          </div>
        </div>
        <div className="pv-device__base" aria-hidden="true" />
      </div>
    </figure>
  );
}

/* ---------- VIP chat: drifts down, hits SLA risk, rises to the top (auto loop) ---------- */
const ROWS = [
  { id: "r1", src: "/pulse/c/row1.webp", alt: "Chat with an SLA breach" },
  { id: "r3", src: "/pulse/c/row3.webp", alt: "Chat at SLA risk" },
  { id: "r4", src: "/pulse/c/row4.webp", alt: "Chat that needs closure" },
  { id: "vip", src: "/pulse/c/row5-nobadge.webp", alt: "VIP customer chat, marked with a gold crown" },
  { id: "r6", src: "/pulse/c/row6.webp", alt: "Chat at SLA risk" },
  { id: "r7", src: "/pulse/c/row7.webp", alt: "Chat that needs closure" },
];

type Phase = "calm" | "risk" | "up";

export function VipQueue() {
  const [phase, setPhase] = useState<Phase>(reduce() ? "up" : "calm");
  const [fading, setFading] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const tops = useRef<Map<string, number>>(new Map());
  const flip = useRef(false);
  const timers = useRef<number[]>([]);

  const order = phase === "up" ? [ROWS[3], ...ROWS.filter((r) => r.id !== "vip")] : ROWS;

  function measure() {
    box.current?.querySelectorAll<HTMLElement>("[data-row]").forEach((n) => tops.current.set(n.dataset.row!, n.offsetTop));
  }

  useEffect(() => {
    const el = box.current;
    if (!el || !flip.current) return;
    flip.current = false;
    el.querySelectorAll<HTMLElement>("[data-row]").forEach((n) => {
      const before = tops.current.get(n.dataset.row!);
      if (before === undefined) return;
      const dy = before - n.offsetTop;
      if (!dy) return;
      n.animate([{ transform: `translateY(${dy}px)` }, { transform: "translateY(0)" }], {
        duration: n.dataset.row === "vip" ? 1000 : 800,
        easing: "cubic-bezier(0.16, 1, 0.3, 1)",
      });
    });
  }, [phase]);

  useEffect(() => {
    const el = box.current;
    if (!el || reduce()) return;
    const at = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));
    const clear = () => {
      timers.current.forEach((t) => window.clearTimeout(t));
      timers.current = [];
    };
    const cycle = () => {
      at(1200, () => setPhase("risk"));
      at(2600, () => {
        measure();
        flip.current = true;
        setPhase("up");
      });
      at(5600, () => setFading(true));
      at(6000, () => {
        setPhase("calm");
        setFading(false);
      });
      at(6400, cycle);
    };
    const io = new IntersectionObserver(
      (entries) => {
        clear();
        if (entries[0].isIntersecting) {
          setPhase("calm");
          setFading(false);
          cycle();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clear();
    };
  }, []);

  return (
    <div className="pv-queue">
      <div className={fading ? "pv-queue__list is-fading" : "pv-queue__list"} ref={box} aria-label="A VIP chat close to breaching its SLA moves to the top of the chat list">
        {order.map((r) =>
          r.id === "vip" ? (
            <div key="vip" data-row="vip" className={phase === "up" ? "pv-queue__row is-vip is-up" : "pv-queue__row is-vip"}>
              <img src={asset(r.src)} alt={r.alt} loading="lazy" />
              <img className={phase === "calm" ? "pv-queue__badge" : "pv-queue__badge is-on"} src={asset("/pulse/c/row5.webp")} alt="" aria-hidden="true" loading="lazy" />
            </div>
          ) : (
            <div key={r.id} data-row={r.id} className="pv-queue__row">
              <img src={asset(r.src)} alt={r.alt} loading="lazy" />
            </div>
          ),
        )}
      </div>
      <ol className="pv-queue__steps" aria-hidden="true">
        <li className={phase === "calm" ? "is-on" : undefined}>VIP chat waiting</li>
        <li className={phase === "risk" ? "is-on" : undefined}>Hits SLA risk</li>
        <li className={phase === "up" ? "is-on" : undefined}>Moves to the top</li>
      </ol>
    </div>
  );
}

/* ---------- The detours: one chat, before Pulse and with it ---------- */
// The page's title drawn literally. The "before" line sags out of the row at Find and Write, where agents left
// the chat, with the tools they went to written inside each dip; the "with Pulse" line runs straight.
// The drawing is measured in real pixels (so curves and dots never stretch). On phones, and for screen
// readers, the same content is a plain list.
const STAGES = [
  { stage: "Open", before: "No context", after: "A summary opens the chat" },
  { stage: "Find", before: "Leaves the chat for Zoho, the order tool and notes", after: "History is in the side panel", detour: true },
  { stage: "Write", before: "Leaves again for a notebook and a paraphrase tool", after: "An AI draft, then a quick edit", detour: true },
];

export function DetourMap() {
  return (
    <div className="detour">
      <div className="detour__head" aria-hidden="true">
        <span />
        <span>Before</span>
        <span>Now</span>
      </div>
      <ol>
        {STAGES.map((s) => (
          <li key={s.stage}>
            <b>{s.stage}</b>
            <span>
              <span className="detour__tag">Before</span>
              {s.before}
            </span>
            <span>
              <span className="detour__tag">Now</span>
              {s.after}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
