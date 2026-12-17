// What Poky knows. Every answer comes from Rana_Profile_Facts.md (the portfolio's single source of
// truth): no invented metrics, "3+ years" only with Promolinks counted, no internal noon names,
// never "actively interviewing". Home answers stay short. Each topic has words that point to it,
// an optional link into the site and two follow-up questions.

export const EMAIL = "ranaebrahim@aucegypt.edu";
export const LINKEDIN = "https://www.linkedin.com/in/rana-ebrahimm/";

export type PokyLink = { label: string; to: string; external?: boolean };
export type Topic = { id: string; words: RegExp[]; answer: string; link?: PokyLink; next?: string[] };

const PULSE: PokyLink = { label: "Read the Pulse case study", to: "/work/pulse" };
const ANALYST: PokyLink = { label: "See the AI Analyst", to: "/work/analyst" };
const ECHO: PokyLink = { label: "Read the Echo case study", to: "/work/echo" };
const MAIL: PokyLink = { label: `Email Rana`, to: `mailto:${EMAIL}`, external: true };

export const STARTERS = ["Who is Rana?", "How does she work?", "What's her process?"];

// Poky's opening questions follow the page you're on (each routes to a topic below; tested):
// Home = who she is, how she works, process, how she thinks. Case studies = that project.
export const PAGE_STARTERS = {
  home: ["Who is Rana?", "How does she work?", "What's her process?", "How does she think?"],
  handcrafted: ["What is Handcrafted?", "Who is Poky?", "What's her design process?"],
  pulse: ["What was a key design decision?", "How did Rana research Pulse?", "What changed after launch?"],
  analyst: ["How does the AI Analyst work?", "How was it built?", "How does Rana use AI?"],
  echo: ["Why did Echo fail twice?", "How does Rana design for SaaS?", "What makes a good product?"],
};

export const TOPICS: Topic[] = [
  {
    id: "who-poky",
    words: [/\bwho('?s| is| are)? (poky|you)\b/, /\bwhat('?s| is| are) (poky|you)\b/, /\bare you (an? )?(ai|bot|real|human|rana)\b/],
    answer: "I'm Poky — I live on this site and I only talk about Rana's work. If I don't know it, I'll say so.",
    next: ["Who is Rana?", "How can I contact Rana?"],
  },
  {
    id: "impact",
    words: [/\bresults?\b/, /\bimpact\b/, /\bmetrics?\b/, /\baht\b/, /\bhandling time\b/, /\boutcome\b/, /\bnumbers?\b/, /\bchanged after\b/, /\bsuccess\b/, /\breduc/, /\bcosts?\b/, /\bsav(e|ed|ings)\b/],
    answer:
      
      "She only quotes numbers she can stand behind. On Pulse, handling time dropped 20% in the first six months, with nothing else changing in the workflow. Echo's still in development, and the AI Analyst is internal — those don't get a number until there's an honest one.",
    link: PULSE,
    next: ["What decisions did she make on Pulse?", "How does she do research?"],
  },
  {
    id: "decisions",
    words: [/\bdecisions?\b/, /\btrade-?offs?\b/, /\bcanned repl/, /\bvip\b/, /\bwhy did she\b/, /\bchoices?\b/],
    answer:
      
      "She designs for what people will actually do under pressure. On Pulse that meant cutting canned replies — they would've kept agents on old habits — and a quiet crown for VIP customers instead of an alert that breaks the reply someone's writing.",
    link: PULSE,
    next: ["What is behavioral design?", "What changed after Pulse launched?"],
  },
  {
    id: "hierarchy",
    words: [/\bhierarch/, /\bminimal/, /\bsaas\b/, /\bclutter/, /\bsimpl/, /\bdense\b/, /\binformation architecture\b/, /\bclean\b/, /\bcomplex/],
    answer:
      "If everything looks equally important, nothing is — especially in SaaS, where people live in the same screens all day. On Pulse the old side panel had 20+ fields at the same weight. She made what agents need first impossible to miss.",
    link: { label: "See the before and after", to: "/work/pulse" },
    next: ["What makes a good product?", "What decisions did she make on Pulse?"],
  },
  {
    id: "pulse",
    words: [/\bpulse\b/, /\bsupport platform\b/, /\bagent (chat|workspace|inbox)\b/, /\bproud(est)?\b/, /\bbest (project|work)\b/, /\bdashboard\b/],
    answer:
      
      "Pulse is noon's AI support platform. She was the only designer, working with a PM. The idea was simple: agents shouldn't have to leave the chat to do their job. Handling time dropped 20% in the first six months.",
    link: PULSE,
    next: ["What changed after Pulse launched?", "What decisions did she make on Pulse?"],
  },
  {
    id: "analyst",
    words: [/\bai analyst\b/, /\banalyst\b/, /\banalytics\b/, /\bfour agents\b/, /\bapprov/, /\bcs bot\b/, /\bchat ?bots?\b/, /\bconversational\b/],
    answer:
      
      "People need to trust an answer before they act on it. The AI Analyst looks like a normal chat, but four agents — plan, query, themes, report — each wait for a yes before they run. Slower on purpose: you can stop a bad plan before it turns into a confident-looking report.",
    link: ANALYST,
    next: ["How was it built?", "How does she use AI?"],
  },
  {
    id: "built",
    words: [/\bhow (was it|did she) (build|built|make|made|code)/, /\bvibe/, /\bbuilt\b/, /\bcode\b/, /\bcoding\b/, /\bprototyp/, /\bdevelop(er)?\b/],
    answer:
      
      "She thinks a clickable prototype aligns a team faster than a static mockup. On Pulse she built those in Cursor and Claude; the AI Analyst went from idea to working code in about a week.",
    link: ANALYST,
    next: ["How does she use AI?", "What tools does she use?"],
  },
  {
    id: "echo",
    words: [/\becho\b/, /\bcrm\b/, /\bzoho\b/, /\bticket/, /\bprogressive disclosure\b/],
    answer:
      
      "Echo's ticket form failed twice — she'd rather fix the flow than polish the wrong one. What worked: two fields first, the rest after, because agents start filling a ticket while the customer's still talking.",
    link: ECHO,
    next: ["How does she do research?", "What did Rana design at noon?"],
  },
  {
    id: "accessibility",
    words: [/\baccessib/, /\bwcag\b/, /\bcontrast\b/, /\ba11y\b/],
    answer:
      
      "Agents sit in Pulse for whole shifts, so comfort is a feature. She tested a few text and background pairs; the final colours pass WCAG AA.",
    link: PULSE,
    next: ["What decisions did she make on Pulse?", "How does she do research?"],
  },
  {
    id: "behavioral",
    words: [/\bbehavio(u)?ral\b/, /\bpsychology\b/, /\bgamif/, /\bhabits?\b/, /\bnudge/, /\bengagement\b/],
    answer:
      
      "Behavioral design, for her, is designing for what people actually do — not what they say they'll do. On Pulse she pulled canned replies so agents would build a habit with AI replies. She also has a Gamification certificate from Penn, through Coursera, 2024.",
    link: PULSE,
    next: ["What decisions did she make on Pulse?", "What is her background?"],
  },
  {
    id: "ai",
    words: [/\bai\b/, /\bllms?\b/, /\bclaude\b/, /\bgpt\b/, /\bartificial intelligence\b/, /\bmachine learning\b/, /\bcursor\b/, /\bfuture of\b/, /\bchang(e|es|ing) (product )?design\b/],
    answer:
      "For her, AI's biggest shift is speed: she can prototype in real code in days. She works both sides — designing AI products, like Pulse's replies and the Analyst, and designing with Claude and Cursor.",
    link: ANALYST,
    next: ["How does the AI Analyst work?", "What did Rana design at noon?"],
  },
  {
    id: "good-product",
    words: [/\bgood (product|design|designer|ux)\b/, /\bphilosoph/, /\bwhat makes\b/, /\bbelieve\b/, /\bprinciples?\b/, /\bdesign systems?\b/, /\bconsisten/, /\bcraft\b/, /\bvalues?\b/, /\bideas?\b/, /\bhow does she think\b/, /\bthink about\b/],
    answer:
      "She designs for what people actually do under pressure, not the perfect user in a slide. Get the task right, make the path obvious, then make it feel good. A design system is how she keeps that consistent.",
    next: ["What's her process?", "How does she work?"],
  },
  {
    id: "process",
    words: [/\bprocess\b/, /\bhow does she (design|approach|start)\b/, /\bworkflow\b/, /\bapproach\b/, /\bmethod/, /\bwhere does she start\b/, /\bsteps\b/],
    answer:
      "She starts with the problem and the people. Then she looks at how others do it, maps the flow, and iterates in wireframes before it looks finished. After it ships, she's back talking to users.",
    next: ["How does she work?", "How does she think?"],
  },
  {
    id: "research",
    words: [/\bresearch\b/, /\binterviews?\b/, /\busers?\b/, /\bfocus groups?\b/, /\bdovetail\b/, /\bdiscovery\b/],
    answer:
      
      "She trusts what people do more than what they say, so she watches the real work first. On Pulse: interviews, two focus groups in Arabic and English, a team-lead session, all in Dovetail. The finding that stuck: what agents hunted for in other tools was already on screen — just not findable.",
    link: PULSE,
    next: ["What decisions did she make on Pulse?", "What tools does she use?"],
  },
  {
    id: "hardest",
    words: [/\bhard(est)?\b/, /\bchalleng/, /\bfail/, /\bmistake/, /\bwent wrong\b/, /\bweakness/, /\blearn(ed|t)?\b/],
    answer:
      
      "Echo taught her the most. The first two versions didn't work, and the case study says so. The fix came from watching the real task: two fields first, the rest after.",
    link: ECHO,
    next: ["How does she do research?", "What is behavioral design?"],
  },
  {
    id: "handcrafted",
    words: [/\bhandcraft/, /\bart\b/, /\bdraw/, /\billustrat/, /\bpaint/, /\bkemet\b/, /\bcolor wheel\b/, /\bqueen\b/, /\bhobby|hobbies\b/],
    answer:
      "Before screens, she worked on paper — an ink collage, a hand-cut colour wheel, and Kemet, a map of Egypt you decode with a film sheet. They're on Handcrafted.",
    link: { label: "See the pieces", to: "/handcrafted" },
    next: ["What did Rana design at noon?", "Who is Rana?"],
  },
  {
    id: "education",
    words: [/\beducation\b/, /\bstud(y|ied)\b/, /\buniversity\b/, /\bdegree\b/, /\bauc\b/, /\bcertificat/, /\bcollege\b/],
    answer:
      "BA in Communication and Interactive Design from AUC, 2018 to 2023. Gamification from the University of Pennsylvania, through Coursera, 2024.",
    next: ["What is her experience?", "What is behavioral design?"],
  },
  {
    id: "experience",
    words: [/\bexperience\b/, /\byears?\b/, /\bcareer\b/, /\bcv\b/, /\bresume\b/, /\bfawry\b/, /\bpromolinks\b/, /\bprevious\b/, /\bseniority\b/, /\blevel\b/],
    answer:
      "About three years, all in Cairo. Noon since January 2025 — Product Designer II since June 2026. Before that, Fawry in 2024 and Promolinks in 2023.",
    next: ["What did Rana design at noon?", "Where did she study?"],
  },
  {
    id: "how-work",
    words: [/\bhow does she work\b/, /\bhow (do )?you work\b/, /\bhow i work\b/, /\bday[- ]to[- ]day\b/, /\btools?\b/, /\bskills?\b/, /\bfigma\b/, /\bstack\b/, /\bsoftware\b/, /\breact\b/],
    answer: "Same loop every time: research in Dovetail, design in Figma, then she builds it with Claude and Cursor and ships on GitHub.",
    next: ["What's her process?", "Who is Rana?"],
  },
  {
    id: "team",
    words: [/\bteam\b/, /\bcollaborat/, /\bstakeholders?\b/, /\bpm\b/, /\bproduct manager\b/, /\bwork with\b/, /\bengineer/, /\bdevelopers\b/],
    answer:
      
      "She likes the trade-offs to happen early, with design, product and engineering in the same room. At noon she's the only designer on the customer-support tech squad, so that's how Pulse got scoped — with a PM and engineering, across two releases.",
    next: ["What decisions did she make on Pulse?", "What did Rana design at noon?"],
  },
  {
    id: "why",
    words: [/\bwhy (should|would) (we|i|you)\b/, /\bwhy rana\b/, /\bstrengths?\b/, /\bdifferent\b/, /\bstand out\b/, /\bunique\b/],
    answer:
      
      "Each decision in her case studies starts from something she watched people do, and she can build what she designs. Pulse shipped with a real outcome; the AI Analyst went from idea to working code in about a week.",
    link: PULSE,
    next: ["What changed after Pulse launched?", "How does the AI Analyst work?"],
  },
  {
    id: "hire",
    words: [/\bhir(e|ing)\b/, /\bavailab/, /\bopen to\b/, /\blooking for\b/, /\bjob\b/, /\bopportunit/, /\brelocat/, /\bvisa\b/, /\bremote\b/, /\bstart date\b/, /\bnotice\b/],
    answer:
      "She's open to full-time product design roles. Timing, location, your team — better to ask her directly.",
    link: MAIL,
    next: ["What did Rana design at noon?", "How can I contact Rana?"],
  },
  {
    id: "salary",
    words: [/\bsalary\b/, /\bpay\b/, /\bcompensation\b/, /\brate\b/, /\bhow much\b/],
    answer: "That's one for Rana, not for me.",
    link: MAIL,
    next: ["What did Rana design at noon?", "How can I contact Rana?"],
  },
  {
    id: "contact",
    words: [/\bcontact\b/, /\bemail\b/, /\breach\b/, /\blinkedin\b/, /\btalk to\b/, /\bcall\b/, /\bmeet\b/, /\bphone\b/],
    answer: `Email is best: ${EMAIL}. She's on LinkedIn too — a real conversation beats anything I can tell you.`,
    link: MAIL,
    next: ["What did Rana design at noon?", "How does the AI Analyst work?"],
  },
  {
    id: "noon",
    words: [/\bnoon\b/, /\bdesign(ed)? at\b/, /\bcurrent (job|role|work)\b/, /\bwhat does she do\b/, /\bprojects?\b/, /\bportfolio\b/, /\bwork(ed)? on\b/],
    answer:
      
      "At noon she's the only designer on the customer-support tech squad, so she owns problems end to end. Pulse is the agent platform, then there's an AI analytics assistant, and Echo — a new internal CRM.",
    link: PULSE,
    next: ["What changed after Pulse launched?", "How does the AI Analyst work?"],
  },
  {
    id: "about",
    words: [/\bwho('?s| is) rana\b/, /\babout (rana|her)\b/, /\btell me about\b/, /\bintroduce\b/, /\bbackground\b/, /\bsummary\b/],
    answer:
      "She's a Product Designer II at noon in Cairo. Three-plus years in e-commerce and fintech — she designs AI-assisted workflows and ships the prototypes in code.",
    next: ["How does she work?", "What's her process?"],
  },
  {
    id: "offtopic",
    words: [/\bweather\b/, /\bjoke\b/, /\bsing\b/, /\bpoem\b/, /\brecipe\b/, /\bfootball\b|\bsoccer\b/, /\bmovie\b/, /\bmeaning of life\b/, /\bfavou?rite (food|color|colour)\b/],
    answer: "That's outside what I know. Try me on Rana's work — Pulse, the AI Analyst, or how she researches.",
    next: ["What did Rana design at noon?", "How does the AI Analyst work?"],
  },
  {
    id: "hello",
    words: [/^(hi|hey+|hello|hiya|yo|salam|good (morning|afternoon|evening))\b/],
    answer: "Hi. Ask about Rana, or tap one of the questions.",
    next: STARTERS,
  },
  {
    id: "thanks",
    words: [/\b(thanks|thank you|thx|cool|great|nice|awesome|perfect)\b/],
    answer: "Glad that helped. If you want Rana herself, she's one email away.",
    link: MAIL,
  },
  {
    id: "bye",
    words: [/\b(bye|goodbye|see you|later|cya)\b/],
    answer: "See you.",
  },
];

export const UNKNOWN = "I don't actually know that. Better to ask Rana on LinkedIn than have me guess.";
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
