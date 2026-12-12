import { describe, expect, it, vi } from "vitest";
import { generateSpeech } from "@lovable.dev/ai-gateway";
import { generateMayaSpeech } from "@/lib/maya-speech.server";

vi.mock("@lovable.dev/ai-gateway", () => ({ generateSpeech: vi.fn() }));

describe("Maya's consistent voice", () => {
  it("uses the welcome's Aoede voice and enthusiastic conversational style for dynamic text", async () => {
    vi.mocked(generateSpeech).mockResolvedValue({
      contentType: "audio/wav",
      body: new ReadableStream<Uint8Array>(),
      arrayBuffer: async () => new Uint8Array([1, 2, 3]).buffer,
      blob: async () => new Blob(),
      toResponse: () => new Response(),
    });
    const result = await generateMayaSpeech("Great try! Let's improve one detail together.");
    expect(generateSpeech).toHaveBeenCalledWith({
      model: "google/gemini-3.8-flash-tts",
      contents: [{ role: "user", parts: [{ text: "Great try! Let's improve one detail together.", speechMetadata: { style: expect.stringMatching(/genuinely excited.*Conversational and natural/) } }] }],
      generationConfig: { speechConfig: { voiceConfig: { voice: "Aoede" } } },
    });
    expect(result.audio).toBe("data:audio/wav;base64,AQID");
  });
});