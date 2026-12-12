import { assessPost } from "./assess";

export type Lesson = { title: string; body: string; tip?: string };
export type Quiz = { q: string; options: string[]; answer: number; why: string };
export type Rule = { label: string; test: (t: string) => boolean; fix: string };
type Base = { id: string; title: string; scenario: string; prompt: string };
export type Task =
  | (Base & { kind: "write"; placeholder?: string; rules: Rule[] })
  | (Base & { kind: "choose"; options: { text: string; feedback: string }[]; answer: number })
  | (Base & { kind: "pickMany"; options: string[]; correct: number[] })
  | (Base & { kind: "number"; answer: number; tolerance: number; unit?: string; hint: string; data?: [string, string][] });
export type Module = {
  id: string; competency: string; emoji: string; title: string; minutes: number; week: number;
  coachIntro: string; lessons: Lesson[]; quiz: Quiz[]; tasks: Task[];
};
export type Grade = { score: number; passed: boolean; fix: string | null; checks: { label: string; ok: boolean }[] };

const re = (r: RegExp) => (t: string) => r.test(t);

export const modules: Module[] = [
  {
    id: "social", competency: "Social media content", emoji: "📱", title: "Posts that get people to act", minutes: 20, week: 1,
    coachIntro: "Social posts are your shop window. Let's learn how to make people stop scrolling — and actually sign up.",
    lessons: [
      { title: "Hook first", body: "You have about 2 seconds. Open with a question or a benefit, not your company name.", tip: "“Ever wanted to try painting?” beats “Bloom & Brush Studio is hosting…”" },
      { title: "Get the facts right", body: "Every event post needs: what, when, where, who it's for, and how to join. One wrong date costs real bookings." },
      { title: "One clear call to action", body: "Tell people exactly what to do next — “Save your spot at…” — and give them the link." },
    ],
    quiz: [
      { q: "What should open your post?", options: ["The company name", "A hook — a question or benefit", "Hashtags"], answer: 1, why: "A hook grabs attention before people scroll past." },
      { q: "What must every event post include?", options: ["A joke", "Date, time, place and how to register", "Ten emojis"], answer: 1, why: "Missing details = lost bookings." },
    ],
    tasks: [
      { id: "workshop-post", kind: "write", title: "Write the workshop post", scenario: "Bloom & Brush Studio has a free Intro to Watercolor workshop on Saturday, March 14, 10 am – 12 pm at 42 Elm Street, for complete beginners. Register at bloombrush.com/workshop.", prompt: "Write an Instagram post that gets bookings.", placeholder: "Ever wanted to try watercolor? …", rules: [] },
      { id: "angry-comment", kind: "choose", title: "Handle a comment", scenario: "Someone comments: “Last time this was full before I could sign up. Typical.”", prompt: "What's the best reply?",
        options: [
          { text: "Delete the comment.", feedback: "Deleting looks like hiding — it usually makes things worse." },
          { text: "“Sorry about that! We added 10 more seats this time — grab one at bloombrush.com/workshop 💛”", feedback: "Yes! Warm, owns it, and turns a complaint into a booking." },
          { text: "“Just sign up faster next time.”", feedback: "Too blunt — it sounds like you're blaming the customer." },
        ], answer: 1 },
      { id: "best-time", kind: "pickMany", title: "Pick the right hashtags", scenario: "You want local beginners to find the post.", prompt: "Pick the 3 hashtags that help most.",
        options: ["#watercolorforbeginners", "#love", "#elmstreetevents", "#freeworkshop", "#instagood", "#photooftheday"], correct: [0, 2, 3] },
    ],
  },
  {
    id: "writing", competency: "Clear, catchy writing", emoji: "✍️", title: "Write like a human (on LinkedIn)", minutes: 20, week: 1,
    coachIntro: "Biocytogen talks to scientists and business people. Your job: make complex stuff sound simple and interesting.",
    lessons: [
      { title: "Cut the jargon", body: "Swap long words for short ones: “utilize” → “use”, “leverage” → “use”, “facilitate” → “help”." },
      { title: "Lead with why it matters", body: "Say what the reader gets first. Details come second." },
      { title: "Short is kind", body: "On LinkedIn, the first 2 lines show before “see more”. Keep the key point there." },
    ],
    quiz: [
      { q: "Which is clearer?", options: ["“We utilize innovative platforms to facilitate discovery.”", "“Our tools help scientists find new antibodies faster.”"], answer: 1, why: "Plain words and a clear benefit." },
      { q: "Where does the key point go on LinkedIn?", options: ["At the end", "In the first two lines", "In the comments"], answer: 1, why: "That's all people see before “see more”." },
    ],
    tasks: [
      { id: "webinar-linkedin", kind: "write", title: "Announce a webinar", scenario: "Biocytogen hosts a free webinar “Faster antibody discovery” on April 2 at 11 am ET. Speaker: Dr. Lin. Sign up: biocytogen.com/webinar.", prompt: "Write a short LinkedIn post (under 600 characters) without jargon.",
        rules: [
          { label: "Mentions the webinar topic", test: re(/antibod/i), fix: "Say what the webinar is about: faster antibody discovery." },
          { label: "Correct date (April 2)", test: re(/april\s*2\b|apr\.?\s*2\b|4\/2/i), fix: "Add the date: April 2." },
          { label: "Includes the time", test: re(/11\s*(am|a\.m\.|:00)/i), fix: "Add the time: 11 am ET." },
          { label: "Names the speaker", test: re(/dr\.?\s*lin/i), fix: "People love knowing who's speaking — mention Dr. Lin." },
          { label: "Sign-up link with a call to action", test: (t) => /biocytogen\.com\/webinar/i.test(t) && /(sign up|register|join|save your)/i.test(t), fix: "End with “Register at biocytogen.com/webinar”." },
          { label: "No jargon (utilize, leverage, synergy)", test: (t) => !/utiliz|leverag|synerg|facilitat/i.test(t), fix: "Swap the jargon words for plain ones like “use” or “help”." },
          { label: "Under 600 characters", test: (t) => t.length <= 600, fix: "Trim it — keep it under 600 characters." },
        ] },
      { id: "headline", kind: "choose", title: "Pick the headline", scenario: "A blog post about a new mouse model for cancer research.", prompt: "Which headline would you post?",
        options: [
          { text: "“Introducing Our Novel Proprietary Humanized Model Platform”", feedback: "Very jargon-heavy, and no benefit for the reader." },
          { text: "“A new mouse model that helps cancer drugs reach patients sooner”", feedback: "Yes — clear and says why it matters." },
          { text: "“Big news!!!”", feedback: "Too vague — nobody knows what it's about." },
        ], answer: 1 },
    ],
  },
  {
    id: "design", competency: "Design with Canva & Adobe", emoji: "🎨", title: "Visuals that pop", minutes: 25, week: 2,
    coachIntro: "Good design is mostly good choices. Let's practise the ones pros make in Canva every day.",
    lessons: [
      { title: "One focal point", body: "Every graphic needs one thing that's biggest — usually the headline or the photo." },
      { title: "Right size, every time", body: "Instagram post: 1080×1080. Story: 1080×1920. LinkedIn: 1200×627. Start Canva with the right template." },
      { title: "Brand consistency", body: "Use the brand's 2–3 colours and 1–2 fonts. Save them in Canva's Brand Kit." },
    ],
    quiz: [
      { q: "Size for an Instagram Story?", options: ["1080×1080", "1080×1920", "1200×627"], answer: 1, why: "Stories are tall: 9:16." },
      { q: "How many fonts on one graphic?", options: ["1–2", "4–5", "As many as you like"], answer: 0, why: "More fonts look messy." },
    ],
    tasks: [
      { id: "flyer-checklist", kind: "pickMany", title: "Build the event graphic", scenario: "You're making an Instagram graphic for the Biocytogen webinar in Canva.", prompt: "Pick everything that belongs on it.",
        options: ["Webinar title", "Date & time", "The full company history", "Speaker photo", "Sign-up link or “link in bio”", "Five different fonts"], correct: [0, 1, 3, 4] },
      { id: "canva-size", kind: "choose", title: "Choose the canvas", scenario: "Your manager wants the webinar promo as a LinkedIn link-share image.", prompt: "Which Canva size do you start with?",
        options: [{ text: "1080×1920", feedback: "That's a Story — it'll be cropped badly." }, { text: "1200×627", feedback: "Correct — LinkedIn's link image size." }, { text: "500×500", feedback: "Too small; it'll look blurry." }], answer: 1 },
      { id: "contrast", kind: "choose", title: "Fix the readability", scenario: "Your draft has light-yellow text on a white background.", prompt: "What's the best fix?",
        options: [{ text: "Make the text bigger", feedback: "Bigger still won't be readable — contrast is the problem." }, { text: "Dark text, or put a dark shape behind the text", feedback: "Yes — strong contrast makes it readable for everyone." }, { text: "Add a drop shadow and glitter", feedback: "Makes it busier, not clearer." }], answer: 1 },
    ],
  },
  {
    id: "ads", competency: "Google Ads campaigns", emoji: "📣", title: "Your first Google Ads campaign", minutes: 25, week: 2,
    coachIntro: "Ads put you in front of people at the exact moment they search. Let's pick smart keywords and write a tight ad.",
    lessons: [
      { title: "Think like the searcher", body: "What would a scientist type when they need your service? Use those words." },
      { title: "Specific beats broad", body: "“antibody discovery services” brings buyers. “biology” brings students and costs money." },
      { title: "Headlines are tiny", body: "Google headlines max out at 30 characters. Put the keyword in." },
    ],
    quiz: [
      { q: "Which keyword is better for selling a service?", options: ["“biology”", "“antibody discovery services”"], answer: 1, why: "Specific keywords attract buyers." },
      { q: "Max Google Ads headline length?", options: ["30 characters", "90 characters", "No limit"], answer: 0, why: "Each headline is 30 characters." },
    ],
    tasks: [
      { id: "keywords", kind: "pickMany", title: "Keyword research", scenario: "Biocytogen wants labs to buy its antibody discovery service.", prompt: "Pick the 3 best keywords.",
        options: ["antibody discovery services", "free biology homework help", "custom antibody development", "what is a cell", "therapeutic antibody CRO", "funny mouse videos"], correct: [0, 2, 4] },
      { id: "ad-headline", kind: "write", title: "Write an ad headline", scenario: "Same campaign. Headline must fit Google's limit.", prompt: "Write one headline (max 30 characters) that includes “antibody”.",
        rules: [
          { label: "30 characters or fewer", test: (t) => t.trim().length > 0 && t.trim().length <= 30, fix: "Shorten it to 30 characters or fewer." },
          { label: "Includes “antibody”", test: re(/antibod/i), fix: "Include the keyword “antibody”." },
          { label: "Has a benefit or action word", test: re(/fast|quick|expert|custom|discover|get|start|proven|trusted|free/i), fix: "Add a benefit like “Fast” or “Expert”." },
        ] },
    ],
  },
  {
    id: "analytics", competency: "Reading the numbers", emoji: "📊", title: "What the numbers are telling you", minutes: 20, week: 3,
    coachIntro: "Numbers tell you what's working. Don't worry — it's mostly simple division!",
    lessons: [
      { title: "Click-through rate (CTR)", body: "CTR = clicks ÷ impressions × 100. It tells you how interesting your ad or post is." },
      { title: "Engagement rate", body: "Engagement = (likes + comments + shares) ÷ reach × 100." },
      { title: "Compare fairly", body: "Don't compare raw likes — compare rates. A small post can outperform a big one." },
    ],
    quiz: [
      { q: "1,000 impressions and 30 clicks. CTR?", options: ["0.3%", "3%", "30%"], answer: 1, why: "30 ÷ 1000 × 100 = 3%." },
      { q: "Best way to compare two posts?", options: ["Raw likes", "Engagement rate"], answer: 1, why: "Rates make it fair." },
    ],
    tasks: [
      { id: "ctr", kind: "number", title: "Work out the CTR", scenario: "Last week's Google ad results:", prompt: "What was the click-through rate (in %)?", data: [["Impressions", "8,000"], ["Clicks", "240"]], answer: 3, tolerance: 0.05, unit: "%", hint: "Divide clicks by impressions, then × 100." },
      { id: "engagement", kind: "number", title: "Engagement rate", scenario: "Your LinkedIn post:", prompt: "What's the engagement rate (in %)?", data: [["Reach", "2,000"], ["Likes", "70"], ["Comments", "20"], ["Shares", "10"]], answer: 5, tolerance: 0.05, unit: "%", hint: "Add likes + comments + shares, divide by reach, × 100." },
      { id: "winner", kind: "choose", title: "Which post won?", scenario: "Post A: 5,000 reach, 100 engagements. Post B: 800 reach, 64 engagements.", prompt: "Which performed better?",
        options: [{ text: "Post A — more engagements", feedback: "A has 2% engagement. B has 8% — B wins." }, { text: "Post B — higher engagement rate", feedback: "Exactly: 8% vs 2%. Do more like B!" }], answer: 1 },
    ],
  },
  {
    id: "seo", competency: "SEO basics", emoji: "🔎", title: "Get found on Google", minutes: 20, week: 3,
    coachIntro: "SEO is how people find you for free. Let's write the bits Google shows in search results.",
    lessons: [
      { title: "Title tag", body: "The blue link in Google. Keyword first, under 60 characters." },
      { title: "Meta description", body: "The grey text under it. 120–160 characters, includes the keyword and a reason to click." },
      { title: "Write for people", body: "Stuffing keywords looks spammy. Write naturally." },
    ],
    quiz: [
      { q: "Best title tag?", options: ["Home", "Antibody Discovery Services | Biocytogen", "antibody antibody antibody services best antibody"], answer: 1, why: "Keyword first, brand after, no stuffing." },
      { q: "Ideal meta description length?", options: ["20–40 characters", "120–160 characters", "500+ characters"], answer: 1, why: "Long enough to persuade, short enough not to be cut off." },
    ],
    tasks: [
      { id: "meta", kind: "write", title: "Write a meta description", scenario: "Page: Biocytogen's antibody discovery service.", prompt: "Write a meta description (120–160 characters).",
        rules: [
          { label: "120–160 characters", test: (t) => t.trim().length >= 120 && t.trim().length <= 160, fix: "Aim for 120–160 characters." },
          { label: "Includes “antibody”", test: re(/antibod/i), fix: "Include the keyword “antibody”." },
          { label: "Gives a reason to click", test: re(/fast|expert|learn|discover|get|request|trusted|proven|help/i), fix: "Add a reason to click, like “Request a quote” or “Get results faster”." },
          { label: "No keyword stuffing", test: (t) => (t.match(/antibod/gi) ?? []).length <= 2, fix: "Use the keyword once or twice — not more." },
        ] },
    ],
  },
];

// Social post task reuses the original assessment rules.
const social = modules[0]?.tasks[0];
if (social && social.kind === "write") {
  social.rules = assessPost("").checks.map((c) => ({ label: c.label, fix: c.fix, test: (t: string) => assessPost(t).checks.find((x) => x.id === c.id)?.ok ?? false }));
}

export function gradeWrite(rules: Rule[], text: string): Grade {
  const checks = rules.map((r) => ({ label: r.label, ok: r.test(text) }));
  const ok = checks.filter((c) => c.ok).length;
  const score = rules.length ? Math.round((ok / rules.length) * 100) : 0;
  const firstBad = rules.find((r, i) => !checks[i]?.ok);
  return { score, passed: score >= 80, fix: firstBad ? firstBad.fix : null, checks };
}

export function gradePickMany(options: string[], correct: number[], picked: number[]): Grade {
  const missed = correct.filter((c) => !picked.includes(c));
  const wrong = picked.filter((p) => !correct.includes(p));
  const hits = correct.length - missed.length;
  const score = Math.max(0, Math.round(((hits - wrong.length) / correct.length) * 100));
  const passed = missed.length === 0 && wrong.length === 0;
  const fix = wrong.length ? `“${options[wrong[0] ?? 0]}” doesn't really fit here.` : missed.length ? `You're missing ${missed.length} — look again.` : null;
  return { score, passed, fix, checks: options.map((o, i) => ({ label: o, ok: correct.includes(i) === picked.includes(i) })) };
}

export function gradeNumber(answer: number, tolerance: number, value: number, hint: string): Grade {
  const passed = Number.isFinite(value) && Math.abs(value - answer) <= tolerance;
  return { score: passed ? 100 : 0, passed, fix: passed ? null : hint, checks: [{ label: "Correct answer", ok: passed }] };
}

export type TaskProgress = { attempts: number; passed: boolean; best: number };
export type ModuleProgress = { lessons: boolean; completedLessons?: number[]; quiz: boolean; tasks: Record<string, TaskProgress> };
export type Progress = Record<string, ModuleProgress>;
export type Level = "Not started" | "Training" | "Competent";

export function moduleLevel(m: Module, p: ModuleProgress | undefined): Level {
  if (!p || (!p.lessons && !(p.completedLessons?.length) && !p.quiz && Object.keys(p.tasks).length === 0)) return "Not started";
  const allTasks = m.tasks.every((t) => p.tasks[t.id]?.passed);
  return p.quiz && allTasks ? "Competent" : "Training";
}

export function moduleProgressPct(m: Module, p: ModuleProgress | undefined): number {
  if (!p) return 0;
  const total = 2 + m.tasks.length;
  const done = (p.lessons ? 1 : 0) + (p.quiz ? 1 : 0) + m.tasks.filter((t) => p.tasks[t.id]?.passed).length;
  return Math.round((done / total) * 100);
}
