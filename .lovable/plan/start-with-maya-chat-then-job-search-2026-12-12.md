# Start with Maya chat, then job search

## New order of steps
```text
1 Chat with Maya  ->  2 Find a job  ->  3 AI Coach  ->  4 Post-screening  ->  5 Certificate
```
The current step 1 (Upload job description) and step 2 (Pre-screening placeholder) are swapped. The pre-screening step becomes a real chat with Maya.

## Step 1: Chat with Maya
- Maya opens with a short greeting and asks a few friendly questions, one at a time: what you enjoy, your experience, your skills, and the kind of work you want.
- You reply by typing (quick-reply chips like "I love writing" or "I'm new to marketing" are also offered).
- After a few answers, Maya suggests 3 job options as cards. Each card shows a title, why it fits you, and the main skills it needs. Digital Marketing Assistant is always one of them, because that is the job the training covers today.
- You pick one and press "Find jobs like this". Maya speaks her messages in her usual voice, with Stop.

## Step 2: Find a job
- A search box is prefilled with the job you picked. Results are job descriptions you can click to read.
- Pick one ("Use this job"), or still upload or paste your own, or use the sample job, as today.
- Once a job is chosen, the existing skills list appears, then "Continue" goes to the AI Coach.

## What stays the same
- AI Coach, Post-screening placeholder, certificate, Maya's look and voice, and saved progress.

## Technical details
- `src/components/coach/Journey.tsx`: new step labels and order; landing tags updated to "Chat with Maya, Find a job, Train with Maya, Final chat, Certificate". Saved state gains `chat` (messages) and `pickedRole`; storage key bumped to `coach-progress-v3` so old saves don't land on the wrong step.
- New `src/components/coach/MayaChat.tsx`: chat list + input, streamed replies.
- New `src/lib/career-chat.server.ts` + `career-chat.functions.ts`: `streamResponse` with `openai/gpt-6-astra`; system prompt asks Maya to ask up to 4 questions, then return 3 role suggestions as structured JSON (title, reason, skills). Rule-based fallback suggestions if AI fails.
- Job search: a built-in catalog `src/lib/job-catalog.ts` of about 8 realistic sample job descriptions (marketing and related roles), filtered by the search text. No live job board, since that needs an outside service and key.
- `UploadStep` becomes `FindJobStep` reusing the existing upload/paste/sample code.
- AGENTS.md: note that the guidance panel rule has one exception, the step 1 career chat. Update memory `feature/coach-flow.md` with the new order.
- Tests: job catalog search filtering and fallback suggestions always include Digital Marketing Assistant.

## Optional ideas
- Connect a real job board later for live listings.
