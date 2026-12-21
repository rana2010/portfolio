import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { PokyMark } from "./PokyMark";
import { PokyFace } from "./PokyFace";
import { askPoky, POKY_HELLO, type PokyMessage } from "./reply";
import { LINKEDIN } from "./answers";

const time = (at: number) => new Date(at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
const NEAR_BOTTOM = 80; // px: closer than this counts as "reading the latest"

// Poky's words, with every "LinkedIn" in them as the link to Rana's profile
const withLinks = (text: string) =>
  text.split(/(LinkedIn)/).map((part, i) =>
    part === "LinkedIn" ? (
      <a key={i} href={LINKEDIN} target="_blank" rel="noreferrer">
        LinkedIn
      </a>
    ) : (
      part
    ),
  );

// The small chat box that opens above Poky. States: opening line with suggested questions, a
// question in flight (typing dots in the thread only), an answer with an optional link into the site
// and follow-up questions, "I don't know", off-topic, and an error line if an AI relay fails.
// Suggestions live in the conversation, so they scroll away with it; if the reader has scrolled
// up, new messages don't yank them down: a "Latest" button appears instead.
export function PokyChat({ onClose, starters }: { onClose: () => void; starters?: string[] }) {
  const [messages, setMessages] = useState<PokyMessage[]>(() => [{ ...POKY_HELLO, next: starters ?? POKY_HELLO.next, at: Date.now() }]);
  const [draft, setDraft] = useState("");
  const [thinking, setThinking] = useState(false);
  const [away, setAway] = useState(false); // scrolled up from the latest message
  // the header's Poky always has a face while the chat is open, one at a time:
  //   happy     as the chat opens (1.4s)
  //   thinking  while it works on a reply, and while the visitor is typing a question
  //   chatting  as the reply appears (1.8s)
  //   nearby    otherwise: eyes open, blinking every 3-5s
  const [face, setFace] = useState<"happy" | "chatting" | null>("happy");
  const [blink, setBlink] = useState(false);
  useEffect(() => {
    if (!face) return;
    const t = window.setTimeout(() => setFace(null), face === "happy" ? 1400 : 1800);
    return () => window.clearTimeout(t);
  }, [face, messages.length]);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let t = 0;
    const next = () => (t = window.setTimeout(() => (setBlink(true), (t = window.setTimeout(() => (setBlink(false), next()), 120))), 3000 + Math.random() * 2000));
    next();
    return () => window.clearTimeout(t);
  }, []);
  const shownFace = thinking ? "thinking" : face ?? (draft.trim() ? "thinking" : blink ? "blink" : "nearby");
  const list = useRef<HTMLOListElement>(null);
  const input = useRef<HTMLInputElement>(null);

  // focus the field on computers; on phones that would open the keyboard over the opening line
  useEffect(() => {
    if (window.matchMedia("(pointer: fine)").matches) input.current?.focus({ preventScroll: true });
  }, []);

  const toLatest = (smooth = true) => {
    const el = list.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: smooth ? "smooth" : "auto" });
  };
  // follow new messages only if the reader is already at the bottom
  useEffect(() => {
    if (!away) toLatest();
  }, [messages, thinking]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const onScroll = () => {
    const el = list.current;
    if (!el) return;
    setAway(el.scrollHeight - el.scrollTop - el.clientHeight > NEAR_BOTTOM);
  };

  const ask = async (raw: string) => {
    const text = raw.trim();
    if (!text || thinking) return;
    const next: PokyMessage[] = [...messages, { from: "you", text, at: Date.now() }];
    setAway(false); // asking means you want to see the answer
    setMessages(next);
    setDraft("");
    setThinking(true);
    const reply = await askPoky(next);
    setThinking(false);
    setFace("chatting");
    setMessages((m) => [...m, { ...reply, at: Date.now() }]);
  };
  const send = (e: FormEvent) => (e.preventDefault(), void ask(draft));

  const last = messages[messages.length - 1];
  const chips = !thinking && last.from === "poky" ? last.next ?? [] : [];

  return (
    <section className="poky-chat" role="dialog" aria-label="Chat with Poky">
      <header className="poky-chat__head">
        <span className="poky-chat__who">
          <span className="poky-chat__mark" data-face={shownFace}>
            <PokyMark small />
            <PokyFace />
          </span>
          <strong>Poky</strong>
        </span>
        <button type="button" aria-label="Close chat" onClick={onClose}>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M4 4l8 8M12 4l-8 8" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
      </header>
      <ol className="poky-chat__list" ref={list} onScroll={onScroll} aria-live="polite">
        {messages.map((m, i) => (
          <li key={i} className={m.from === "you" ? "is-you" : undefined}>
            <p>
              {m.from === "poky" ? withLinks(m.text) : m.text}
              {m.link ? (
                <>
                  {" "}
                  {m.link.external ? (
                    <a href={m.link.to} target={m.link.to.startsWith("mailto:") ? undefined : "_blank"} rel="noreferrer">
                      {m.link.label}
                    </a>
                  ) : (
                    <Link to={m.link.to} onClick={onClose}>
                      {m.link.label}
                    </Link>
                  )}
                </>
              ) : null}
            </p>
            {i === messages.length - 1 && chips.length ? null : <time dateTime={new Date(m.at).toISOString()}>{time(m.at)}</time>}
          </li>
        ))}
        {thinking ? (
          <li className="poky-chat__typing" aria-label="Poky is typing">
            <p>
              <i />
              <i />
              <i />
            </p>
          </li>
        ) : null}
        {chips.length ? (
          <li className="poky-chat__chips">
            {/* the suggestions stack together under the reply; the reply's time moves under them */}
            <div className="poky-chat__chipbox" role="group" aria-label="Suggested questions">
              {chips.map((q) => (
                <button key={q} type="button" onClick={() => void ask(q)}>
                  {q}
                </button>
              ))}
            </div>
            <time dateTime={new Date(last.at).toISOString()}>{time(last.at)}</time>
          </li>
        ) : null}
      </ol>
      {away ? (
        <button type="button" className="poky-chat__latest" onClick={() => (setAway(false), toLatest())}>
          Latest
          <svg viewBox="0 0 10 10" aria-hidden="true">
            <path d="M5 2v6M2.5 5.5 5 8l2.5-2.5" />
          </svg>
        </button>
      ) : null}
      <form className="poky-chat__form" onSubmit={send}>
        <input
          ref={input}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Ask about Rana's work"
          aria-label="Your question"
          maxLength={400}
          enterKeyHint="send"
          autoComplete="off"
        />
        <button type="submit" disabled={!draft.trim() || thinking} aria-label="Send">
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M8 13V3.5M3.8 7.6 8 3.4l4.2 4.2" />
          </svg>
        </button>
      </form>
    </section>
  );
}
