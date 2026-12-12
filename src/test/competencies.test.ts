import { it, expect } from "vitest";
import { extractCompetencies, guessTitle } from "@/lib/competencies";

it("finds social media and design skills in a job description", () => {
  const names = extractCompetencies("Support social media. Use Canva and Google Ads.").map((c) => c.name);
  expect(names).toContain("Social media content");
  expect(names).toContain("Design with Canva & Adobe");
  expect(names).toContain("Google Ads campaigns");
});
it("uses the first line as the job title", () => {
  expect(guessTitle("Digital Marketing Assistant:\n\nAbout")).toBe("Digital Marketing Assistant");
});
