import { modules } from "./modules";

/**
 * The pre- and post-screening interviews run on Student Succeed.
 *
 * Out: the interview step opens Student Succeed's voice interview for the job.
 * Back: Student Succeed's scorecard links here with the result in the address:
 *   ?ss_attempt=1&ss_overall=71&ss_skills=social:80,ads:45,analytics:60
 * Skill codes are the module ids in modules.ts (plus "teamwork"), the same
 * codes Student Succeed's competency list uses. Only scores travel, no names.
 */
export type InterviewResult = {
  attempt: number;
  overall: number;
  skills: Record<string, number>;
  receivedAt: string;
};

/** A skill below this score is recommended for training (Student Succeed's "met" line). */
export const MET_SCORE = 70;

const KNOWN = new Set([...modules.map((m) => m.id), "teamwork"]);

const DEFAULT_INTERVIEW_URL =
  "https://studentsucceed.com/student/ai/interview?persona=sarah-chen-marketing";

/** The demo job on Student Succeed: Together AI, Senior Digital Marketing Manager (job 1173706). */
const DEFAULT_JOB_ID = "1173706";

/** Where the interview step sends the applicant. VITE_SS_JOB_ID overrides the demo job. */
export function interviewUrl(env: Record<string, string | undefined> = import.meta.env): string {
  const url = new URL(env["VITE_SS_INTERVIEW_URL"] || DEFAULT_INTERVIEW_URL);
  url.searchParams.set("job", env["VITE_SS_JOB_ID"] || DEFAULT_JOB_ID);
  return url.toString();
}

function score(v: string | null | undefined): number | null {
  if (v == null || v.trim() === "") return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 && n <= 100 ? Math.round(n) : null;
}

/** Reads an interview result from the address bar, or null when there is none or it is malformed. */
export function readInterviewResult(search: string, now = new Date()): InterviewResult | null {
  const p = new URLSearchParams(search);
  const overall = score(p.get("ss_overall"));
  const attempt = Number(p.get("ss_attempt"));
  if (overall === null || !Number.isInteger(attempt) || attempt < 1) return null;
  const skills: Record<string, number> = {};
  for (const pair of (p.get("ss_skills") ?? "").split(",")) {
    const [slug, raw] = pair.split(":");
    const s = score(raw);
    if (slug && KNOWN.has(slug) && s !== null) skills[slug] = s;
  }
  return { attempt, overall, skills, receivedAt: now.toISOString() };
}

/** Removes the result from the address bar after it has been read, so a refresh does not re-apply it. */
export const RESULT_PARAMS = ["ss_attempt", "ss_overall", "ss_skills"] as const;

/** Modules to start with: skills the interview scored below "met", weakest first. */
export function recommendedModuleIds(r: InterviewResult | undefined): string[] {
  if (!r) return [];
  const ids = new Set(modules.map((m) => m.id));
  return Object.entries(r.skills)
    .filter(([slug, s]) => ids.has(slug) && s < MET_SCORE)
    .sort((a, b) => a[1] - b[1])
    .map(([slug]) => slug);
}
