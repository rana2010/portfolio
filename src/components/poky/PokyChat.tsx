import { useEffect, useRef, useState, type FormEvent } from "react";
import { PokyMark } from "./PokyMark";
import { askPoky, LINKEDIN, POKY_FALLBACK, POKY_HELLO, type PokyMessage } from "./reply";

const time = (at: number) => new Date(at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

// The small chat box that opens above Poky.
export function PokyChat({ onClose }: { onClose: () => void }) {
  const [messages, setMessages] = useState<PokyMessage[]>(() => [{ from: "poky", text: POKY_HELLO, at: Date.now() }]);
  const [draft, setDraft] = useState("");
  const [thinking, setThinking] = useState(false);
  const list = useRef<HTMLOListElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => input.current?.focus(), []);
  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight, behavior: "smooth" });
  }, [messages, thinking]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const send = async (e: FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || thinking) return;
    const next: PokyMessage[] = [...messages, { from: "you", text, at: Date.now() }];
    setMessages(next);
    setDraft("");
    setThinking(true);
    const reply = await askPoky(next);
    setThinking(false);
    setMessages((m) => [...m, { from: "poky", text: reply, at: Date.now() }]);
  };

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
              {m.from === "poky" && m.text === POKY_FALLBACK ? (
                <>
                  {" "}
                  <a href={LINKEDIN} target="_blank" rel="noreferrer">
                    Open LinkedIn
                  </a>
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
      <form className="poky-chat__form" onSubmit={send}>
        <input
          ref={input}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Ask Poky something"
          aria-label="Your message"
          maxLength={400}
        />
        <button type="submit" disabled={!draft.trim() || thinking}>
          Send
        </button>
      </form>
    </section>
  );
}
