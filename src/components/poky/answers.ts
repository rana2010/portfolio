// What Poky knows. Every answer comes from Rana_Profile_Facts.md (the portfolio's single source of
// truth): no invented metrics, "3+ years" only with Promolinks counted, no internal noon names,
// never "actively interviewing". Home answers stay short. Each topic has words that point to it,
// an optional link into the site and two follow-up questions.

export const EMAIL = "ranaebrahim012@gmail.com";
export const LINKEDIN = "https://www.linkedin.com/in/rana-ebrahimm/";

export type PokyLink = { label: string; to: string; external?: boolean };
export type Topic = { id: string; words: RegExp[]; answer: string; link?: PokyLink; next?: string[] };

const PULSE: PokyLink = { label: "Read the Pulse case study", to: "/work/pulse" };
const ANALYST: PokyLink = { label: "See the CS Analytics Bot", to: "/work/analyst" };
const ECHO: PokyLink = { label: "Read the Echo case study", to: "/work/echo" };
const MAIL: PokyLink = { label: `Email Rana`, to: `mailto:${EMAIL}`, external: true };

export const STARTERS = ["Who is Rana?", "How does she work?", "What's her process?"];

// Poky's opening questions follow the page you're on (each routes to a topic below; tested):
// Home = who she is, how she works, process, how she thinks. Handcrafted = why the page exists and how each piece
// was made. Case studies = that project.
export const PAGE_STARTERS = {
  home: ["Who is Rana?", "How does she work?", "What's her process?", "How does she think?"],
  handcrafted: ["Why is Handcrafted here?", "How did she make Queen Falling?", "How did she make the color wheel?", "How does Kemet work?"],
  pulse: ["Why did she cut canned replies?", "Why a crown instead of a VIP alert?", "What did research find?", "What changed after launch?"],
  analyst: ["Why Cursor, not Figma?", "When is AI the right tool?", "How does Rana use AI?", "Why does each step wait?"],
  echo: ["What is Echo?", "Why build its own CRM?", "How did she research Echo?", "Why did the ticket form fail twice?"],
};

export const TOPICS: Topic[] = [
  {
    id: "by-hand",
    words: [/\bby hand\b/, /\bstill\b.*\bhand/, /\bhand ?made\b/, /\bai\b.*\b(creativ|concept|real life)/, /\bwhy\b.*\bhandcraft/],
    answer:
      "Now that AI can make a screen in seconds, she values the part it can't do for her: an idea that starts from a concept or from real life. Handcrafted is where she keeps a few of those, made on paper.",
    link: { label: "See the pieces", to: "/handcrafted" },
    next: ["How did she make Queen Falling?", "How does Kemet work?"],
  },
  // the pieces: only what the Handcrafted page says about each (idea, tools, year). Listed before "handcrafted"
  // so a question naming a piece lands here
  {
    id: "piece-queen",
    words: [/\bqueen\b/, /\bkingdom\b/, /\bcollage\b/],
    answer:
      "Queen Falling is an icon collage from 2019, inspired by a line from Kingdom Fall by Claire Wyndham: a queen in profile, filled with small drawn icons. Made with ink pen, paper and tracing paper.",
    link: { label: "See the pieces", to: "/handcrafted" },
    next: ["How did she make the color wheel?", "How does Kemet work?"],
  },
  {
    id: "piece-wheel",
    words: [/\bcolou?r wheel\b/, /\bwheel\b/, /\bdiamonds?\b/],
    answer:
      "The 3D Color Wheel is hand-painted paper diamonds, cut and layered from dark edges toward a bright center, so it reads as a starburst. Acrylic paint on Bristol paper, 2019.",
    link: { label: "See the pieces", to: "/handcrafted" },
    next: ["How does Kemet work?", "Why is Handcrafted here?"],
  },
  {
    id: "piece-kemet",
    words: [/\bkemet\b/, /\bfilm\b/, /\bmap of egypt\b/, /\bdecod/, /\bblack land\b/],
    answer:
      "Kemet, “the Black Land”, is an old name for Egypt. The piece is an encrypted map of Egypt: lay the polka-dot film sheet over it and the Nile appears. Ink pen on paper, 2019.",
    link: { label: "See the pieces", to: "/handcrafted" },
    next: ["How did she make Queen Falling?", "Why is Handcrafted here?"],
  },
  {
    id: "zoho",
    words: [/\bwhy\b.*\b(replace|replacing|leave|leaving|drop)\b.*\bzoho\b/, /\bwhy\b.*\bzoho\b/, /\bwhy\b.*\b(build|make)\b.*\b(echo|crm)\b/],
    answer: "noon wanted a CRM built around its own support agents and how they work, instead of a general tool. Agents already knew Zoho, so the new ticket form had to be easy to pick up mid-call.",
    link: ECHO,
    next: ["How did she research Echo?", "Why did the ticket form fail twice?"],
  },
  {
    id: "echo-research",
    words: [/\bresearch(ed)?\b.*\becho\b/, /\bhow did (she|rana) research echo\b/, /\bshadow/, /\bwatch(ed|ing)? agents\b/],
    answer:
      "She shadowed agents in Zoho. They listen, filter and type at the same time, and they start the ticket while the customer is still talking. That's the flow they use most, so that's where the design time went.",
    link: ECHO,
    next: ["Why did the ticket form fail twice?", "Why build its own CRM?"],
  },
  {
    id: "echo-about",
    words: [/\bwhat('?s| is) echo\b/, /\babout echo\b/, /\bnew crm\b/],
    answer:
      "Echo is the CRM noon set out to build to replace Zoho, and Rana designed it from scratch. This page is about its ticket form, which agents fill in while the customer is still on the line.",
    link: ECHO,
    next: ["How did she research Echo?", "Why did the ticket form fail twice?"],
  },
  {
    id: "cursor-figma",
    words: [/\bcursor\b.*\bfigma\b/, /\bfigma\b.*\bcursor\b/, /\bwhy cursor\b/, /\b(not|instead of|skip(ped)?) figma\b/],
    answer:
      "The CS Analytics Bot was a small, one-week tool built on a chat pattern people already know, so there wasn't much to explore screen by screen. She went straight to code with Cursor: for a small project with few details, that gets a working version in people's hands fastest.",
    link: ANALYST,
    next: ["When is AI the right tool?", "How does Rana use AI?"],
  },
  {
    id: "ai-tradeoff",
    words: [/\bwhen\b.*\bai\b/, /\bright tool\b/, /\bmaint(ain|enance)/, /\bupkeep\b/, /\bai\b.*\b(downside|trade-?off|cost)s?\b/, /\b(downside|trade-?off|cost)s?\b.*\bai\b/, /\bworth it\b/],
    answer:
      "When the project is small and the details are few. Building with AI gives a fast first version, but it costs more later: maintenance is harder, and small edits can take a lot of time. Fast to start, with upkeep to pay for.",
    link: ANALYST,
    next: ["Why Cursor, not Figma?", "How does Rana use AI?"],
  },
  {
    id: "checkpoints",
    words: [/\bwaits?\b/, /\bcheckpoints?\b/, /\bapprov/, /\bcancel/, /\beach step\b/],
    answer:
      "So a bad plan never turns into a report. In the CS Analytics Bot you see the plan before any data is pulled, and you can approve it or cancel it at every step. It's slower than a one-shot answer, in exchange for control over what you get.",
    link: ANALYST,
    next: ["How was it built?", "What is the CS Analytics Bot?"],
  },
  {
    id: "canned",
    words: [/\bcanned\b/, /\bsaved repl/, /\bnotebooks?\b/, /\bcut (the )?(a )?must\b/, /\bcut canned\b/],
    answer:
      "Two reasons. The team first made the chat readable enough that agents stopped needing other tools, because history and context were already there. And the goal was AI adoption: canned replies would let agents fall back on old habits instead of learning the AI drafts.",
    link: PULSE,
    next: ["Why a crown instead of a VIP alert?", "What did research find?"],
  },
  {
    id: "vip",
    words: [/\bvip\b/, /\bcrown\b/, /\balert\b/, /\bbuzz/],
    answer:
      "A stakeholder suggested a buzzing alert for VIP customers. Rana chose a crown on the chat instead: agents juggle several chats, and a buzz would interrupt the reply they're writing and add stress. A VIP chat that drifts close to breaching its SLA moves back to the top of the list.",
    link: PULSE,
    next: ["Why did she cut canned replies?", "What changed for team leads?"],
  },
  {
    id: "dashboard",
    words: [/\bdashboard\b/, /\bteam leads?\b/, /\bbreach/, /\bv2\b/, /\bsla\b/, /\breal[- ]time\b/],
    answer:
      "Team leads couldn't see where breaches came from in real time. v1 shipped live counts, a breach banner, and chats and agents tables. CSAT, closed chats and concurrency were cut, because none helped act on that screen. v2 adds View, Assign and Message Agent on the alert; it's proposed and not built, held back by engineering constraints.",
    link: { label: "Try the proposed v2", to: "/work/pulse" },
    next: ["What did research find?", "What changed after launch?"],
  },
  {
    id: "gamification",
    words: [/\bgamif/, /\bleaderboards?\b/, /\bbadges?\b/],
    answer:
      "On Pulse, gamification was a Won't (for now): it was an early MVP, and the PM agreed it could come onto the roadmap later. It's a real interest of hers: she has a Gamification certificate from the University of Pennsylvania, through Coursera, 2024.",
    link: PULSE,
    next: ["What is behavioral design?", "Why did she cut canned replies?"],
  },
  {
    id: "who-poky",
    words: [/\bwho('?s| is| are)? (poky|you)\b/, /\bwhat('?s| is| are) (poky|you)\b/, /\bare you (an? )?(ai|bot|real|human|rana)\b/],
    answer: "I'm Poky. I live on this site and I only talk about Rana's work. If I don't know it, I'll say so.",
    next: ["Who is Rana?", "How can I contact Rana?"],
  },
  {
    id: "impact",
    words: [/\bresults?\b/, /\bimpact\b/, /\bmetrics?\b/, /\baht\b/, /\bhandling time\b/, /\boutcome\b/, /\bnumbers?\b/, /\bchanged after\b/, /\bsuccess\b/, /\breduc/, /\bcosts?\b/, /\bsav(e|ed|ings)\b/],
    answer:
      
      "On Pulse, average handling time dropped 20% in the first six months after agents onboarded, with no other workflow changes. The CS Analytics Bot is used by leadership and the CS team, but it has no measured number.",
    link: PULSE,
    next: ["What decisions did she make on Pulse?", "How does she do research?"],
  },
  {
    id: "decisions",
    words: [/\bdecisions?\b/, /\btrade-?offs?\b/, /\bwhy did she\b/, /\bchoices?\b/],
    answer:
      
      "On Pulse she cut canned replies so agents would use the AI drafts, and used a crown for VIP instead of an alert that would interrupt the reply they were writing.",
    link: PULSE,
    next: ["What is behavioral design?", "What changed after Pulse launched?"],
  },
  {
    id: "hierarchy",
    words: [/\bhierarch/, /\bminimal/, /\bsaas\b/, /\bclutter/, /\bsimpl/, /\bdense\b/, /\binformation architecture\b/, /\bclean\b/, /\bcomplex/],
    answer:
      "On Pulse the old side panel had 20+ fields at the same size. VIP looked like everything else. She grouped the panel so agents could find history and status without leaving the chat.",
    link: { label: "See the before and after", to: "/work/pulse" },
    next: ["What makes a good product?", "What decisions did she make on Pulse?"],
  },
  {
    id: "pulse",
    words: [/\bpulse\b/, /\bsupport platform\b/, /\bagent (chat|workspace|inbox)\b/, /\bproud(est)?\b/, /\bbest (project|work)\b/],
    answer:
      
      "Pulse is noon's internal support platform: the agent workspace and a live dashboard for team leads. She was the solo product designer, with a PM and engineering. Agents kept leaving the chat for other tools; now context, history and AI replies sit in the chat. Average handling time dropped 20% in the first six months.",
    link: PULSE,
    next: ["What changed after Pulse launched?", "What decisions did she make on Pulse?"],
  },
  {
    id: "analyst",
    words: [/\bai analyst\b/, /\banalyst\b/, /\banalytics\b/, /\bcs analytics bot\b/, /\bfour (agents|steps)\b/, /\bcs bot\b/, /\bchat ?bots?\b/, /\bconversational\b/, /\bhow does it work\b/, /\bwho uses\b/],
    answer:
      
      "The CS Analytics Bot is a chat that leadership and the CS team use to investigate problems in customer support. They ask in plain language, and four steps run in order: plan, query, themes, report. Each one waits for them to approve it or cancel it, so a bad plan never turns into a report. Reports are saved to history, and the chat stays open for follow-up questions.",
    link: ANALYST,
    next: ["How was it built?", "How does she use AI?"],
  },
  {
    id: "built",
    words: [/\bhow (was it|did she) (build|built|make|made|code)/, /\bvibe/, /\bbuilt\b/, /\bcode\b/, /\bcoding\b/, /\bprototyp/, /\bdevelop(er)?\b/],
    answer:
      
      "She benchmarked AI chat tools like Notion and Claude, so it would feel familiar, then designed and built the CS Analytics Bot in code with Cursor. One week, from idea to a tool the CS team uses.",
    link: ANALYST,
    next: ["How does she use AI?", "What tools does she use?"],
  },
  {
    id: "echo",
    words: [/\becho\b/, /\bcrm\b/, /\bzoho\b/, /\bticket/, /\bprogressive disclosure\b/, /\bfail(ed)? twice\b/, /\bstepper\b/, /\bscroll rail\b/],
    answer:
      "The ticket form failed twice. A long form with a scroll rail lost agents in testing, and a numbered stepper broke because the fields change with the department, so the steps moved. What worked: department and layout first, then only that ticket's fields. The cost is one extra click.",
    link: ECHO,
    next: ["Why build its own CRM?", "How did she research Echo?"],
  },
  {
    id: "accessibility",
    words: [/\baccessib/, /\bwcag\b/, /\bcontrast\b/, /\ba11y\b/],
    answer:
      
      "Agents sit in Pulse all day. She tried a few text and background pairs. Final colours pass WCAG AA.",
    link: PULSE,
    next: ["What decisions did she make on Pulse?", "How does she do research?"],
  },
  {
    id: "behavioral",
    words: [/\bbehavio(u)?ral\b/, /\bpsychology\b/, /\bgamif/, /\bhabits?\b/, /\bnudge/, /\bengagement\b/],
    answer:
      
      "On Pulse she cut canned replies so agents would use the AI drafts. VIP is a crown, not an alert. She has a Gamification certificate from Penn, through Coursera, 2024.",
    link: PULSE,
    next: ["What decisions did she make on Pulse?", "What is her background?"],
  },
  {
    id: "ai",
    words: [/\bai\b/, /\bllms?\b/, /\bclaude\b/, /\bgpt\b/, /\bartificial intelligence\b/, /\bmachine learning\b/, /\bcursor\b/, /\bfuture of\b/, /\bchang(e|es|ing) (product )?design\b/],
    answer:
      "She designs AI into the product (AI replies in Pulse, the CS Analytics Bot) and she prototypes in code with Claude and Cursor, in days.",
    link: ANALYST,
    next: ["When is AI the right tool?", "Why Cursor, not Figma?"],
  },
  {
    id: "good-product",
    words: [/\bgood (product|design|designer|ux)\b/, /\bphilosoph/, /\bwhat makes\b/, /\bbelieve\b/, /\bprinciples?\b/, /\bdesign systems?\b/, /\bconsisten/, /\bcraft\b/, /\bvalues?\b/, /\bideas?\b/, /\bhow does she think\b/, /\bthink about\b/],
    answer:
      "Get the task right. Make the path obvious. Then make it feel good. She designs for what people do under pressure, not the perfect user in a slide.",
    next: ["What's her process?", "How does she work?"],
  },
  {
    id: "process",
    words: [/\bprocess\b/, /\bhow does she (design|approach|start)\b/, /\bworkflow\b/, /\bapproach\b/, /\bmethod/, /\bwhere does she start\b/, /\bsteps\b/],
    answer:
      "Start with the people and the problem. Look at how others do it. Map the flow. Wireframe before it looks finished. After it ships, talk to users again.",
    next: ["How does she work?", "How does she think?"],
  },
  {
    id: "research",
    words: [/\bresearch\b/, /\binterviews?\b/, /\busers?\b/, /\bfocus groups?\b/, /\bdovetail\b/, /\bdiscovery\b/, /\bfind(ings?)?\b/, /\bfound\b/, /\bhow did (she|rana) research\b/],
    answer:
      
      "Pulse research ran in rounds with agents and team leads: interviews, 2 focus groups in Arabic and English and a team-lead workflow session, synthesized in Dovetail. In one round of 6 agent interviews, 4 had no order or complaint history in the chat, and all 6 kept canned replies in their own notebooks. Agents also opened other tools for details that were already on the screen.",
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
      "Before screens, she worked on paper: an ink collage, a hand-cut color wheel, and Kemet, a map of Egypt you decode with a film sheet. All three are from 2019.",
    link: { label: "See the pieces", to: "/handcrafted" },
    next: ["Why is Handcrafted here?", "How did she make Queen Falling?"],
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
      "About three years, all in Cairo. Noon since January 2025, Product Designer II since June 2026. Before that, Fawry in 2024 and Promolinks in 2023.",
    next: ["What did Rana design at noon?", "Where did she study?"],
  },
  {
    id: "how-work",
    words: [/\bhow does she work\b/, /\bhow (do )?you work\b/, /\bhow i work\b/, /\bday[- ]to[- ]day\b/, /\btools?\b/, /\bskills?\b/, /\bfigma\b/, /\bstack\b/, /\bsoftware\b/, /\breact\b/],
    answer: "It depends on the project. At the start she spends most of her time benchmarking and looking for inspiration before her first drafts, then she keeps iterating on them.",
    next: ["What's her process?", "Who is Rana?"],
  },
  {
    id: "team",
    words: [/\bteam\b/, /\bcollaborat/, /\bstakeholders?\b/, /\bpm\b/, /\bproduct manager\b/, /\bwork with\b/, /\bengineer/, /\bdevelopers\b/],
    answer:
      
      "At noon she's the only designer on the customer-support tech squad. Pulse was scoped with a PM and engineering, across two releases.",
    next: ["What decisions did she make on Pulse?", "What did Rana design at noon?"],
  },
  {
    id: "why",
    words: [/\bwhy (should|would) (we|i|you)\b/, /\bwhy rana\b/, /\bstrengths?\b/, /\bdifferent\b/, /\bstand out\b/, /\bunique\b/],
    answer:
      
      "She can design it and build it. Pulse shipped and average handling time dropped 20% in the first six months. The CS Analytics Bot went from idea to a shipped tool in one week.",
    link: PULSE,
    next: ["What changed after Pulse launched?", "How does the CS Analytics Bot work?"],
  },
  {
    id: "hire",
    words: [/\bhir(e|ing)\b/, /\bavailab/, /\bopen to\b/, /\blooking for\b/, /\bjob\b/, /\bopportunit/, /\brelocat/, /\bvisa\b/, /\bremote\b/, /\bstart date\b/, /\bnotice\b/],
    answer:
      "She's open to full-time product design roles. For timing, location or your team, better to ask her directly.",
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
    answer: `Email is best: ${EMAIL}. She's on LinkedIn too. A real conversation beats anything I can tell you.`,
    link: MAIL,
    next: ["What did Rana design at noon?", "How does the CS Analytics Bot work?"],
  },
  {
    id: "noon",
    words: [/\bnoon\b/, /\bdesign(ed)? at\b/, /\bcurrent (job|role|work)\b/, /\bwhat does she do\b/, /\bprojects?\b/, /\bportfolio\b/, /\bwork(ed)? on\b/],
    answer:
      
      "At noon she's the only designer on the customer-support tech squad. Pulse is the agent platform. There's the CS Analytics Bot, a chat for investigating support problems, and Echo, a new CRM.",
    link: PULSE,
    next: ["What changed after Pulse launched?", "How does the CS Analytics Bot work?"],
  },
  {
    id: "about",
    words: [/\bwho('?s| is) rana\b/, /\babout (rana|her)\b/, /\btell me about\b/, /\bintroduce\b/, /\bbackground\b/, /\bsummary\b/],
    answer:
      "She's a Product Designer II at noon in Cairo. About three years in e-commerce and fintech. She designs AI-assisted workflows and ships the prototypes in code.",
    next: ["How does she work?", "What's her process?"],
  },
  {
    id: "offtopic",
    words: [/\bweather\b/, /\bsing\b/, /\bpoem\b/, /\brecipe\b/, /\bfootball\b|\bsoccer\b/, /\bmovie\b/, /\bmeaning of life\b/, /\bfavou?rite (food|color|colour)\b/],
    answer: "That's outside what I know. Try me on Rana's work: Pulse, the CS Analytics Bot, or how she researches.",
    next: ["What did Rana design at noon?", "How does the CS Analytics Bot work?"],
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
    id: "joke",
    words: [/\bjokes?\b/, /\bfunny\b/, /\bmake me laugh\b/],
    answer: "A stakeholder walks into a bar. Asks if the bar can be bigger.",
    next: ["Are you AI?", "Who is Rana?"],
  },
  {
    id: "are-you-ai",
    words: [/\bare (you|u) (an? )?(ai|bot|robot|chatbot|chat ?gpt|gpt|claude|real|human)\b/, /\bis this (an? )?(ai|bot|chatbot)\b/, /\bwho wrote (you|your answers)\b/],
    answer: "Nope. Rana wrote my answers. I'm just the face.",
    next: ["Who is Rana?", "Tell me a joke"],
  },
  {
    id: "bye",
    words: [/\b(bye|goodbye|see you|later|cya)\b/],
    answer: "See you.",
  },
];

export const UNKNOWN = "I don't actually know that. Better to ask Rana on LinkedIn than have me guess. I can tell you a joke though.";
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
