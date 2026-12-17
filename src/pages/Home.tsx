import { useEffect } from "react";
import { Dots, Footer, Nav } from "../components/Chrome";
import { WorkList } from "../components/WorkList";
import { ReadingPath } from "../components/ReadingPath";
import { Poky } from "../components/poky/Poky";
import { PAGE_STARTERS } from "../components/poky/answers";

// one list, newest first: work and study together (titles and dates from Rana_Profile_Facts.md)
const experience = [
  { name: "noon", detail: "Product Designer II · Junior Product Designer", years: "Jan 2025 – Present" },
  { name: "Fawry", detail: "Product Designer", years: "Jan – Sep 2024" },
  { name: "Gamification", detail: "University of Pennsylvania · Online certificate", years: "2024" },
  { name: "Promolinks International", detail: "User Experience Designer", years: "May – Nov 2023" },
  { name: "The American University in Cairo", detail: "BA, Communication and Interactive Design", years: "2018 – 2023" },
];

const flow = [
  { step: "Research", line: "Interviews, focus groups, synthesis", tools: ["Dovetail"] },
  { step: "Design", line: "Flows, systems, high fidelity", tools: ["Figma"] },
  { step: "Build", line: "Coded prototypes with AI", tools: ["Claude", "Cursor"] },
  { step: "Ship", line: "Versioned and deployed", tools: ["GitHub"] },
];

export function Home() {
  useEffect(() => {
    document.title = "Rana Ebrahim";
  }, []);

  return (
    <div className="page" id="top">
      <Dots />
      <ReadingPath />
      <Nav />
      <main className="home-ds">
        <section className="home-hero">
          <p className="home-hero__label">Product designer · Cairo, Egypt</p>
          <h1 className="home-hero__title">
            I make <em>research-backed</em>
            <br className="home-hero__br" /> design decisions
          </h1>
          <p className="home-hero__sub">and ship prototypes in code.</p>
        </section>

        <WorkList />

        {/* the story: what I make → how I work → who I am */}
        <section className="home-process" aria-labelledby="process-title">
          <h2 className="home-label" id="process-title">How I work</h2>
          <ol className="home-flow">
            {flow.map((f) => (
              <li key={f.step}>
                <span className="home-flow__step">{f.step}</span>
                <span className="home-flow__line">{f.line}</span>
                <span className="home-flow__tools">{f.tools.join(", ")}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="home-about" id="about">
          <h2 className="sr-only">About</h2>
          <div className="home-about__body">
            <p className="home-about__big">Product Designer with 3+ years of experience across e&#8209;commerce and fintech.</p>
            <p>
              I work end to end, across user research, product discovery, UX/UI design and coded prototypes, with a focus on
              behavioral design and AI-assisted products.
            </p>

            <h3 className="home-about__sub">Experience</h3>
            <ol className="home-exp">
              {experience.map((x) => (
                <li key={x.name}>
                  <span className="home-exp__name">{x.name}</span>
                  <span className="home-exp__detail">{x.detail}</span>
                  <span className="home-exp__yr">{x.years}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>
      <Footer />
      <Poky entrance="summoned" starters={PAGE_STARTERS.home} />
    </div>
  );
}
