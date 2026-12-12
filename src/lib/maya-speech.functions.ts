import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { generateMayaSpeech } from "./maya-speech.server";

export const speakWithMaya = createServerFn({ method: "POST" })
  .inputValidator((data) => z.object({ text: z.string().trim().min(1).max(1200) }).parse(data))
  .handler(async ({ data }) => generateMayaSpeech(data.text));