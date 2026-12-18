import { useEffect } from "react";
import { Compare, DetourMap, Piece, PulsePrototype, Stage, VipQueue } from "../components/PulseVisuals";
import { Dots, Footer, Nav } from "../components/Chrome";
import { CaseThread } from "../components/CaseThread";
import { CaseSection as Section } from "../components/CaseSection";
import { Poky } from "../components/poky/Poky";
import { PAGE_STARTERS } from "../components/poky/answers";
import { LAWS, UxLaw } from "../components/UxLaw";

const decisions = [
  {
    constraint: "Context lived outside the chat",
    decision: "History and live timers in a side panel, next to the conversation.",
    tradeoff: "No in-chat notes: the panel shows the customer’s record, not the agent’s own notes.",
    law: LAWS.recognition,
  },
  {
    constraint: "AI drafts were slow to fix",
    decision: "Drafts stay editable before sending, so a quick edit is enough.",
    tradeoff: "No global off switch: agents turn AI off chat by chat, with a confirm step, so AI stays the default.",
    law: LAWS.control,
  },
  {
    constraint: "Team leads saw numbers they couldn’t act on",
    decision: "Ship what leads need to see first; propose the actions for v2.",
    tradeoff: "CSAT, closed chats and concurrency were cut from v1: none helped act on this screen.",
    law: LAWS.disclosure,
  },
];

export function CaseStudy() {
  useEffect(() => {
    document.title = "Pulse · Rana Ebrahim";
  }, []);

  return (
    <div className="page case ds-case">
      <Dots />
      <CaseThread />
      <Nav />
      <main>
        <div className="ds-split">
          <aside className="ds-intro">
            <div className="ds-intro__head">
              <p className="ds-intro__eyebrow">
                <span className="ds-hero__name" style={{ viewTransitionName: "work-pulse" }}>Pulse</span>
                <span> · noon</span>
              </p>
              <h1 className="ds-intro__title">Removing the detours</h1>
              <p className="ds-intro__lede">
                Agents left the chat for extra tabs, notes and paraphrase tools. Team leads couldn’t see where breaches came
                from in real time. Now context, history and AI replies sit in the chat, and leads see breaches live.
              </p>
            </div>
            <dl className="ds-intro__meta">
              <div className="ds-intro__result">
                <dt>Result</dt>
                <dd>
                  20% lower average handling time
                  <span className="ds-intro__sub">First 6 months, no other workflow changes</span>
                </dd>
              </div>
              <div>
                <dt>Role</dt>
                <dd>Solo product designer</dd>
              </div>
              <div className="m-hide">
                <dt>With</dt>
                <dd className="ds-intro__list">
                  <span>PM</span>
                  <span>Engineering</span>
                </dd>
              </div>
              <div>
                <dt>Timeline</dt>
                <dd>12 months</dd>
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
                <dt>Research</dt>
                <dd className="ds-intro__list">
                  <span>6 agent interviews</span>
                  <span>2 bilingual focus groups</span>
                  <span>1 team-lead workflow session</span>
                </dd>
              </div>
              <div>
                <dt>Designed</dt>
                <dd className="ds-intro__list">
                  <span>Agent workspace</span>
                  <span>Team-lead dashboard</span>
                  <span>Visual system</span>
                </dd>
              </div>
            </dl>
          </aside>

          <div className="ds-story">
        <div className="ds-hero-compare">
          <Compare
            items={[
              { label: "Before", src: "/pulse/c/home-before.webp", alt: "The MVP agent inbox, light and flat. Personal data hidden.", zoom: { fx: 0.62, fy: 0.05, r: 1718 / 3010 } },
              { label: "After", src: "/pulse/workspace.webp", alt: "Pulse workspace with an AI summary, the chat, and conversation details", zoom: { fx: 0.42, fy: 0.07, r: 2048 / 2880 } },
            ]}
          />
          <p className="ds-note">
            <span className="ds-note__lead">Light and dark, dark by default for long shifts</span>
            <span className="ds-note__credit">WCAG AA</span>
          </p>
        </div>

        <Section label="Context">
          <p>Pulse is noon’s internal support platform: the chat agents answer customers in, and a live dashboard for their team leads.</p>
          <DetourMap />
        </Section>

        <Section label="Research">
          <ul className="ds-finds">
            <li>
              <b>No history in the chat</b>
              <span>4 of 6 agents had no order or complaint history in front of them, so they left the chat to look.</span>
            </li>
            <li>
              <b>Replies lived in notebooks</b>
              <span>6 of 6 agents kept canned replies in their own notebooks.</span>
            </li>
            <li>
              <b>AI drafts were slower</b>
              <span>Fixing a long draft took longer than pasting a saved reply, so agents skipped it.</span>
            </li>
            <li>
              <b>Leads needed it live</b>
              <span>Team leads have to see breaches as they happen to move chats and keep SLAs.</span>
            </li>
          </ul>
          <figure className="quote">
            <blockquote>
              <p>“When a chat starts, I need to see if they’ve complained before — and what happened.”</p>
            </blockquote>
            <figcaption>L1 agent, research interview</figcaption>
          </figure>
        </Section>

        <Section label="Process">
          <p>
            Every finding was sorted into Must, Should, Could and Won’t. The Musts included a unified customer panel,
            order and ticket access from the chat, chat transfer, and canned replies.
          </p>
          <p className="ds-trade">
            <b>We cut a Must.</b> Canned replies never shipped: the chat already showed history and context, and we
            wanted agents using AI replies, not notebooks.
          </p>
        </Section>

        <Section label="What I designed">
          <div className="ds-branch">
            <header className="ds-branch__head">
              <h3>The agent workspace</h3>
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
                caption="Before: 20+ fields at the same weight. After: grouped, with live timers and badges."
              />
            </div>

            <div className="ds-comp">
              <h4>Past tickets</h4>
              <Stage caption="Past tickets and their status sit next to the conversation.">
                <Piece src="/pulse/c/history.webp" alt="Interaction history card: a past ticket, its summary and status" w={340} />
              </Stage>
            </div>

            <div className="ds-comp">
              <h4>AI summary</h4>
              <Stage className="pv-stage--col" caption="A short summary opens every chat; agents expand it when they need more.">
                <Piece className="m-hide" src="/pulse/c/sum-loading.webp" alt="AI summary, loading" w={460} />
                <Piece src="/pulse/c/sum-collapsed.webp" alt="AI summary, short" w={460} />
                <Piece src="/pulse/c/sum-expanded.webp" alt="AI summary, expanded" w={460} />
              </Stage>
            </div>

            <div className="ds-comp">
              <h4>Composer and AI replies</h4>
              <Stage className="pv-stage--ai" caption="The AI writes a draft and the agent edits it before sending.">
                <div className="pv-col">
                  <Piece src="/pulse/c/ai-suggestion.webp" alt="AI suggestion" w={420} />
                  <Piece className="m-hide" src="/pulse/c/comp-generating.webp" alt="Composer while the AI reply is generating" w={420} />
                  <Piece src="/pulse/c/comp-editing.webp" alt="Composer while editing an AI reply" w={420} />
                  <Piece className="m-hide" src="/pulse/c/comp-empty.webp" alt="Composer, empty" w={420} />
                </div>
                <Piece className="pv-float pv-surface m-hide" src="/pulse/c/menu.webp" alt="Chat menu with AI Replies turned on" w={150} />
              </Stage>
            </div>

            <div className="ds-comp">
              <h4>Messages</h4>
              <Stage className="pv-stage--col" caption="Arabic sits RTL in the same thread as English. AI drafts are marked; a failed send offers Try again.">
                <Piece className="pv-surface" src="/pulse/c/bubble-ar.webp" alt="Arabic message" w={460} />
                <Piece className="pv-surface" src="/pulse/c/bubble-ai.webp" alt="AI-drafted reply" w={460} />
                <Piece className="pv-surface" src="/pulse/c/bubble-failed.webp" alt="Failed send with Try again" w={460} />
              </Stage>
            </div>

            <div className="ds-comp">
              <h4>VIP signals</h4>
              <Stage className="pv-stage--vip" caption="VIP customers get a crown, and VIP chats close to breaching move to the top of the queue.">
                <VipQueue />
                <Piece className="m-hide" src="/pulse/c/panel-vip.webp" alt="Details panel for a VVIP customer, with the crown and VVIP badge" w={260} />
              </Stage>
            </div>
          </div>

          <div className="ds-branch">
            <header className="ds-branch__head">
              <h3>The team-lead dashboard</h3>
              <p>Where breaches come from, and who has room to take more.</p>
            </header>

            <div className="ds-comp">
              <h4>From refresh to real time</h4>
              <p>v1 shipped live counts and a breach banner. v2, proposed and not built, lets leads assign and message from the alert.</p>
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
          <p className="ds-close">Context in the chat. Breaches live. Average handling time down 20% in six months.</p>
        </Section>
          </div>
        </div>
      </main>
      <Footer next={{ name: "CS Analytics Bot", to: "/work/analyst" }} />
      <Poky entrance="thread" starters={PAGE_STARTERS.pulse} notes={["so, what do you think 👀"]} />
    </div>
  );
}
