import { it, expect } from "vitest";
import { interviewUrl, readInterviewResult, recommendedModuleIds } from "@/lib/interview";

const now = new Date("2026-12-12T20:00:00Z");

it("reads Student Succeed's result from the address", () => {
  const r = readInterviewResult(
    "?ss_attempt=1&ss_overall=71&ss_skills=social:80,ads:45,analytics:60,teamwork:85",
    now,
  );
  expect(r).toEqual({
    attempt: 1,
    overall: 71,
    skills: { social: 80, ads: 45, analytics: 60, teamwork: 85 },
    receivedAt: now.toISOString(),
  });
});

it("ignores unknown skills and bad scores", () => {
  const r = readInterviewResult(
    "?ss_attempt=2&ss_overall=64&ss_skills=social:80,hacking:99,ads:abc,seo:140,design:",
    now,
  );
  expect(r?.skills).toEqual({ social: 80 });
});

it("returns null without a valid result", () => {
  expect(readInterviewResult("", now)).toBeNull();
  expect(readInterviewResult("?ss_overall=71", now)).toBeNull();
  expect(readInterviewResult("?ss_attempt=0&ss_overall=71", now)).toBeNull();
  expect(readInterviewResult("?ss_attempt=1&ss_overall=300", now)).toBeNull();
});

it("recommends modules below the met line, weakest first, never teamwork", () => {
  const r = readInterviewResult(
    "?ss_attempt=1&ss_overall=71&ss_skills=social:80,ads:45,design:50,analytics:60,teamwork:20",
    now,
  )!;
  expect(recommendedModuleIds(r)).toEqual(["ads", "design", "analytics"]);
  expect(recommendedModuleIds(undefined)).toEqual([]);
});

it("builds the interview link with the job id", () => {
  expect(interviewUrl({})).toBe(
    "https://studentsucceed.com/student/ai/interview?persona=sarah-chen-marketing&job=1173706",
  );
  expect(interviewUrl({ VITE_SS_JOB_ID: "123" })).toBe(
    "https://studentsucceed.com/student/ai/interview?persona=sarah-chen-marketing&job=123",
  );
});
