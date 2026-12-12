import { expect, it } from "vitest";
import { courseRecord, courseWeeks, moduleSessions, sessionComplete, scheduledCourse } from "@/lib/curriculum";
import { modules, moduleLevel } from "@/lib/modules";

it("schedules twelve weeks with three sessions in each week", () => {
  const weeks = courseWeeks();
  expect(weeks.map((w) => w.week)).toEqual(Array.from({ length: 12 }, (_, i) => i + 1));
  expect(weeks.every((w) => w.sessions.length === 3)).toBe(true);
  expect(courseRecord({}).total).toBe(36);
  expect(courseRecord({}).completed).toBe(0);
});

it("schedules Monday, Wednesday and Friday after the chosen start", () => {
  const sessions = scheduledCourse('2026-12-12');
  expect(sessions).toHaveLength(36);
  expect(sessions.slice(0, 3).map((s) => s.date)).toEqual(['2026-12-14', '2026-12-16', '2026-12-18']);
  expect(sessions.every((s) => [1, 3, 5].includes(new Date(`${s.date}T00:00:00Z`).getUTCDay()))).toBe(true);
  expect(scheduledCourse('invalid')).toEqual([]);
});

it("records individual lessons without awarding assessment or competency", () => {
  const m = modules[0]!;
  const p = { lessons: false, completedLessons: [0], quiz: false, tasks: {} };
  const sessions = moduleSessions(m);
  expect(sessionComplete(m, sessions[0]!, p)).toBe(true);
  expect(sessionComplete(m, sessions[1]!, p)).toBe(false);
  expect(sessionComplete(m, sessions[3]!, p)).toBe(false);
  expect(sessionComplete(m, sessions[5]!, p)).toBe(false);
  expect(moduleLevel(m, p)).toBe("Training");
});

it("recognizes existing lesson completion and requires every assignment for review", () => {
  const m = modules[0]!;
  const tasks = Object.fromEntries(m.tasks.map((t) => [t.id, { attempts: 1, passed: true, best: 100 }]));
  const p = { lessons: true, quiz: true, tasks };
  expect(courseRecord({ [m.id]: p }).completed).toBe(6);
  expect(sessionComplete(m, moduleSessions(m)[5]!, { ...p, quiz: false })).toBe(false);
  expect(sessionComplete(m, moduleSessions(m)[4]!, { ...p, tasks: {} })).toBe(false);
});