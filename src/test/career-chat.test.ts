import { describe, expect, it } from "vitest";
import { fallbackSuggestions, withCoreRole } from "@/lib/career-chat";
import { searchJobs, jobs } from "@/lib/job-catalog";

describe("job suggestions", () => {
  it("always offers Digital Marketing Assistant among 3 roles", () => {
    const s = fallbackSuggestions("I love drawing and making videos");
    expect(s).toHaveLength(3);
    expect(s[0]!.title).toBe("Digital Marketing Assistant");
    expect(s[1]!.title).toBe("Junior Graphic Designer");
  });
  it("adds the trainable role when AI leaves it out", () => {
    const r = withCoreRole([{ title: "A", reason: "", skills: [] }, { title: "B", reason: "", skills: [] }, { title: "C", reason: "", skills: [] }]);
    expect(r.map((x) => x.title)).toEqual(["Digital Marketing Assistant", "A", "B"]);
  });
});

describe("job search", () => {
  it("finds matching jobs first", () => expect(searchJobs("Social Media Coordinator")[0]!.id).toBe("smc"));
  it("returns all jobs for an empty search", () => expect(searchJobs("")).toHaveLength(jobs.length));
  it("returns nothing for unrelated words", () => expect(searchJobs("astronaut zebra")).toHaveLength(0));
});
