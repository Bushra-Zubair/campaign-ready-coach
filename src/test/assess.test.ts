import { describe, it, expect } from "vitest";
import { assessPost } from "@/lib/assess";

describe("assessPost", () => {
  it("passes a complete post", () => {
    const r = assessPost("Free watercolor workshop for beginners! Saturday March 14, 10 am–12 pm at 42 Elm Street. Register at bloombrush.com/workshop");
    expect(r.passed).toBe(true);
    expect(r.score).toBe(100);
  });
  it("fails and names one fix when the date is missing", () => {
    const r = assessPost("Free workshop for beginners, 10 am at 42 Elm Street. Register at bloombrush.com/workshop");
    expect(r.passed).toBe(false);
    expect(r.fix).toContain("March 14");
  });
});
