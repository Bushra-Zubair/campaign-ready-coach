import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { aiGradeWrite } from "./grade.server";

export const gradeWithAi = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ moduleId: z.string().max(50), taskId: z.string().max(50), answer: z.string().min(1).max(3000) }).parse(d))
  .handler(async ({ data }) => aiGradeWrite(data.moduleId, data.taskId, data.answer));
