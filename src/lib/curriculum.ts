import { modules, moduleLevel, type Module, type ModuleProgress, type Progress } from "./modules";

/** Course structure is authored, not generated per visit. Assessment stays in modules.ts. */
export const syllabus: Record<string, { title: string; outcome: string; evidence: string }> = {
  social: { title: "Social Media Strategy & Community", outcome: "Create accurate, audience-focused social content and respond professionally to a community.", evidence: "An event promotion post, community response and audience-relevant hashtag selection." },
  writing: { title: "Professional Content & Copywriting", outcome: "Translate technical information into concise, benefit-led copy for professional audiences.", evidence: "A webinar announcement and a clear, reader-focused headline." },
  design: { title: "Visual Communication & Brand Standards", outcome: "Select appropriate formats, establish visual hierarchy and evaluate accessible brand assets.", evidence: "A promotional graphic brief, format selection and readability evaluation." },
  ads: { title: "Paid Search & Campaign Planning", outcome: "Identify high-intent search terms and write campaign copy within platform constraints.", evidence: "A keyword shortlist and a compliant search-ad headline." },
  analytics: { title: "Marketing Measurement & Reporting", outcome: "Calculate campaign metrics and use normalized performance to justify recommendations.", evidence: "CTR and engagement calculations, plus a comparative campaign recommendation." },
  seo: { title: "Search Optimization & Discoverability", outcome: "Develop search-result copy that balances relevance, readability and a clear user benefit.", evidence: "An optimized service-page meta description." },
};

export type StudySession = { id: string; title: string; kind: "lesson" | "quiz" | "practice" | "review"; lessonIndex?: number };
export function moduleSessions(m: Module): StudySession[] {
  return [
    ...m.lessons.map((l, i) => ({ id: `${m.id}-lesson-${i}`, title: l.title, kind: "lesson" as const, lessonIndex: i })),
    { id: `${m.id}-quiz`, title: "Knowledge assessment", kind: "quiz" },
    { id: `${m.id}-practice`, title: "Applied assignment workshop", kind: "practice" },
    { id: `${m.id}-review`, title: "Competency & evidence review", kind: "review" },
  ];
}

export function sessionComplete(m: Module, session: StudySession, p: ModuleProgress | undefined): boolean {
  if (!p) return false;
  if (session.kind === "lesson") return p.lessons || (p.completedLessons ?? []).includes(session.lessonIndex ?? -1);
  if (session.kind === "quiz") return p.quiz;
  if (session.kind === "practice") return m.tasks.every((t) => p.tasks[t.id]?.passed);
  return moduleLevel(m, p) === "Competent";
}

export function courseWeeks() {
  return modules.flatMap((m, i) => {
    const sessions = moduleSessions(m);
    return [0, 1].map((half) => ({ week: i * 2 + half + 1, module: m, sessions: sessions.slice(half * 3, half * 3 + 3) }));
  });
}

export function courseRecord(progress: Progress) {
  const sessions = modules.flatMap((m) => moduleSessions(m).map((s) => ({ ...s, module: m, complete: sessionComplete(m, s, progress[m.id]) })));
  return { sessions, completed: sessions.filter((s) => s.complete).length, total: sessions.length };
}

/** Normalize the chosen starting day to Monday, then schedule Mon/Wed/Fri in UTC. */
export function scheduledCourse(start: string) {
  const anchor = new Date(`${start}T00:00:00Z`);
  if (!Number.isFinite(anchor.getTime())) return [];
  anchor.setUTCDate(anchor.getUTCDate() + (8 - anchor.getUTCDay()) % 7);
  return courseWeeks().flatMap((w) => w.sessions.map((session, i) => {
    const date = new Date(anchor);
    date.setUTCDate(date.getUTCDate() + (w.week - 1) * 7 + i * 2);
    return { ...session, module: w.module, week: w.week, date: date.toISOString().slice(0, 10) };
  }));
}