import { streamResponse, GatewayError } from "@lovable.dev/ai-gateway";
import { modules, gradeWrite, type Grade } from "./modules";

export type AiGrade = Grade & { coach: string; byAi: boolean };

const schema = {
  type: "object",
  additionalProperties: false,
  required: ["checks", "fix", "coach"],
  properties: {
    checks: {
      type: "array",
      items: { type: "object", additionalProperties: false, required: ["label", "ok"], properties: { label: { type: "string" }, ok: { type: "boolean" } } },
    },
    fix: { type: "string" },
    coach: { type: "string" },
  },
};

export async function aiGradeWrite(moduleId: string, taskId: string, answer: string): Promise<AiGrade> {
  const m = modules.find((x) => x.id === moduleId);
  const task = m?.tasks.find((t) => t.id === taskId);
  if (!m || !task || task.kind !== "write") throw new Error("Unknown task");
  const fallback = gradeWrite(task.rules, answer);

  const rubric = task.rules.map((r) => `- ${r.label}`).join("\n");
  const prompt = `You are Maya, a warm, upbeat marketing coach training job applicants for a Digital Marketing Assistant role.
Grade the learner's work for this hands-on task.

Skill: ${m.competency}
Task: ${task.title}
Scenario (the facts the learner must get right): ${task.scenario}
Instructions given: ${task.prompt}

Rubric — judge each criterion strictly but fairly, accept any wording that means the same thing (e.g. "3/14" for March 14, "sign up" for register):
${rubric}

Learner's answer:
"""${answer}"""

Return JSON with:
- checks: one item per rubric criterion, same label text, ok true/false.
- fix: the single most important, specific thing to improve (quote their words if helpful). Empty string if every check passes.
- coach: 1–2 short, friendly sentences speaking directly to the learner, mentioning something specific they did well.`;

  try {
    const stream = await streamResponse({
      model: "openai/gpt-6-astra",
      input: [{ role: "user", content: prompt }],
      text: { format: { type: "json_schema", name: "grade", schema, strict: true } },
    });
    let text = "";
    for await (const ev of stream) {
      if (ev.type === "response.output_text.delta") text += ev.delta;
    }
    const parsed = JSON.parse(text) as { checks: { label: string; ok: boolean }[]; fix: string; coach: string };
    const checks = task.rules.map((r, i) => ({ label: r.label, ok: parsed.checks.find((c) => c.label === r.label)?.ok ?? parsed.checks[i]?.ok ?? false }));
    const ok = checks.filter((c) => c.ok).length;
    const score = Math.round((ok / checks.length) * 100);
    const passed = score >= 80;
    return { score, passed, checks, fix: passed && !parsed.fix ? null : parsed.fix || null, coach: parsed.coach, byAi: true };
  } catch (e) {
    if (e instanceof GatewayError) console.error("AI grading failed", e.code, e.ids);
    else console.error("AI grading failed", e);
    return { ...fallback, coach: "", byAi: false };
  }
}
