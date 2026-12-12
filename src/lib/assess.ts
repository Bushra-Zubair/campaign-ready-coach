export const brief = {
  business: "Bloom & Brush Studio",
  event: "free Intro to Watercolor workshop",
  date: "Saturday, March 14",
  time: "10 am – 12 pm",
  place: "42 Elm Street",
  link: "bloombrush.com/workshop",
  audience: "complete beginners",
};

export type Check = { id: string; label: string; ok: boolean; fix: string };

const has = (t: string, re: RegExp) => re.test(t);

export function assessPost(text: string): { score: number; passed: boolean; checks: Check[]; fix: string | null } {
  const t = text.toLowerCase();
  const checks: Check[] = [
    { id: "free", label: "Says it's free", ok: has(t, /\bfree\b/), fix: "Mention that the workshop is free — it's your biggest hook." },
    { id: "date", label: "Correct date (March 14)", ok: has(t, /(march|mar\.?)\s*14|14(th)?\s*(of\s*)?march|3\/14/), fix: "Add the date: Saturday, March 14." },
    { id: "time", label: "Correct time (10 am)", ok: has(t, /\b10\s*(:00)?\s*(am|a\.m\.)?\s*(–|-|to)|\b10\s*(:00)?\s*(am|a\.m\.)/), fix: "Add the time: 10 am – 12 pm." },
    { id: "place", label: "Correct location", ok: has(t, /42\s*elm/), fix: "Add where it happens: 42 Elm Street." },
    { id: "audience", label: "Speaks to beginners", ok: has(t, /beginner|no experience|first[- ]time|anyone|newbie/), fix: "Tell readers it's for beginners so they feel welcome." },
    { id: "cta", label: "Clear call to action with link", ok: has(t, /(register|sign up|signup|book|reserve|save your spot)/) && has(t, /bloombrush\.com\/workshop/), fix: "End with how to register: “Save your spot at bloombrush.com/workshop”." },
  ];
  const ok = checks.filter((c) => c.ok).length;
  const score = Math.round((ok / checks.length) * 100);
  const first = checks.find((c) => !c.ok);
  return { score, passed: score >= 80 && checks[1]!.ok && checks[5]!.ok, checks, fix: first ? first.fix : null };
}
