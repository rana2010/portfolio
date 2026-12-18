import { useEffect, useRef, useState } from "react";
import { Dots, Footer, Nav } from "../components/Chrome";
import { CaseThread } from "../components/CaseThread";
import { CaseSection as Section } from "../components/CaseSection";
import { Poky } from "../components/poky/Poky";
import { PAGE_STARTERS } from "../components/poky/answers";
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
  { name: "Themes", line: "Groups the reasons and shows them as charts." },
  { name: "Report", line: "Writes the report and saves it to history. The chat stays open for follow-up questions." },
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

// the snippet, highlighted once (not on every render)
const SNIPPET_LINES = SNIPPET.split("\n").map(tokenize);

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

// The prototype was designed for a laptop screen. In the story column (and wider) it is rendered at a real laptop
// size and scaled down to fit, so it keeps its proportions instead of being squeezed; on narrow
// screens it fills the frame at its own size (with the sidebar collapsed, see fitPrototype).
const SCREEN = { w: 1280, h: 800 };
function useScreenScale() {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number | null>(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setScale(el.clientWidth >= 480 ? el.clientWidth / SCREEN.w : null); // the story column is ~700px
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return { box, scale };
}

export function Analyst() {
  const [mode, setMode] = useState<"preview" | "code">("preview");
  const [ready, setReady] = useState(false); // the prototype has loaded
  const { box, scale } = useScreenScale();

  useEffect(() => {
    document.title = "CS Analytics Bot · Rana Ebrahim";
  }, []);

  return (
    <div className="page case ds-case analyst">
      <Dots />
      <CaseThread />
      <Nav />
      <main>
        <div className="ds-split">
          <aside className="ds-intro">
            <div className="ds-intro__head">
              <p className="ds-intro__eyebrow">
                <span>CS Analytics Bot</span>
                <span> · noon</span>
              </p>
              <h1 className="ds-intro__title">Why do customers come back after they complain?</h1>
              <p className="ds-intro__lede">
                noon’s internal customer support team needed a way to investigate questions like this in their own support
                data. I designed and coded a chat that does it.
              </p>
            </div>
            <dl className="ds-intro__meta">
              <div className="ds-intro__result">
                <dt>Used by</dt>
                <dd>Leadership and CS team</dd>
              </div>
              <div>
                <dt>Role</dt>
                <dd>Designer and builder</dd>
              </div>
              <div>
                <dt>Timeline</dt>
                <dd>One week</dd>
              </div>
              <div className="m-hide">
                <dt>Platform</dt>
                <dd>Web</dd>
              </div>
              <div>
                <dt>Status</dt>
                <dd>Shipped</dd>
              </div>
              <div>
                <dt>Built with</dt>
                <dd>Cursor</dd>
              </div>
            </dl>
          </aside>

          <div className="ds-story">
            <div className="ds-hero-compare">
              <div className="pv-compare">
              <div className="pv-tabs m-hide" role="tablist" aria-label="View">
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
              <Laptop label="CS Analytics Bot, interactive">
                <section className="stage" aria-label="CS Analytics Bot prototype">

                  {/* both panels stay mounted, so switching to Code and back never reloads the prototype */}
                  <div
                    ref={box}
                    className={["stage-preview stage-preview--live", scale && "is-scaled", ready && "is-ready"].filter(Boolean).join(" ")}
                    style={scale ? ({ "--s": scale } as React.CSSProperties) : undefined}
                    role="tabpanel"
                    hidden={mode !== "preview"}
                  >
                    {!ready && (
                      <div className="stage-loader" role="status">
                        <span />
                        <span />
                        <span />
                        <span className="sr-only">Loading the prototype</span>
                      </div>
                    )}
                    <iframe
                      title="CS Analytics Bot prototype"
                      src={ANALYST_PREVIEW_SRC}
                      onLoad={(e) => {
                        fitPrototype(e);
                        setReady(true);
                      }}
                    />
                  </div>
                  <div className="stage-code" role="tabpanel" hidden={mode !== "code"}>
                    <div className="code-file">
                      <span>JS</span>
                      {SNIPPET_PATH}
                    </div>
                    <pre>
                      {SNIPPET_LINES.map((tokens, index) => (
                        <div key={index}>
                          <span className="ln">{index + 1}</span>
                          <code>
                            {tokens.map((token, tokenIndex) => (
                              <span key={tokenIndex} className={token.kind}>
                                {token.text}
                              </span>
                            ))}
                          </code>
                        </div>
                      ))}
                    </pre>
                  </div>
                </section>
              </Laptop>
              </div>
              <p className="ds-note">
                <span className="ds-note__lead">Try it: sample data, made up for this demo</span>
                <span className="ds-note__credit">No real noon numbers</span>
              </p>
            </div>

            <Section label="What it’s for">
              <p>
                Leadership and the CS team ask about a problem in plain language, like the one in the title, and get an
                answer from the support data, with charts.
              </p>
            </Section>

            <Section label="How it works">
              <p>
                You ask in a chat. Four steps run in order, and each one waits for you to approve it or cancel it, so a bad
                plan never turns into a report.
              </p>
              <ol className="analyst-steps">
                {STEPS.map((step, i) => (
                  <li key={step.name}>
                    <span className="analyst-steps__n">{i + 1}</span>
                    <h3>{step.name}</h3>
                    <p>{step.line}</p>
                  </li>
                ))}
              </ol>
            </Section>

            <Section label="How I built it">
              <p>
                I benchmarked AI chat tools like Notion and Claude, so it would feel familiar from the first question, then
                designed and built it in code with Cursor. One week, from idea to the version above.
              </p>
            </Section>
          </div>
        </div>
      </main>
      <Footer next={{ name: "Ticket Creation", to: "/work/echo" }} />
      <Poky entrance="thread" starters={PAGE_STARTERS.analyst} notes={["I’ll ride the line while you read", "built in code with Cursor, in a week", "psst, you can try the demo on this page"]} />
    </div>
  );
}
