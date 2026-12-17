import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { PokyMark } from "./PokyMark";
import { askPoky, POKY_HELLO, type PokyMessage } from "./reply";

const time = (at: number) => new Date(at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

// The small chat box that opens above Poky: answers with a link into the site where it helps,
// and suggested questions under the latest answer.
export function PokyChat({ onClose }: { onClose: () => void }) {
  const [messages, setMessages] = useState<PokyMessage[]>(() => [{ ...POKY_HELLO, at: Date.now() }]);
  const [draft, setDraft] = useState("");
  const [thinking, setThinking] = useState(false);
  const list = useRef<HTMLOListElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => input.current?.focus({ preventScroll: true }), []);
  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight, behavior: "smooth" });
  }, [messages, thinking]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const ask = async (raw: string) => {
    const text = raw.trim();
    if (!text || thinking) return;
    const next: PokyMessage[] = [...messages, { from: "you", text, at: Date.now() }];
    setMessages(next);
    setDraft("");
    setThinking(true);
    const reply = await askPoky(next);
    setThinking(false);
    setMessages((m) => [...m, { ...reply, at: Date.now() }]);
  };
  const send = (e: FormEvent) => (e.preventDefault(), void ask(draft));

  const last = messages[messages.length - 1];
  return (
    <section className="poky-chat" role="dialog" aria-label="Chat with Poky">
      <header className="poky-chat__head">
        <span className="poky-chat__who">
          <PokyMark small busy={thinking} />
          <strong>Poky</strong>
          <span className="poky-chat__status" aria-live="polite">{thinking ? "thinking…" : ""}</span>
        </span>
        <button type="button" aria-label="Close chat" onClick={onClose}>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M4 4l8 8M12 4l-8 8" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
      </header>
      <ol className="poky-chat__list" ref={list} aria-live="polite">
        {messages.map((m, i) => (
          <li key={i} className={m.from === "you" ? "is-you" : undefined}>
            <p>
              {m.text}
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
            <time dateTime={new Date(m.at).toISOString()}>{time(m.at)}</time>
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
      </ol>
      {!thinking && last.from === "poky" && last.next?.length ? (
        <div className="poky-chat__chips" aria-label="Suggested questions">
          {last.next.map((q) => (
            <button key={q} type="button" onClick={() => void ask(q)}>
              {q}
            </button>
          ))}
        </div>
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
        />
        <button type="submit" disabled={!draft.trim() || thinking}>
          Send
        </button>
      </form>
    </section>
  );
}
