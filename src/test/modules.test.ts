import { it, expect } from "vitest";
import { gradeNumber, gradePickMany, gradeWrite, moduleLevel, modules } from "@/lib/modules";

const ads = modules.find((m) => m.id === "ads")!;
const headline = ads.tasks.find((t) => t.id === "ad-headline")!;

it("ad headline over 30 characters fails", () => {
  if (headline.kind !== "write") throw new Error();
  expect(gradeWrite(headline.rules, "Fast antibody discovery services for every lab").passed).toBe(false);
  expect(gradeWrite(headline.rules, "Fast Antibody Discovery").passed).toBe(true);
});
it("pick-many passes only with the exact right set", () => {
  expect(gradePickMany(["a", "b", "c"], [0, 2], [0, 2]).passed).toBe(true);
  expect(gradePickMany(["a", "b", "c"], [0, 2], [0, 1, 2]).passed).toBe(false);
});
it("CTR of 240 clicks on 8000 impressions is 3%", () => {
  expect(gradeNumber(3, 0.05, 3, "").passed).toBe(true);
  expect(gradeNumber(3, 0.05, 30, "").passed).toBe(false);
});
it("a module is competent only when quiz and every task pass", () => {
  const tasks = Object.fromEntries(ads.tasks.map((t) => [t.id, { attempts: 1, passed: true, best: 100 }]));
  expect(moduleLevel(ads, { lessons: true, quiz: true, tasks })).toBe("Competent");
  expect(moduleLevel(ads, { lessons: true, quiz: false, tasks })).toBe("Training");
});
