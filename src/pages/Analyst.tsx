import { useEffect, useRef, useState } from "react";
import { Dots, Footer, Nav } from "../components/Chrome";
import { Poky } from "../components/poky/Poky";
import { CASE_STARTERS } from "../components/poky/answers";
import { Laptop } from "../components/Laptop";

const SNIPPET_PATH = "src/components/Step1Discovery.jsx";
const ANALYST_PREVIEW_SRC = `${import.meta.env.BASE_URL}analyst-app/index.html`;

const SNIPPET = `export default function Step1Discovery({ prompt, onPromptChange, onStart }) {
  return (
    <div className="mx-auto flex min-h-[62vh] max-w-xl flex-col items-center justify-center">
      <BrandMark size="hero" className="mb-5" />
      <h1 className="text-[28px] font-semibold tracking-tight">
        How can I help you today?
      </h1>
      <Composer
        mode="hero"
        value={prompt}
        onChange={onPromptChange}
        onSubmit={onStart}
        placeholder="Ask the analyst anything…"
      />
    </div>
  );
}`;

// the four agents, in order; each one waits for the person to approve it
const STEPS = [
  { name: "Plan", line: "Turns the question into an analysis plan." },
  { name: "Query", line: "Pulls the support data the plan needs." },
  { name: "Themes", line: "Groups the reasons and shows the charts first." },
  { name: "Report", line: "Writes an editable brief, saved to history." },
];

type Token = { kind: string; text: string };

function tokenize(line: string): Token[] {
  const re =
    /(\/\/.*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b(?:import|export|default|function|return|const|from|if|new)\b|<\/?[A-Za-z][\w.]*)/g;
  const tokens: Token[] = [];
  let last = 0;
  for (const match of line.matchAll(re)) {
    const index = match.index ?? 0;
    if (index > last) tokens.push({ kind: "plain", text: line.slice(last, index) });
    const text = match[0];
    const kind = text.startsWith("//")
      ? "comment"
      : text.startsWith('"') || text.startsWith("'") || text.startsWith("`")
        ? "string"
        : text.startsWith("<")
          ? "tag"
          : "keyword";
    tokens.push({ kind, text });
    last = index + text.length;
  }
  if (last < line.length) tokens.push({ kind: "plain", text: line.slice(last) });
  return tokens;
}

// On a narrow screen the prototype's sidebar would fill the frame, so start with it collapsed
// (the prototype is served from this site, so the page can reach into it).
function fitPrototype(e: React.SyntheticEvent<HTMLIFrameElement>) {
  const frame = e.currentTarget;
  if (frame.clientWidth >= 720) return;
  let tries = 0;
  const tryCollapse = () => {
    const collapse = frame.contentDocument?.querySelector<HTMLButtonElement>('button[aria-label="Collapse sidebar"]');
    if (collapse) collapse.click();
    else if (++tries < 30) window.setTimeout(tryCollapse, 100); // the app may still be drawing
  };
  tryCollapse();
}

// The prototype was designed for a laptop screen. On wide pages it is rendered at a real laptop
// size and scaled down to fit, so it keeps its proportions instead of being squeezed; on narrow
// screens it fills the frame at its own size (with the sidebar collapsed, see fitPrototype).
const SCREEN = { w: 1280, h: 800 };
function useScreenScale() {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number | null>(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setScale(el.clientWidth >= 720 ? el.clientWidth / SCREEN.w : null);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return { box, scale };
}

export function Analyst() {
  const [mode, setMode] = useState<"preview" | "code">("preview");
  const { box, scale } = useScreenScale();

  useEffect(() => {
    document.title = "CS Analytics Bot · Rana Ebrahim";
  }, []);

  return (
    <div className="page case analyst">
      <Dots />
      <Nav />
      <main>
        <header className="case-hero">
          <p className="case-kicker">noon · internal tool</p>
          <h1 className="case-title">CS Analytics Bot</h1>
          <p className="case-summary">AI analyst used for product discovery.</p>
          <ul className="tags">
            <li>AI agents</li>
            <li>Conversational UI</li>
            <li>Coded prototype</li>
          </ul>
          <dl className="glance">
            <div><dt>Role</dt><dd>Designer and builder</dd></div>
            <div><dt>Built with</dt><dd>Cursor, Claude</dd></div>
            <div><dt>Time</dt><dd>One week</dd></div>
            <div><dt>Used by</dt><dd>Leadership, CS team</dd></div>
          </dl>
        </header>
        <section className="case-block">
          <h2>The question</h2>
          <p className="statement">Why do customers contact support again after they have already filed a complaint?</p>
          <p className="support">
            To help noon raise customer satisfaction, I designed and coded an analytics assistant that answers
            questions like this about support data, in plain language.
          </p>
        </section>
        <section className="case-block">
          <h2>How it works</h2>
          <p className="support">
            You ask in a chat, like any assistant. Then four agents work in order, and none of them runs until you
            approve it. You can cancel at any step.
          </p>
          <ol className="analyst-steps">
            {STEPS.map((step, i) => (
              <li key={step.name}>
                <span className="analyst-steps__n">{i + 1}</span>
                <h3>{step.name}</h3>
                <p>{step.line}</p>
                <span className="analyst-steps__gate">Approve or cancel</span>
              </li>
            ))}
          </ol>
        </section>
        <section className="case-block">
          <h2>The decision</h2>
          <p className="statement">A familiar chat, with checkpoints, so people can trust the answer.</p>
          <p className="support">
            The trade-off: it is slower than a one-shot answer. In exchange, people see each step and can stop a wrong
            plan before it turns into a confident-looking report.
          </p>
        </section>
        <section className="case-block">
          <h2>What I learned</h2>
          <p className="support">
            How to bring AI into the design process itself. Claude helped me benchmark chat assistants, shape the
            features and set up the design system; Cursor turned that into working code in a week.
          </p>
        </section>
        <section className="case-block">
          <h2>Try it, or read the code</h2>
        <Laptop label="CS Analytics Bot, interactive">
        <section className="stage" aria-label="CS Analytics Bot prototype">
          <div className="stage-bar">
            <div className="seg" role="tablist" aria-label="View">
              <button
                type="button"
                role="tab"
                aria-selected={mode === "preview"}
                className={mode === "preview" ? "is-on" : undefined}
                onClick={() => setMode("preview")}
              >
                Preview
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "code"}
                className={mode === "code" ? "is-on" : undefined}
                onClick={() => setMode("code")}
              >
                Code
              </button>
            </div>
          </div>

          {mode === "preview" ? (
            <div
              ref={box}
              className={scale ? "stage-preview stage-preview--live is-scaled" : "stage-preview stage-preview--live"}
              style={scale ? ({ "--s": scale } as React.CSSProperties) : undefined}
              role="tabpanel"
            >
              <iframe
                title="CS AI Analyst prototype"
                src={ANALYST_PREVIEW_SRC}
                loading="lazy"
                onLoad={fitPrototype}
              />
            </div>
          ) : (
            <div className="stage-code" role="tabpanel">
              <div className="code-file">
                <span>JS</span>
                {SNIPPET_PATH}
              </div>
              <pre>
                {SNIPPET.split("\n").map((line, index) => (
                  <div key={index}>
                    <span className="ln">{index + 1}</span>
                    <code>
                      {tokenize(line).map((token, tokenIndex) => (
                        <span key={tokenIndex} className={token.kind}>
                          {token.text}
                        </span>
                      ))}
                    </code>
                  </div>
                ))}
              </pre>
            </div>
          )}
        </section>
        </Laptop>
          <p className="analyst-note">Sample data, made up for this demo. No real noon numbers.</p>
        </section>
      </main>
      <Footer next={{ name: "Ticket Creation", to: "/work/echo" }} />
      <Poky entrance="end" starters={CASE_STARTERS.analyst} />
    </div>
  );
}
