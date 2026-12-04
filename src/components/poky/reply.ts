// Poky's answers. When VITE_POKY_URL points at the relay (a Cloudflare Worker that holds the AI key),
// Poky answers with the AI. Until then, and whenever the relay fails, it gives Rana's own fallback line.

export type PokyMessage = { from: "poky" | "you"; text: string; at: number };

export const POKY_HELLO = "heyy, I'm Poky. Ask me anything about Rana's work or how she thinks as a designer.";
const POKY_WHO = "Poky is Rana's AI. Ask me about her projects, her process or how she thinks as a designer.";
export const POKY_FALLBACK = "hmm, Poky doesn't have an answer for this. You can contact Rana through LinkedIn.";
export const LINKEDIN = "https://www.linkedin.com/in/rana-ebrahimm/";

const RELAY = import.meta.env.VITE_POKY_URL as string | undefined;

export async function askPoky(history: PokyMessage[]): Promise<string> {
  const last = history[history.length - 1]?.text.toLowerCase() ?? "";
  if (/who('?s| is| are)? (poky|you)|what('?s| is| are) (poky|you)|are you (an? )?(ai|bot|real|rana)/.test(last)) return POKY_WHO;
  if (!RELAY) return POKY_FALLBACK;
  try {
    const res = await fetch(RELAY, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: history.map((m) => ({ role: m.from === "you" ? "user" : "assistant", content: m.text })),
      }),
    });
    if (!res.ok) return POKY_FALLBACK;
    const data = (await res.json()) as { reply?: string };
    return data.reply?.trim() || POKY_FALLBACK;
  } catch {
    return POKY_FALLBACK;
  }
}
