import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { careerChat } from "./career-chat.server";

export const chatWithMaya = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ messages: z.array(z.object({ role: z.enum(["maya", "user"]), text: z.string().max(1500) })).min(1).max(30) }).parse(d))
  .handler(async ({ data }) => careerChat(data.messages));
