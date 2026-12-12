import { streamResponse, GatewayError } from "@lovable.dev/ai-gateway";
import { fallbackSuggestions, withCoreRole, type ChatMessage, type RoleSuggestion } from "./career-chat";

const schema = {
  type: "object", additionalProperties: false, required: ["reply", "suggestions"],
  properties: {
    reply: { type: "string" },
    suggestions: { type: "array", items: { type: "object", additionalProperties: false, required: ["title", "reason", "skills"], properties: { title: { type: "string" }, reason: { type: "string" }, skills: { type: "array", items: { type: "string" } } } } },
  },
};

export async function careerChat(messages: ChatMessage[]): Promise<{ reply: string; suggestions: RoleSuggestion[] }> {
  const userTurns = messages.filter((m) => m.role === "user");
  const ready = userTurns.length >= 3;
  const transcript = messages.map((m) => `${m.role === "maya" ? "Maya" : "Applicant"}: ${m.text}`).join("\n");
  const prompt = `You are Maya, a warm, excited, friendly career coach in the SkillsReady AI app. Chat with an applicant to suggest job options.
Ask one short question at a time (enjoyment, experience, skills, kind of work wanted). Keep replies to 1-2 short, conversational sentences.
${ready ? "You now know enough: give a short excited reply and exactly 3 entry-level job suggestions. One MUST be \"Digital Marketing Assistant\". Each has a 1-sentence reason tied to what they said, and 3 short skill names." : "Do not suggest jobs yet: return an empty suggestions array, unless the applicant explicitly asks for suggestions now (then give 3, including \"Digital Marketing Assistant\")."}

Conversation:
${transcript}

Return JSON with reply and suggestions.`;
  try {
    const stream = await streamResponse({
      model: "openai/gpt-6-astra",
      input: [{ role: "user", content: prompt }],
      text: { format: { type: "json_schema", name: "chat", schema, strict: true } },
    });
    let text = "";
    for await (const ev of stream) if (ev.type === "response.output_text.delta") text += ev.delta;
    const parsed = JSON.parse(text) as { reply: string; suggestions: RoleSuggestion[] };
    return { reply: parsed.reply, suggestions: parsed.suggestions.length ? withCoreRole(parsed.suggestions) : [] };
  } catch (e) {
    console.error("Career chat failed", e instanceof GatewayError ? e.code : e);
    if (ready) return { reply: "Thanks for sharing! Here are three jobs I think you'd love.", suggestions: fallbackSuggestions(userTurns.map((m) => m.text).join(" ")) };
    return { reply: ["Love it! What experience do you have so far, even school or hobby projects?", "Nice! Which skills or tools are you most comfortable with?"][userTurns.length - 1] ?? "Tell me a bit more!", suggestions: [] };
  }
}
