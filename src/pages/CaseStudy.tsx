import { useEffect, type ReactNode } from "react";
import { Compare, DetourMap, Piece, PulsePrototype, Stage, VipQueue } from "../components/PulseVisuals";
import { Dots, Footer, Nav } from "../components/Chrome";
import { SectionRail, type RailItem } from "../components/SectionRail";
import { Poky } from "../components/poky/Poky";
import { PAGE_STARTERS } from "../components/poky/answers";
import { LAWS, UxLaw } from "../components/UxLaw";

const moscow = [
  {
    title: "Must",
    items: [
      "Unified customer info panel",
      "Direct access to order and ticket info from chat",
      "Chat transfer to agents and departments",
    ],
  },
  {
    title: "Should",
    items: [
      "AI summary per chat",
      "Customer tagging (VIP, repeat complaints)",
      "Chat queue filters (mine, new, waiting)",
    ],
  },
  {
    title: "Could",
    items: ["Internal agent notes", "Multilingual auto-translation", "Sentiment tagging"],
  },
  {
    title: "Won’t (for now)",
    items: ["AI replacing human agents", "Gamification (leaderboards, badges)", "Phone and email channels"],
    wont: true,
  },
];

const personas = [
  {
    role: "L1 agent",
    where: "In the chat",
    asks: "Has this customer complained before, and what happened?",
  },
  {
    role: "Team lead",
    where: "On the dashboard",
    asks: "Where are breaches coming from, and who has room to take more?",
  },
];

const decisions = [
  {
    constraint: "Context and saved replies lived outside the chat.",
    decision: "A side panel with live timers and history, and AI replies in the composer.",
    tradeoff: "No in-chat notes, so agents lean on AI replies, not their own scripts.",
    law: LAWS.proximity,
  },
  {
    constraint: "Fixing an AI draft took longer than pasting a saved reply.",
    decision: "A summary opens every chat. Drafts stay editable before sending.",
    tradeoff: "No global off switch: agents turn AI off chat by chat, with a confirm step, so AI stays the default.",
    law: LAWS.disclosure,
  },
  {
    constraint: "Team leads saw numbers they couldn’t act on.",
    decision: "v1 shipped live breaches. v2 proposed View, Assign and Message Agent on the alert.",
    tradeoff: "CSAT, closed chats and concurrency were cut from v1: none helped act on this screen.",
    law: LAWS.hick,
  },
];

const slug = (label: string) => label.toLowerCase().replace(/[^a-z]+/g, "-").replace(/^-|-$/g, "");
const RAIL: RailItem[] = ["Context", "Research", "Process", "What I designed", "Decisions"].map((label) => ({ id: slug(label), label }));

function Section({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section className="ds-section" id={slug(label)}>
      <h2 className="ds-section__label">{label}</h2>
      <div className="ds-section__body">{children}</div>
    </section>
  );
}

export function CaseStudy() {
  useEffect(() => {
    document.title = "Pulse · Rana Ebrahim";
  }, []);

  return (
    <div className="page case ds-case">
      <Dots />
      <Nav />
      <main>
        <header className="ds-hero">
          <p className="ds-hero__eyebrow"><span className="ds-hero__name" style={{ viewTransitionName: "work-pulse" }}>Pulse</span></p>
          <h1 className="ds-hero__title">
            Removing
            <br />
            the detours
          </h1>
          <p className="ds-hero__lede">
            Agents left the chat for extra tabs, notes and paraphrase tools. Team leads could see problems and couldn’t act.
            Context, history and AI replies now sit in the chat.
          </p>
          <p className="ds-hero__result">
            <strong>−20%</strong>
            <span>average handling time in the first 6 months after agents onboarded, with no other workflow changes. Reported by the PM.</span>
          </p>
          <dl className="ds-meta">
            <div>
              <dt>Company</dt>
              <dd>noon</dd>
            </div>
            <div>
              <dt>Role</dt>
              <dd>Product designer</dd>
            </div>
            <div>
              <dt>With</dt>
              <dd>PM and engineering</dd>
            </div>
            <div>
              <dt>Timeline</dt>
              <dd>12 months</dd>
            </div>
            <div>
              <dt>Platform</dt>
              <dd>Web</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>Shipped</dd>
            </div>
          </dl>
        </header>

        <div className="ds-hero-compare">
          <Compare
            items={[
              { label: "Before", src: "/pulse/c/home-before.webp", alt: "The MVP agent inbox, light and flat. Personal data hidden." },
              { label: "After", src: "/pulse/workspace.webp", alt: "Pulse workspace with an AI summary, the chat, and conversation details" },
            ]}
            caption="Summary, chat and customer details on one screen. Personal data hidden."
          />
        </div>

        <div className="ds-read">
          <SectionRail items={RAIL} />
          <div className="ds-read__main">
        <Section label="Context">
          <p>Pulse is noon’s internal support platform: the chat agents answer customers in, and a live dashboard for their team leads.</p>
          <DetourMap />
          <div className="ds-asks">
            {personas.map((p) => (
              <figure key={p.role}>
                <blockquote>{p.asks}</blockquote>
                <figcaption>
                  {p.role}, {p.where.toLowerCase()}
                </figcaption>
              </figure>
            ))}
          </div>
        </Section>

        <Section label="Research">
          <p>
            Six interviews with agents, two focus groups in Arabic and English, one team-lead
            workflow session. Notes in Dovetail.
          </p>
          <ul className="ds-finds">
            <li>
              <b>No history in the chat</b>
              <span>4 of 6 agents had no order or complaint history in front of them, so they left the chat to look.</span>
            </li>
            <li>
              <b>Replies lived in notebooks</b>
              <span>6 of 6 agents kept their own canned replies, because Pulse had none.</span>
            </li>
            <li>
              <b>AI drafts were slower</b>
              <span>Fixing a long draft took longer than pasting a saved reply, so agents skipped it.</span>
            </li>
            <li>
              <b>Leads need it live</b>
              <span>Team leads have to see breaches as they happen to move chats and keep SLAs.</span>
            </li>
          </ul>
          <figure className="quote">
            <blockquote>
              <p>“When a chat starts, I need to immediately see if the customer has previous complaints and their status.”</p>
            </blockquote>
            <figcaption>L1 agent, research interview</figcaption>
          </figure>
        </Section>

        <blockquote className="ds-statement">
          Agents shouldn’t have
          <br />
          to leave the chat.
        </blockquote>

        <Section label="Process">
          <p>Every research finding became a card: Must, Should, Could, Won’t.</p>
          <div className="moscow-board">
            <div className="moscow-grid">
              {moscow.map((q) => (
                <article key={q.title} className={q.wont ? "wont" : undefined}>
                  <h3>{q.title}</h3>
                  <ul>
                    {q.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
          <p className="ds-trade">
            <b>We cut a Must.</b> Canned replies started as one, and we never built them: the chat already
            showed history and context, and we wanted agents using AI replies, not notebooks.
          </p>
        </Section>

        <Section label="What I designed">
          <div className="ds-branch">
            <header className="ds-branch__head">
              <h3>The agent chat workspace</h3>
              <p>Everything an agent needs to answer, without leaving the conversation.</p>
            </header>

            <div className="ds-comp">
              <h4>Conversation details panel</h4>
              <Compare
                tall
                items={[
                  { label: "Before", src: "/pulse/c/before-panel.webp", alt: "The MVP side panel: every field at the same weight. Personal data hidden." },
                  { label: "After", src: "/pulse/c/after-panel.webp", alt: "The redesigned panel: customer, context and conversation groups, with status as badges" },
                ]}
                caption="Before: 20+ fields at the same weight. After: grouped, with live timers and badges. Personal data hidden."
              />
              <Stage caption="Past tickets and their status sit next to the conversation.">
                <Piece src="/pulse/c/history.webp" alt="Interaction history card: a past ticket, its summary and status" w={340} />
              </Stage>
            </div>

            <div className="ds-comp">
              <h4>AI summary</h4>
              <Stage className="pv-stage--col" caption="A short summary opens every chat; agents expand it when they need more.">
                <Piece src="/pulse/c/sum-loading.webp" alt="AI summary, loading" w={460} />
                <Piece src="/pulse/c/sum-collapsed.webp" alt="AI summary, short" w={460} />
                <Piece src="/pulse/c/sum-expanded.webp" alt="AI summary, expanded" w={460} />
              </Stage>
            </div>

            <div className="ds-comp">
              <h4>Composer and AI replies</h4>
              <Stage className="pv-stage--ai" caption="The AI writes a draft, the agent edits it, and AI can be switched off per chat.">
                <div className="pv-col">
                  <Piece src="/pulse/c/ai-suggestion.webp" alt="AI suggestion" w={420} />
                  <Piece src="/pulse/c/comp-generating.webp" alt="Composer while the AI reply is generating" w={420} />
                  <Piece src="/pulse/c/comp-editing.webp" alt="Composer while editing an AI reply" w={420} />
                  <Piece src="/pulse/c/comp-empty.webp" alt="Composer, empty" w={420} />
                </div>
                <Piece className="pv-float pv-surface" src="/pulse/c/menu.webp" alt="Chat menu with AI Replies turned on" w={150} />
              </Stage>
            </div>

            <div className="ds-comp">
              <h4>Messages</h4>
              <Stage className="pv-stage--col" caption="AI-drafted messages are marked, and a failed send offers Try again.">
                <Piece className="pv-surface" src="/pulse/c/bubble-ar.webp" alt="Arabic message" w={460} />
                <Piece className="pv-surface" src="/pulse/c/bubble-ai.webp" alt="AI-drafted reply" w={460} />
                <Piece className="pv-surface" src="/pulse/c/bubble-failed.webp" alt="Failed send with Try again" w={460} />
              </Stage>
            </div>

            <div className="ds-comp">
              <h4>VIP signals</h4>
              <Stage className="pv-stage--vip" caption="VIP customers get a crown, and VIP chats close to breaching move to the top of the queue.">
                <VipQueue />
                <Piece src="/pulse/c/panel-vip.webp" alt="Details panel for a VVIP customer, with the crown and VVIP badge" w={260} />
              </Stage>
            </div>

            <p className="ds-branch__note">
              Agents sit on this screen all day. Final colours pass WCAG AA.
            </p>
          </div>

          <div className="ds-branch">
            <header className="ds-branch__head">
              <h3>The team lead dashboard</h3>
              <p>Where breaches come from, and who has room to take more.</p>
            </header>

            <div className="ds-comp">
              <h4>From refresh to real time</h4>
              <p>v1 is live. v2 (not built) would let leads assign and message from the alert.</p>
              <Compare
                items={[
                  { label: "Before", src: "/pulse/c/dash-before.webp", alt: "The MVP dashboard, refreshed by hand. Agent emails and chat codes hidden." },
                  { label: "v1 · shipped", src: "/pulse/c/dash-v1.webp", alt: "Dashboard v1: breach banner, live counts, chats and agents" },
                  { label: "v2 · proposed", src: "/pulse/c/dash-v2.webp", alt: "Dashboard v2: agents overview, notifications center and thresholds" },
                ]}
              />
            </div>

            <div className="ds-comp">
              <h4>Try the proposed v2</h4>
              <PulsePrototype />
            </div>
          </div>
        </Section>

        <Section label="Decisions">
          <div className="ds-dgrid">
            {decisions.map((d) => (
              <article key={d.constraint}>
                <h3>{d.constraint}</h3>
                <div>
                  <p>{d.decision}</p>
                  <p className="ds-dgrid__trade">
                    <b>Trade-off:</b> {d.tradeoff}
                  </p>
                  <UxLaw law={d.law} />
                </div>
              </article>
            ))}
          </div>
        </Section>
          </div>
        </div>
      </main>
      <Footer next={{ name: "CS Analytics Bot", to: "/work/analyst" }} />
      <Poky entrance="end" starters={PAGE_STARTERS.pulse} />
    </div>
  );
}
