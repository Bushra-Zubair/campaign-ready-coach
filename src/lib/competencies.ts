export type Competency = { name: string; emoji: string; inDemo: boolean };

const rules: { re: RegExp; c: Competency }[] = [
  { re: /social media|linkedin|follower/i, c: { name: "Social media content", emoji: "📱", inDemo: true } },
  { re: /writing|content|press release|stories/i, c: { name: "Clear, catchy writing", emoji: "✍️", inDemo: true } },
  { re: /canva|adobe|graphic|visual|capcut|video/i, c: { name: "Design with Canva & Adobe", emoji: "🎨", inDemo: false } },
  { re: /google ads|keyword|advertis/i, c: { name: "Google Ads campaigns", emoji: "📣", inDemo: false } },
  { re: /analytics|metrics|traffic|analy/i, c: { name: "Reading the numbers", emoji: "📊", inDemo: false } },
  { re: /seo|sem/i, c: { name: "SEO basics", emoji: "🔎", inDemo: false } },
  { re: /communicat|collaborat/i, c: { name: "Teamwork & communication", emoji: "🤝", inDemo: false } },
];

/** Finds the competencies a job description asks for. */
export function extractCompetencies(jd: string): Competency[] {
  return rules.filter((r) => r.re.test(jd)).map((r) => r.c);
}

export function guessTitle(jd: string): string {
  const first = jd.split("\n").map((l) => l.trim()).find(Boolean) ?? "";
  return first.replace(/:$/, "").slice(0, 60) || "Your new role";
}
