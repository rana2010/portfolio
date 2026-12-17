// What Poky knows. Every answer comes from Rana_Profile_Facts.md (the portfolio's single source of
// truth): no invented metrics, "3+ years" only with Promolinks counted, no internal noon names,
// never "actively interviewing". Each topic has words that point to it, a 2-4 sentence answer in a
// light, friendly voice, an optional link into the site and two follow-up questions.

export const EMAIL = "ranaebrahim@aucegypt.edu";
export const LINKEDIN = "https://www.linkedin.com/in/rana-ebrahimm/";

export type PokyLink = { label: string; to: string; external?: boolean };
export type Topic = { id: string; words: RegExp[]; answer: string; link?: PokyLink; next?: string[] };

const PULSE: PokyLink = { label: "Read the Pulse case study", to: "/work/pulse" };
const ANALYST: PokyLink = { label: "See the AI Analyst", to: "/work/analyst" };
const ECHO: PokyLink = { label: "Read the Echo case study", to: "/work/echo" };
const MAIL: PokyLink = { label: `Email Rana`, to: `mailto:${EMAIL}`, external: true };

export const STARTERS = ["What did Rana design at noon?", "How does the AI Analyst work?", "What makes a good product?"];

// Poky's opening questions follow the page you're on (each routes to a topic below; tested):
// Home = Rana and how she works, each case study = that project, Handcrafted = the pieces and Poky.
export const PAGE_STARTERS = {
  home: ["What's her design process?", "What makes a good product?", "How does Rana use AI?"],
  handcrafted: ["What is Handcrafted?", "Who is Poky?", "What's her design process?"],
  pulse: ["What was a key design decision?", "How did Rana research Pulse?", "What changed after launch?"],
  analyst: ["How does the AI Analyst work?", "How was it built?", "How does Rana use AI?"],
  echo: ["Why did Echo fail twice?", "How does Rana design for SaaS?", "What makes a good product?"],
};

export const TOPICS: Topic[] = [
  {
    id: "who-poky",
    words: [/\bwho('?s| is| are)? (poky|you)\b/, /\bwhat('?s| is| are) (poky|you)\b/, /\bare you (an? )?(ai|bot|real|human|rana)\b/],
    answer:
      "I'm Poky, a small assistant on Rana's portfolio. I only know what's on this site and in her CV, so I won't make things up. For anything else, Rana is one email away.",
    next: ["What did Rana design at noon?", "How can I contact Rana?"],
  },
  {
    id: "impact",
    words: [/\bresults?\b/, /\bimpact\b/, /\bmetrics?\b/, /\baht\b/, /\bhandling time\b/, /\boutcome\b/, /\bnumbers?\b/, /\bchanged after\b/, /\bsuccess\b/, /\breduc/, /\bcosts?\b/, /\bsav(e|ed|ings)\b/],
    answer:
      
      "She only puts numbers on what she can defend. On Pulse, average handling time was 20% lower in the first 6 months, with no other workflow changes. Echo is still in development and the AI Analyst is internal, so they don't get a number until there's an honest one.",
    link: PULSE,
    next: ["What decisions did she make on Pulse?", "How does she do research?"],
  },
  {
    id: "decisions",
    words: [/\bdecisions?\b/, /\btrade-?offs?\b/, /\bcanned repl/, /\bvip\b/, /\bwhy did she\b/, /\bchoices?\b/],
    answer:
      
      "She designs for what people will actually do under pressure, not for an ideal user. That's why, on Pulse, she cut canned replies, which would have kept agents on old habits instead of trying the AI replies, and marked VIP customers with a calm crown badge rather than an alert that breaks the reply an agent is writing.",
    link: PULSE,
    next: ["What is behavioral design?", "What changed after Pulse launched?"],
  },
  {
    id: "hierarchy",
    words: [/\bhierarch/, /\bminimal/, /\bsaas\b/, /\bclutter/, /\bsimpl/, /\bdense\b/, /\binformation architecture\b/, /\bclean\b/, /\bcomplex/],
    answer:
      "Rana believes minimalism and a clear information hierarchy are everything, especially in SaaS, where people live in the same screens all day. If everything looks equally important, nothing is. On Pulse, the old side panel listed 20+ fields at the same weight, so the redesign made what agents need first impossible to miss.",
    link: { label: "See the before and after", to: "/work/pulse" },
    next: ["What makes a good product?", "What decisions did she make on Pulse?"],
  },
  {
    id: "pulse",
    words: [/\bpulse\b/, /\bsupport platform\b/, /\bagent (chat|workspace|inbox)\b/, /\bproud(est)?\b/, /\bbest (project|work)\b/, /\bdashboard\b/],
    answer:
      
      "Her starting belief on Pulse: agents shouldn't have to leave the chat to do their job. Research showed they hunted through other tools for information that was already on screen, just not findable, so she brought the context into one workspace. Pulse is noon's AI support platform, where she was the sole designer working with a PM, and handling time was 20% lower in its first 6 months.",
    link: PULSE,
    next: ["What changed after Pulse launched?", "What decisions did she make on Pulse?"],
  },
  {
    id: "analyst",
    words: [/\bai analyst\b/, /\banalyst\b/, /\banalytics\b/, /\bfour agents\b/, /\bapprov/, /\bcs bot\b/, /\bchat ?bots?\b/, /\bconversational\b/],
    answer:
      
      "Her view on AI products: people need to trust an answer before they act on it. So the AI Analyst feels like a familiar chat, but four agents (plan, query, themes, report) each wait for approval before they run. It's slower than a one-shot answer on purpose: you can stop a wrong plan before it becomes a confident-looking report.",
    link: ANALYST,
    next: ["How was it built?", "How does she use AI?"],
  },
  {
    id: "built",
    words: [/\bhow (was it|did she) (build|built|make|made|code)/, /\bvibe/, /\bbuilt\b/, /\bcode\b/, /\bcoding\b/, /\bprototyp/, /\bdevelop(er)?\b/],
    answer:
      
      "She thinks the fastest way to align a team is something they can click, not a static mockup. On Pulse she brought in coded prototypes built with Cursor and Claude, which sped up alignment with stakeholders and handoff to developers, and the AI Analyst went from idea to working code in about a week.",
    link: ANALYST,
    next: ["How does she use AI?", "What tools does she use?"],
  },
  {
    id: "echo",
    words: [/\becho\b/, /\bcrm\b/, /\bzoho\b/, /\bticket/, /\bprogressive disclosure\b/],
    answer:
      
      "She'd rather fix the flow than polish the wrong one. Echo's ticket form, for noon's new CRM, failed twice: a scroll rail confused agents and a numbered stepper broke because fields change by department. Progressive disclosure worked: agents fill tickets while the customer is still talking, so the form asks for two fields first and shows the rest after.",
    link: ECHO,
    next: ["How does she do research?", "What did Rana design at noon?"],
  },
  {
    id: "accessibility",
    words: [/\baccessib/, /\bwcag\b/, /\bcontrast\b/, /\ba11y\b/],
    answer:
      
      "For tools people use all day, comfort is a feature. On Pulse, agents work long shifts, so she tested several text and background colour pairs before choosing the final palette, and the final colours pass WCAG 2 AA contrast.",
    link: PULSE,
    next: ["What decisions did she make on Pulse?", "How does she do research?"],
  },
  {
    id: "behavioral",
    words: [/\bbehavio(u)?ral\b/, /\bpsychology\b/, /\bgamif/, /\bhabits?\b/, /\bnudge/, /\bengagement\b/],
    answer:
      
      "To Rana, behavioral design means designing for what people actually do, not what they say they'll do. On Pulse that meant removing canned replies so agents would build a new habit with AI replies. She also has a Gamification certificate from the University of Pennsylvania (Coursera), 2024.",
    link: PULSE,
    next: ["What decisions did she make on Pulse?", "What is her background?"],
  },
  {
    id: "ai",
    words: [/\bai\b/, /\bllms?\b/, /\bclaude\b/, /\bgpt\b/, /\bartificial intelligence\b/, /\bmachine learning\b/, /\bcursor\b/, /\bfuture of\b/, /\bchang(e|es|ing) (product )?design\b/],
    answer:
      "Rana thinks AI is changing product design most through speed: prototyping in real code is now fast enough to test ideas in days, and adding motion and microinteractions is much easier than it used to be. She works on both sides of it: she designs AI products (AI replies and summaries in Pulse, the AI Analyst) and designs with AI, using Claude and Cursor to benchmark and prototype.",
    link: ANALYST,
    next: ["How does the AI Analyst work?", "What did Rana design at noon?"],
  },
  {
    id: "good-product",
    words: [/\bgood (product|design|designer|ux)\b/, /\bphilosoph/, /\bwhat makes\b/, /\bbelieve\b/, /\bprinciples?\b/, /\bdesign systems?\b/, /\bconsisten/, /\bcraft\b/, /\bvalues?\b/],
    answer:
      "For Rana, the essence of a product is what it does and how it makes people feel. She goes flow by flow: what task is someone trying to get done here, then a logical, intuitive path for it, then making it enjoyable, even fun. What holds it all together is consistency, so a design system is her starting point on every screen.",
    next: ["What is her design process?", "How does she use AI?"],
  },
  {
    id: "process",
    words: [/\bprocess\b/, /\bhow does she (work|design|approach|start)\b/, /\bworkflow\b/, /\bapproach\b/, /\bmethod/, /\bwhere does she start\b/, /\bsteps\b/],
    answer:
      "It depends on the size of the task, but for a new product she starts with the problem statement and the personas, then tries products that do the same job, benchmarks them and gathers visual inspiration in Figma. Next come user flows and a sitemap for the agreed MVP features, then wireframes and iterations to final screens, visual polish and microinteractions. Once the MVP is out, it's back and forth between user research, iterations and product discussions.",
    next: ["What makes a good product?", "How does she do research?"],
  },
  {
    id: "research",
    words: [/\bresearch\b/, /\binterviews?\b/, /\busers?\b/, /\bfocus groups?\b/, /\bdovetail\b/, /\bdiscovery\b/],
    answer:
      
      "She trusts what people do more than what they say, so she watches the real work before designing. On Pulse that meant several rounds of interviews with agents and team leads, two focus groups (Arabic and English) and a team lead workflow session, synthesised in Dovetail. One finding shaped everything: what agents hunted for in other tools was already on screen, just not findable.",
    link: PULSE,
    next: ["What decisions did she make on Pulse?", "What tools does she use?"],
  },
  {
    id: "hardest",
    words: [/\bhard(est)?\b/, /\bchalleng/, /\bfail/, /\bmistake/, /\bwent wrong\b/, /\bweakness/, /\blearn(ed|t)?\b/],
    answer:
      
      "Echo's ticket form taught her the most: the first two versions didn't work for agents, and the case study says so openly. The fix came from watching the real task: agents start filling in a ticket while the customer is still talking, so the final form asks for two fields first and shows the rest after.",
    link: ECHO,
    next: ["How does she do research?", "What is behavioral design?"],
  },
  {
    id: "handcrafted",
    words: [/\bhandcraft/, /\bart\b/, /\bdraw/, /\billustrat/, /\bpaint/, /\bkemet\b/, /\bcolor wheel\b/, /\bqueen\b/, /\bhobby|hobbies\b/],
    answer:
      "Before screens, there was paper: an ink icon collage, a 3D colour wheel cut and layered by hand, and Kemet, an encrypted map of Egypt decoded by a film sheet. They're on the Handcrafted page.",
    link: { label: "See the pieces", to: "/handcrafted" },
    next: ["What did Rana design at noon?", "Who is Rana?"],
  },
  {
    id: "education",
    words: [/\beducation\b/, /\bstud(y|ied)\b/, /\buniversity\b/, /\bdegree\b/, /\bauc\b/, /\bcertificat/, /\bcollege\b/],
    answer:
      "She has a BA in Communication and Interactive Design from The American University in Cairo (2018 to 2023), and a Gamification certificate from the University of Pennsylvania on Coursera (2024).",
    next: ["What is her experience?", "What is behavioral design?"],
  },
  {
    id: "experience",
    words: [/\bexperience\b/, /\byears?\b/, /\bcareer\b/, /\bcv\b/, /\bresume\b/, /\bfawry\b/, /\bpromolinks\b/, /\bprevious\b/, /\bseniority\b/, /\blevel\b/],
    answer:
      "About 3 years, all in Cairo: noon since Jan 2025 (Product Designer II since Jun 2026), Fawry in 2024, where she redesigned the Fawry Card and co-created design system components, and Promolinks in 2023.",
    next: ["What did Rana design at noon?", "Where did she study?"],
  },
  {
    id: "tools",
    words: [/\btools?\b/, /\bskills?\b/, /\bfigma\b/, /\bstack\b/, /\bsoftware\b/, /\breact\b/],
    answer:
      "Research in Dovetail, design in Figma, build with Cursor, Claude, React, Tailwind CSS and shadcn/ui, ship with GitHub. Plus Illustrator and Photoshop for visuals.",
    next: ["How was it built?", "How does she do research?"],
  },
  {
    id: "team",
    words: [/\bteam\b/, /\bcollaborat/, /\bstakeholders?\b/, /\bpm\b/, /\bproduct manager\b/, /\bwork with\b/, /\bengineer/, /\bdevelopers\b/],
    answer:
      
      "She thinks the best decisions happen when design, product and engineering trade things off together, early. As the only designer in noon's customer support tech squad, she worked with a PM and engineering to shape scope and trade-offs across two Pulse releases.",
    next: ["What decisions did she make on Pulse?", "What did Rana design at noon?"],
  },
  {
    id: "why",
    words: [/\bwhy (should|would) (we|i|you)\b/, /\bwhy rana\b/, /\bstrengths?\b/, /\bdifferent\b/, /\bstand out\b/, /\bunique\b/],
    answer:
      
      "She connects the why to the what: each decision in her case studies starts from a behaviour she observed, and she can build what she designs. The evidence is on the site: Pulse shipped with a measurable outcome, and the AI Analyst went from idea to working code in about a week.",
    link: PULSE,
    next: ["What changed after Pulse launched?", "How does the AI Analyst work?"],
  },
  {
    id: "hire",
    words: [/\bhir(e|ing)\b/, /\bavailab/, /\bopen to\b/, /\blooking for\b/, /\bjob\b/, /\bopportunit/, /\brelocat/, /\bvisa\b/, /\bremote\b/, /\bstart date\b/, /\bnotice\b/],
    answer:
      "Rana is open to full-time product design roles. For timing, location or anything specific to your team, she'd rather hear it from you directly.",
    link: MAIL,
    next: ["What did Rana design at noon?", "How can I contact Rana?"],
  },
  {
    id: "salary",
    words: [/\bsalary\b/, /\bpay\b/, /\bcompensation\b/, /\brate\b/, /\bhow much\b/],
    answer: "That one is a conversation for Rana herself, not for a ball on her website.",
    link: MAIL,
    next: ["What did Rana design at noon?", "How can I contact Rana?"],
  },
  {
    id: "contact",
    words: [/\bcontact\b/, /\bemail\b/, /\breach\b/, /\blinkedin\b/, /\btalk to\b/, /\bcall\b/, /\bmeet\b/, /\bphone\b/],
    answer: `The best way is email: ${EMAIL}. She's on LinkedIn too, and a real conversation beats anything I can tell you.`,
    link: MAIL,
    next: ["What did Rana design at noon?", "How does the AI Analyst work?"],
  },
  {
    id: "noon",
    words: [/\bnoon\b/, /\bdesign(ed)? at\b/, /\bcurrent (job|role|work)\b/, /\bwhat does she do\b/, /\bprojects?\b/, /\bportfolio\b/, /\bwork(ed)? on\b/],
    answer:
      
      "At noon she's the only designer in the customer support tech squad, so she owns problems end to end, from research to coded prototypes. Her work there spans an AI support platform agents use daily (Pulse), an AI analytics assistant and a new internal CRM (Echo).",
    link: PULSE,
    next: ["What changed after Pulse launched?", "How does the AI Analyst work?"],
  },
  {
    id: "about",
    words: [/\bwho('?s| is) rana\b/, /\babout (rana|her)\b/, /\btell me about\b/, /\bintroduce\b/, /\bbackground\b/, /\bsummary\b/],
    answer:
      "Rana is a Product Designer II at noon in Cairo, with 3+ years across e-commerce and fintech. She designs AI-assisted workflows and ships coded prototypes, with research and behavioral design behind every decision.",
    next: ["What did Rana design at noon?", "How does she use AI?"],
  },
  {
    id: "offtopic",
    words: [/\bweather\b/, /\bjoke\b/, /\bsing\b/, /\bpoem\b/, /\brecipe\b/, /\bfootball\b|\bsoccer\b/, /\bmovie\b/, /\bmeaning of life\b/, /\bfavou?rite (food|color|colour)\b/],
    answer: "Ha, I'm a one-topic ball: Rana's work. Try me on Pulse, the AI Analyst or how she does research.",
    next: ["What did Rana design at noon?", "How does the AI Analyst work?"],
  },
  {
    id: "hello",
    words: [/^(hi|hey+|hello|hiya|yo|salam|good (morning|afternoon|evening))\b/],
    answer: "heyy! Ask me anything about Rana's work, or tap one of the questions below.",
    next: STARTERS.slice(0, 2),
  },
  {
    id: "thanks",
    words: [/\b(thanks|thank you|thx|cool|great|nice|awesome|perfect)\b/],
    answer: "Anytime. If you'd like to talk to the real Rana, she's one email away.",
    link: MAIL,
  },
  {
    id: "bye",
    words: [/\b(bye|goodbye|see you|later|cya)\b/],
    answer: "Bye! I'll be here, rolling around.",
  },
];

export const UNKNOWN = "I don't know that one, and I'd rather not guess. Ask Rana directly on LinkedIn.";
export const ERROR = `Something went wrong on my side. You can still reach Rana at ${EMAIL}.`;

// pick the topic whose words match best; ties go to the earlier, more specific topic
export function findTopic(question: string): Topic | null {
  const q = question.toLowerCase().replace(/[’']/g, "'").trim();
  let best: Topic | null = null;
  let bestScore = 0;
  for (const topic of TOPICS) {
    const score = topic.words.reduce((n, re) => n + (re.test(q) ? 1 : 0), 0);
    if (score > bestScore) (best = topic), (bestScore = score);
  }
  return best;
}
