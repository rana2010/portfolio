import { useEffect, useLayoutEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Dots, Footer, Nav } from "../components/Chrome";
import { WorkList } from "../components/WorkList";
import { ReadingPath } from "../components/ReadingPath";
import { Poky } from "../components/poky/Poky";
import { PAGE_STARTERS } from "../components/poky/answers";
import { SignatureIntro } from "../components/SignatureIntro";
import { WEB } from "../components/heroIntro";

const career = [
  { company: "noon", years: "Jan 2025 – Present" },
  { company: "Fawry", years: "Jan – Sep 2024" },
  { company: "Promolinks International", years: "May – Nov 2023" },
];

const flow = [
  { step: "Research", tools: "Dovetail" },
  { step: "Design", tools: "Figma" },
  { step: "Build", tools: "Claude · Cursor" },
  { step: "Ship", tools: "GitHub" },
];

export function Home() {
  // web: Poky lives in the hero from the start and the intro can play; phones keep the end-of-page ball
  const [web] = useState(() => window.matchMedia(WEB).matches);
  useEffect(() => {
    document.title = "Rana Ebrahim";
  }, []);

  // arriving at #work (Handcrafted's "See my product work", /projects): the projects are already shown, so you land on
  // them instead of waiting for the reading line to reveal them
  const { hash } = useLocation();
  useLayoutEffect(() => {
    if (hash !== "#work") return;
    document.documentElement.classList.add("arrive-work");
    return () => document.documentElement.classList.remove("arrive-work");
  }, [hash]);

  return (
    <div className="page" id="top">
      <Dots />
      <ReadingPath />
      <SignatureIntro />
      <Nav />
      <main className="home-ds">
        <section className="home-hero">
          <p className="home-hero__label">Product designer in Cairo, Egypt</p>
          <h1 className="home-hero__title">
            <span className="home-hero__line">
              I make <em>research-backed</em>
            </span>
            <br className="home-hero__br" /> <span className="home-hero__line">design decisions</span>
          </h1>
          <p className="home-hero__sub">and ship prototypes in code.</p>
        </section>

        <WorkList />

        <section className="home-about" id="about">
          <h2 className="sr-only">About</h2>
          <div className="home-about__body">
            <p className="home-about__big">I start with the job to be done, then how it should feel to do it. Sweating the details is what gives the final polish.</p>

            <ol className="home-career">
              {career.map((job) => (
                <li key={job.company}>
                  <span className="home-career__co">{job.company}</span>
                  <span className="home-career__yr">{job.years}</span>
                </li>
              ))}
            </ol>

            <ol className="home-edu">
              <li>
                <span>BA, Communication and Interactive Design</span>
                <span>The American University in Cairo</span>
                <span className="home-edu__yr">2018 – 2023</span>
              </li>
              <li>
                <span>Gamification</span>
                <span>University of Pennsylvania</span>
                <span className="home-edu__yr">2024</span>
              </li>
            </ol>

            <h3 className="home-about__sub">How I work</h3>
            <div className="home-flow-wrap">
              <ol className="home-flow">
                {flow.map((f) => (
                  <li key={f.step}>
                    <span className="home-flow__step">{f.step}</span>
                    <span className="home-flow__tools">{f.tools}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <Poky entrance={web ? "hero" : "summoned"} starters={PAGE_STARTERS.home} />
    </div>
  );
}
