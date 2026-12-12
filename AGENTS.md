<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- Coach modules, task data and grading rules live in src/lib/modules.ts (social post rules in assess.ts), tested in src/test; keep them pure so an AI grader can replace them later.
- Prototype progress is kept in browser storage (key coach-progress-v2); move to Lovable Cloud when real accounts are needed.
- Written tasks are graded by AI (src/lib/grade.server.ts via gradeWithAi server function, Lovable AI Gateway, model openai/gpt-6-astra) using each task's rule labels as the rubric; the rule-based grader in modules.ts is the fallback when AI fails.
- Maya's landing hello uses a generated audio asset; all later speech uses the same Aoede voice and delivery through maya-speech.functions.ts and useMayaVoice, never device voices. Media playback drives her mouth; Stop must discard late playback after instruction changes, and replay uses a bounded session cache to avoid regeneration.
- MayaCompanion owns one guide panel for the started journey; CoachSays publishes context through GuidanceContext, and lesson, quiz and task events refresh it. Keep guidance beside the work rather than adding chat history or a message composer.
- Narrate new guidance and requested hints automatically in the companion only (disable the publisher's voice) to avoid overlapping speech; Stop cancels the current instruction, and autoplay rejection offers a one-time enable control.
- Keep academic syllabus, study scheduling and derived session completion in src/lib/curriculum.ts; derive progress from learning and assessment evidence so a calendar never grants competency itself.
- Step 1 is a career chat with Maya (src/components/coach/MayaChat.tsx, src/lib/career-chat*.ts, AI via chatWithMaya) — the only place a message composer is allowed; it replaced the pre-screening placeholder. Step 2 job search uses the built-in catalog src/lib/job-catalog.ts (no live job board yet). Progress key is now coach-progress-v3.
