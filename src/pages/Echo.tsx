import { useEffect, useState } from "react";
import { asset } from "../asset";
import { Dots, Footer, Nav } from "../components/Chrome";
import { CaseThread } from "../components/CaseThread";
import { CaseSection as Section } from "../components/CaseSection";
import { EchoFlow } from "../components/EchoFlow";
import { zoomProps, type Zoom } from "../components/zoom";
import { LAWS, UxLaw } from "../components/UxLaw";
import { Poky } from "../components/poky/Poky";
import { PAGE_STARTERS } from "../components/poky/answers";

// the two versions that did not work: what it was and why it failed
const tries = [
  {
    id: "v1",
    name: "Version 1: a scroll rail",
    what: "One long form, with a rail that jumps to the required fields.",
    why: "In testing, agents got lost: a new pattern, learned mid-call.",
    law: LAWS.jakob,
    src: "/images/echo/echo-v1-rail.webp",
    alt: "Version 1: one long form with required-field chips and a scroll rail on the right.",
    zoom: { fx: 0.95, fy: 0.15, r: 1357 / 1600 },
  },
  {
    id: "v2",
    name: "Version 2: a numbered stepper",
    what: "A numbered stepper down the side.",
    why: "Fields change with the department, so the steps moved while agents were filling the form.",
    src: "/images/echo/echo-v2-stepper.webp",
    alt: "Version 2: a numbered stepper on the left of the ticket form.",
    zoom: { fx: 0.13, fy: 0.44, r: 1024 / 1440 },
  },
];

function Shot({ src, alt, zoom }: { src: string; alt: string; zoom?: Zoom }) {
  const [missing, setMissing] = useState(false);
  if (missing) return <div className="shot-pending">{src.split("/").pop()}</div>;
  return <img src={asset(src)} alt={alt} loading="lazy" onError={() => setMissing(true)} {...zoomProps(zoom)} />;
}

export function Echo() {
  useEffect(() => {
    document.title = "Ticket Creation · Rana Ebrahim";
  }, []);

  return (
    <div className="page case ds-case echo">
      <Dots />
      <CaseThread />
      <Nav />
      <main>
        <div className="ds-split">
          <aside className="ds-intro">
            <div className="ds-intro__head">
              <p className="ds-intro__eyebrow">
                <span>Ticket Creation</span>
                <span> · noon</span>
              </p>
              <h1 className="ds-intro__title">A ticket form agents fill mid-call</h1>
              <p className="ds-intro__lede">
                noon set out to build Echo, its own CRM, around how its support agents actually work. I designed it end to
                end. This page follows its ticket form, the screen agents use most, which took three versions.
              </p>
            </div>
            <dl className="ds-intro__meta">
              <div>
                <dt>Role</dt>
                <dd>Product designer</dd>
              </div>
              <div>
                <dt>Scope</dt>
                <dd>Internal CRM tool</dd>
              </div>
              <div>
                <dt>Research</dt>
                <dd>Shadowing agents</dd>
              </div>
              <div className="m-hide">
                <dt>Platform</dt>
                <dd>Web</dd>
              </div>
            </dl>
          </aside>

          <div className="ds-story">
            <div className="ds-hero-compare">
              <EchoFlow />
            </div>

            <Section label="Context">
              <p>
                Echo was built to replace Zoho, a general CRM agents already knew. To be worth the switch, it had to fit how
                they work, and a form they have to learn mid-call is a bad first day.
              </p>
            </Section>

            <Section label="Research">
              <p>I shadowed agents in Zoho. They listen, filter and type at the same time.</p>
              <p className="ds-trade">
                <b>Agents start the ticket while the customer is still talking.</b> That’s the flow they use most, so that’s
                the one I spent the time on.
              </p>
            </Section>

            <Section label="What didn’t work">
              <div className="echo-tries">
                {tries.map((t) => (
                  <article key={t.id} className="echo-try">
                    <div className="frame m-zoom">
                      <Shot src={t.src} alt={t.alt} zoom={t.zoom} />
                    </div>
                    <h3>{t.name}</h3>
                    <p>{t.what}</p>
                    <p className="echo-try__why">{t.why}</p>
                    {t.law ? <UxLaw law={t.law} /> : null}
                  </article>
                ))}
              </div>
            </Section>

            <Section label="What worked">
              <ul className="ds-finds ds-finds--three">
                <li>
                  <b>Two questions first</b>
                  <span>Department and layout.</span>
                </li>
                <li>
                  <b>Then the rest</b>
                  <span>Only the fields for that department and layout, grouped.</span>
                </li>
                <li>
                  <b>A missed field</b>
                  <span>An outline, and what to do.</span>
                </li>
              </ul>
              <p>
                Every field below depends on the department and layout, so nothing appears until both are chosen. Shown
                any earlier, the fields would change under the agent mid-call, which is what broke the stepper.
              </p>
              <p className="ds-trade">
                <b>Trade-off:</b> one extra click, for a form that fits the ticket.
              </p>
              <UxLaw law={LAWS.disclosure} />
            </Section>
          </div>
        </div>
      </main>
      <Footer next={{ name: "Pulse", to: "/work/pulse" }} />
      <Poky entrance="thread" starters={PAGE_STARTERS.echo} notes={["I’ll ride the line while you read", "she watched agents work before drawing", "two versions failed before this one 👀"]} />
    </div>
  );
}
