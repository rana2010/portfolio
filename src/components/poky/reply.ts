import { ERROR, findTopic, LINKEDIN, STARTERS, UNKNOWN, type PokyLink } from "./answers";

// Poky's answers. Today they come from answers.ts, written only from Rana's facts file. If
// VITE_POKY_URL is set (an AI relay that holds the key and the same facts), Poky asks it first and
// falls back to answers.ts when it fails, so a broken relay never leaves a visitor without a reply.

export type PokyMessage = { from: "poky" | "you"; text: string; at: number; link?: PokyLink; next?: string[] };

export const POKY_HELLO: Omit<PokyMessage, "at"> = {
  from: "poky",
  text: "Hi, I'm Poky. I know Rana's work — who she is, how she works, how she thinks. What do you want to know?",
  next: STARTERS,
};

const RELAY = import.meta.env.VITE_POKY_URL as string | undefined;
const pause = (ms: number) => new Promise((done) => setTimeout(done, ms)); // a short beat, like someone typing

function fromFacts(question: string): Omit<PokyMessage, "at"> {
  const topic = findTopic(question);
  if (!topic) return { from: "poky", text: UNKNOWN, link: { label: "Message Rana on LinkedIn", to: LINKEDIN, external: true }, next: STARTERS.slice(0, 2) };
  return { from: "poky", text: topic.answer, link: topic.link, next: topic.next };
}

export async function askPoky(history: PokyMessage[]): Promise<Omit<PokyMessage, "at">> {
  const question = history[history.length - 1]?.text ?? "";
  if (!RELAY) {
    await pause(180 + Math.random() * 140);
    return fromFacts(question);
  }
  try {
    const res = await fetch(RELAY, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: history.map((m) => ({ role: m.from === "you" ? "user" : "assistant", content: m.text })) }),
    });
    if (!res.ok) throw new Error(String(res.status));
    const data = (await res.json()) as { reply?: string };
    if (!data.reply?.trim()) throw new Error("empty");
    return { from: "poky", text: data.reply.trim() };
  } catch {
    const local = fromFacts(question);
    return local.text === UNKNOWN ? { from: "poky", text: ERROR } : local;
  }
}
