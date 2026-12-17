import { useEffect, useState } from "react";
import { asset } from "../asset";
import { Dots, Footer, Nav } from "../components/Chrome";
import { Poky } from "../components/poky/Poky";
import { PAGE_STARTERS } from "../components/poky/answers";
import { EchoFlow } from "../components/EchoFlow";
import { Editable } from "../components/EditContext";

const glance = [
  ["role", "Role", "Product Designer"],
  ["scope", "Scope", "CRM ticket form"],
  ["focus", "Focus", "Mid-call"],
  ["status", "Status", "In development"],
] as const;

const tags = [
  ["tag-research", "User research"],
  ["tag-shadowing", "Shadowing"],
  ["tag-ui", "UI"],
  ["tag-disclosure", "Ticket form"],
] as const;

// the two tries that did not work: what it was, why it failed, the principle behind dropping it
const tries = [
  {
    id: "v1",
    name: "A scroll rail",
    what: "One long form, with a rail that jumps to the required fields.",
    why: "In testing, agents got lost. New pattern, mid-call.",
    principle: "New pattern mid-call",
    src: "/images/echo/echo-v1-rail.webp",
    alt: "Version 1: one long form with required-field chips and a scroll rail on the right.",
  },
  {
    id: "v2",
    name: "A numbered stepper",
    what: "A numbered stepper down the side.",
    why: "Fields change with the department, so the steps moved while they were filling the form.",
    principle: "Steps kept moving",
    src: "/images/echo/echo-v2-stepper.webp",
    alt: "Version 2: a numbered stepper on the left of the ticket form.",
  },
] as const;

function Shot({ src, alt }: { src: string; alt: string }) {
  const [missing, setMissing] = useState(false);
  if (missing) return <div className="shot-pending">{src.split("/").pop()}</div>;
  return <img src={asset(src)} alt={alt} loading="lazy" onError={() => setMissing(true)} />;
}

export function Echo() {
  useEffect(() => {
    document.title = "Ticket Creation · Rana Ebrahim";
  }, []);

  return (
    <div className="page case echo">
      <Dots />
      <Nav />
      <main>
        <header className="case-hero">
          <Editable id="kicker" className="case-kicker" text="Echo · noon's internal CRM" />
          <Editable id="title" as="h1" className="case-title" text="Ticket Creation" />
          <Editable
            id="summary"
            className="case-summary"
            text="Ticket form for noon's new CRM, while the customer is still on the line."
          />
          <ul className="tags">
            {tags.map(([id, label]) => (
              <Editable key={id} id={id} as="li" text={label} />
            ))}
          </ul>
          <dl className="glance">
            {glance.map(([id, label, value]) => (
              <div key={id}>
                <Editable id={`${id}-label`} as="dt" text={label} />
                <Editable id={`${id}-value`} as="dd" text={value} />
              </div>
            ))}
          </dl>
        </header>

        <section className="case-block">
          <Editable id="why-heading" as="h2" text="Why Echo" />
          <Editable
            id="why-1"
            className="support"
            text="noon is replacing Zoho. Agents already know Zoho. A form they have to learn mid-call is a bad first day."
          />
        </section>

        <section className="case-block">
          <Editable id="research-heading" as="h2" text="Watching agents work" />
          <Editable
            id="research-1"
            className="support"
            text="I shadowed agents in Zoho. One thing stuck:"
          />
          <Editable
            id="research-insight"
            className="statement"
            text="agents start filling in the ticket while the customer is still talking."
          />
          <Editable
            id="research-2"
            className="support"
            text="They listen, filter and type at the same time. That's the flow they use most, so that's the one I spent time on."
          />
        </section>

        <section className="case-block">
          <Editable id="versions-heading" as="h2" text="What didn't work" />
          <div className="echo-tries">
            {tries.map((t, i) => (
              <article key={t.id} className="echo-try">
                <div className="frame">
                  <Shot src={t.src} alt={t.alt} />
                </div>
                <Editable id={`${t.id}-name`} as="h3" text={`${i + 1}. ${t.name}`} />
                <Editable id={`${t.id}-what`} className="support" text={t.what} />
                <Editable id={`${t.id}-why`} className="echo-try__why" text={t.why} />
                <span className="echo-chip">{t.principle}</span>
              </article>
            ))}
          </div>
        </section>

        <section className="case-block">
          <Editable id="final-heading" as="h2" text="What worked" />
          <ul className="echo-principles">
            <li>
              <span className="echo-chip">Two questions first</span>
              <Editable id="p1" as="span" text="Department and layout." />
            </li>
            <li>
              <span className="echo-chip">Then the rest</span>
              <Editable id="p2" as="span" text="Only that ticket's fields, grouped." />
            </li>
            <li>
              <span className="echo-chip">Missed field</span>
              <Editable id="p3" as="span" text="Outline plus what to do." />
            </li>
          </ul>
          <Editable id="tradeoff" className="statement" text="One extra click, for a form that fits the ticket." />
        </section>

        <section className="case-block">
          <Editable id="try-heading" as="h2" text="Try the final flow" />
          <EchoFlow />
        </section>

        <section className="case-block">
          <Editable id="outcome-heading" as="h2" text="Next" />
          <Editable id="outcome-1" className="support" text="Echo is in development. No usage data yet. Next: test this flow with agents." />
        </section>
      </main>
      <Footer next={{ name: "Pulse", to: "/work/pulse" }} />
      <Poky entrance="end" starters={PAGE_STARTERS.echo} />
    </div>
  );
}
