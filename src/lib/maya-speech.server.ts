import { Buffer } from "node:buffer";
import { generateSpeech } from "@lovable.dev/ai-gateway";
import { MAYA_MODEL, MAYA_STYLE, MAYA_VOICE } from "./maya-voice";

export async function generateMayaSpeech(text: string) {
  const result = await generateSpeech({
    model: MAYA_MODEL,
    contents: [{ role: "user", parts: [{ text, speechMetadata: { style: MAYA_STYLE } }] }],
    generationConfig: { speechConfig: { voiceConfig: { voice: MAYA_VOICE } } },
  });
  const bytes = await result.arrayBuffer();
  return { audio: `data:${result.contentType};base64,${Buffer.from(bytes).toString("base64")}` };
}