import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { Loader2, Sparkles } from "lucide-react";
import { gradeWithAi } from "@/lib/grade.functions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Progress as Bar } from "@/components/ui/progress";
import { ArrowLeft, Check, Circle, RotateCcw, Lightbulb, Lock } from "lucide-react";
import { CoachSays } from "./Avatar";
import { CourseOverview } from "./CourseOverview";
import { recommendedModuleIds, type InterviewResult } from "@/lib/interview";
import {
  modules, gradeWrite, gradePickMany, gradeNumber, moduleLevel,
  type Module, type Task, type Grade, type Progress, type ModuleProgress,
} from "@/lib/modules";

const emptyMp: ModuleProgress = { lessons: false, quiz: false, tasks: {} };

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`rounded-3xl border-2 border-foreground bg-card p-6 shadow-pop sm:p-8 ${className}`}>{children}</section>;
}

export function CoachHub({ progress, interview, onProgress, onFinish }: { progress: Progress; interview?: InterviewResult | undefined; onProgress: (p: Progress) => void; onFinish: () => void }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const open = modules.find((m) => m.id === openId);
  const competent = modules.filter((m) => moduleLevel(m, progress[m.id]) === "Competent").length;
  const allDone = competent === modules.length;

  if (open) {
    return (
      <ModulePlayer
        m={open}
        mp={progress[open.id] ?? emptyMp}
        onChange={(mp) => onProgress({ ...progress, [open.id]: mp })}
        onBack={() => setOpenId(null)}
      />
    );
  }

  // Start with what the pre-screening interview found weakest, then the rest in course order.
  const recommended = recommendedModuleIds(interview);
  const ordered = [...recommended.map((id) => modules.find((m) => m.id === id)!).filter(Boolean), ...modules.filter((m) => !recommended.includes(m.id))];
  const next = ordered.find((m) => moduleLevel(m, progress[m.id]) !== "Competent");
  return (
    <div className="space-y-6">
      <CoachSays stage="Your personal plan" hint="Choose a skill, learn the ideas with me, then put them into practice. Your quiz and task results tell us what to work on next." text={allDone ? "You did it — every skill is green! You're ready for your final interview." : competent === 0 ? "Here's your personal development plan. Six course units, a twelve-week study calendar, and clear learning outcomes. We’ll learn, practise and review your evidence together — at your own pace!" : `Nice progress — ${competent} of ${modules.length} skills done! Next up: ${next?.competency ?? ""}.`} />

      <Card>
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4">
          <div className="min-w-0">
            <p className="text-sm text-muted-foreground">Your development plan</p>
            <h1 className="text-2xl font-bold">Digital Marketing Assistant</h1>
          </div>
          <p className="text-right text-sm"><span className="text-3xl font-bold text-primary">{competent}</span>/{modules.length} competent</p>
        </div>
        <Bar value={(competent / modules.length) * 100} className="mt-4 h-3" aria-label="Overall progress" />
        {next && <Button className="mt-4 rounded-full" onClick={() => setOpenId(next.id)}>Continue with Maya</Button>}
        <p className="mt-3 text-sm text-muted-foreground">Each skill goes <strong>Not started → Training → Competent</strong>. You become competent by passing the quiz and every hands-on task.</p>
      </Card>

      {recommended.length > 0 && (
        <Card>
          <p className="text-sm text-muted-foreground">From your pre-screening interview ({interview?.overall} overall)</p>
          <h2 className="text-xl font-bold">Start with these skills</h2>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {recommended.map((id) => {
              const m = modules.find((x) => x.id === id);
              if (!m) return null;
              return (
                <li key={id}>
                  <button onClick={() => setOpenId(id)} className="flex min-h-11 w-full items-center gap-3 rounded-2xl border-2 border-foreground bg-accent px-4 py-3 text-left hover:bg-accent/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <span className="text-2xl" aria-hidden>{m.emoji}</span>
                    <span className="min-w-0 flex-1 font-medium">{m.competency}</span>
                    <span className="text-sm tabular-nums text-muted-foreground">{interview?.skills[id]}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Card>
      )}

      <CourseOverview progress={progress} onOpen={setOpenId} />

      <Card className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="font-semibold">{allDone ? "All skills competent 🎉" : "Finish every skill to unlock your final interview"}</p>
          <p className="text-sm text-muted-foreground">Your results and attempts are saved as you go.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {!allDone && <Button variant="ghost" size="sm" onClick={onFinish}>Skip ahead (demo)</Button>}
          <Button disabled={!allDone} onClick={onFinish}>{allDone ? "Continue to post-screening" : <><Lock className="size-4" aria-hidden /> Locked</>}</Button>
        </div>
      </Card>
    </div>
  );
}

type Phase = { kind: "lesson"; i: number } | { kind: "quiz" } | { kind: "task"; i: number } | { kind: "done" };

function ModulePlayer({ m, mp, onChange, onBack }: { m: Module; mp: ModuleProgress; onChange: (mp: ModuleProgress) => void; onBack: () => void }) {
  const firstOpenTask = m.tasks.findIndex((t) => !mp.tasks[t.id]?.passed);
  const [phase, setPhase] = useState<Phase>(
    !mp.lessons ? { kind: "lesson", i: Math.max(0, m.lessons.findIndex((_, i) => !(mp.completedLessons ?? []).includes(i))) } : !mp.quiz ? { kind: "quiz" } : firstOpenTask >= 0 ? { kind: "task", i: firstOpenTask } : { kind: "done" },
  );
  const [coach, setCoach] = useState<string | null>(null);
  const stages = [
    { label: "Learn", done: mp.lessons, active: phase.kind === "lesson", go: () => { setCoach(null); setPhase({ kind: "lesson", i: 0 }); } },
    { label: "Quiz", done: mp.quiz, active: phase.kind === "quiz", go: () => { if (mp.lessons) { setCoach(null); setPhase({ kind: "quiz" }); } } },
    ...m.tasks.map((t, i) => ({ label: `Task ${i + 1}`, done: !!mp.tasks[t.id]?.passed, active: phase.kind === "task" && phase.i === i, go: () => { if (mp.quiz) { setCoach(null); setPhase({ kind: "task", i }); } } })),
  ];
  const defaultSay =
    phase.kind === "lesson" ? (phase.i === 0 ? m.coachIntro : `Let's look at ${m.lessons[phase.i]?.title.toLowerCase() ?? "the next idea"}. ${m.lessons[phase.i]?.tip ?? "Read the example, then we'll practise it together."}`)
    : phase.kind === "quiz" ? "Quick check! No pressure — pick an answer and I'll explain."
    : phase.kind === "task" ? `Hands-on time! ${m.tasks[phase.i]?.scenario ?? ""} ${m.tasks[phase.i]?.prompt ?? ""}`
    : `Amazing — you're now competent in ${m.competency}! 🎉`;

  return (
    <div className="space-y-6">
      <button onClick={onBack} className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"><ArrowLeft className="size-4" aria-hidden /> Back to my plan</button>
      <div className="flex items-center gap-3">
        <span className="text-4xl" aria-hidden>{m.emoji}</span>
        <div className="min-w-0"><p className="text-sm text-muted-foreground">{m.competency}</p><h1 className="text-2xl font-bold">{m.title}</h1></div>
      </div>
      <ol className="flex flex-wrap gap-2" aria-label="Module steps">
        {stages.map((s) => (
          <li key={s.label}>
            <button onClick={s.go} aria-current={s.active ? "step" : undefined} className={`flex items-center gap-1.5 rounded-full border-2 px-3 py-1 text-sm ${s.active ? "border-foreground bg-card font-semibold" : s.done ? "border-transparent bg-primary text-primary-foreground" : "border-transparent bg-muted text-muted-foreground"}`}>
              {s.done && <Check className="size-3.5" aria-hidden />} {s.label}
            </button>
          </li>
        ))}
      </ol>

      <CoachSays stage={phase.kind === "lesson" ? `Learn with me · ${phase.i + 1}/${m.lessons.length}` : phase.kind === "quiz" ? "Let's check your understanding" : phase.kind === "task" ? `Let's practise · ${phase.i + 1}/${m.tasks.length}` : "Celebrate your progress"} hint={phase.kind === "lesson" ? m.lessons[phase.i]?.tip ?? "Read the example and think about how you would use it in this job." : phase.kind === "task" ? taskHelp(m.tasks[phase.i]) : "First, read the question. Next, compare the choices with what we learned. Pick your answer and I'll explain the feedback. You can always try again."} text={coach ?? defaultSay} />

      {phase.kind === "lesson" && (() => {
        const l = m.lessons[phase.i];
        if (!l) return null;
        const last = phase.i === m.lessons.length - 1;
        return (
          <Card>
            <p className="text-sm text-muted-foreground">Lesson {phase.i + 1} of {m.lessons.length}</p>
            <h2 className="mt-1 text-xl font-bold">{l.title}</h2>
            <p className="mt-3 text-lg leading-relaxed">{l.body}</p>
            {l.tip && <p className="mt-4 flex gap-2 rounded-2xl bg-accent px-4 py-3 text-sm text-accent-foreground"><Lightbulb className="size-4 shrink-0" aria-hidden /> {l.tip}</p>}
            <div className="mt-6 flex gap-3">
              {phase.i > 0 && <Button variant="outline" onClick={() => { setCoach(null); setPhase({ kind: "lesson", i: phase.i - 1 }); }}>Back</Button>}
              <Button onClick={() => {
                setCoach(null);
                const completedLessons = [...new Set([...(mp.completedLessons ?? []), phase.i])];
                const lessons = mp.lessons || m.lessons.every((_, i) => completedLessons.includes(i));
                onChange({ ...mp, completedLessons, lessons });
                if (last && lessons) setPhase({ kind: "quiz" });
                else setPhase({ kind: "lesson", i: last ? Math.max(0, m.lessons.findIndex((_, i) => !completedLessons.includes(i))) : phase.i + 1 });
              }}>
                {last ? "Take the quiz" : "Next"}
              </Button>
            </div>
          </Card>
        );
      })()}

      {phase.kind === "quiz" && <QuizView m={m} onGuide={setCoach} onPass={() => { onChange({ ...mp, quiz: true }); setCoach(null); setPhase({ kind: "task", i: 0 }); }} />}

      {phase.kind === "task" && (() => {
        const t = m.tasks[phase.i];
        if (!t) return null;
        const tp = mp.tasks[t.id] ?? { attempts: 0, passed: false, best: 0 };
        return (
          <TaskView
            key={t.id}
            moduleId={m.id}
            task={t}
            index={phase.i}
            total={m.tasks.length}
            attempts={tp.attempts}
            passedBefore={tp.passed}
            onGuide={setCoach}
            onGraded={(g) => {
              onChange({ ...mp, tasks: { ...mp.tasks, [t.id]: { attempts: tp.attempts + 1, passed: tp.passed || g.passed, best: Math.max(tp.best, g.score) } } });
              setCoach(g.coach ? (g.passed ? g.coach : `${g.coach} One thing to fix: ${g.fix ?? ""}`) : g.passed ? "Yes!! That's exactly it. You're getting really good at this." : `Good try! Here's one thing to fix: ${g.fix ?? ""}`);
            }}
            onNext={() => {
              setCoach(null);
              setPhase(phase.i + 1 < m.tasks.length ? { kind: "task", i: phase.i + 1 } : { kind: "done" });
            }}
          />
        );
      })()}

      {phase.kind === "done" && (
        <Card className="text-center">
          <p className="text-5xl" aria-hidden>🏅</p>
          <h2 className="mt-3 text-2xl font-bold">{m.competency}: Competent</h2>
          <ul className="mx-auto mt-5 max-w-sm space-y-1 text-left text-sm">
            {m.tasks.map((t) => <li key={t.id} className="flex justify-between"><span>{t.title}</span><span className="text-muted-foreground">{mp.tasks[t.id]?.attempts ?? 0} attempt(s) · best {mp.tasks[t.id]?.best ?? 0}%</span></li>)}
          </ul>
          <Button className="mt-6" onClick={onBack}>Back to my plan</Button>
        </Card>
      )}
    </div>
  );
}

function taskHelp(task: Task | undefined) {
  if (!task) return "Read the instructions, try your answer, and we'll improve it together.";
  return task.kind === "number"
    ? `First, find the numbers in the task. ${task.hint} Then enter your result and tap Check my work. We'll check it together!`
    : `First, read the scenario and keep its facts beside you. Your task is: ${task.prompt} Next, focus on the audience and what you want them to do. Try your answer, then check your work with me.`;
}

function QuizView({ m, onPass, onGuide }: { m: Module; onPass: () => void; onGuide: (text: string) => void }) {
  const [answers, setAnswers] = useState<(number | null)[]>(m.quiz.map(() => null));
  const allRight = m.quiz.every((q, i) => answers[i] === q.answer);
  return (
    <Card>
      <h2 className="text-xl font-bold">Quick quiz</h2>
      <div className="mt-4 space-y-6">
        {m.quiz.map((item, qi) => {
          const a = answers[qi];
          return (
            <fieldset key={item.q}>
              <legend className="mb-2 font-medium">{qi + 1}. {item.q}</legend>
              <div className="grid gap-2">
                {item.options.map((o, oi) => (
                  <label key={o} className={`flex cursor-pointer items-center gap-3 rounded-2xl border-2 px-4 py-2.5 text-sm ${a === oi ? (oi === item.answer ? "border-primary bg-primary/10" : "border-destructive bg-destructive/5") : "border-border"}`}>
                    <input type="radio" name={`${m.id}-q${qi}`} className="accent-[var(--primary)]" checked={a === oi} onChange={() => { setAnswers((x) => x.map((v, i) => (i === qi ? oi : v))); onGuide(oi === item.answer ? `Yes, that's it! ${item.why}` : `Not quite, and that's okay! Let's think about this: ${item.q} Read the choices again and give it another go.`); }} />
                    {o}
                  </label>
                ))}
              </div>
              {a !== null && a !== undefined && <p className={`mt-2 text-sm ${a === item.answer ? "text-primary" : "text-destructive"}`} role="status">{a === item.answer ? `Right! ${item.why}` : "Not quite — try another one."}</p>}
            </fieldset>
          );
        })}
      </div>
      <Button className="mt-6" disabled={!allRight} onClick={onPass}>Start hands-on tasks</Button>
    </Card>
  );
}

type ShownGrade = Grade & { coach?: string; byAi?: boolean };

function TaskView({ moduleId, task, index, total, attempts, passedBefore, onGraded, onNext, onGuide }: {
  moduleId: string; task: Task; index: number; total: number; attempts: number; passedBefore: boolean; onGraded: (g: ShownGrade) => void; onNext: () => void; onGuide: (text: string) => void;
}) {
  const grader = useServerFn(gradeWithAi);
  const ai = useMutation({ mutationFn: grader });
  const [text, setText] = useState("");
  const [choice, setChoice] = useState<number | null>(null);
  const [picked, setPicked] = useState<number[]>([]);
  const [num, setNum] = useState("");
  const [grade, setGrade] = useState<ShownGrade | null>(null);

  const check = async () => {
    onGuide("I'm looking over your work now. We'll celebrate what's working and find one useful next step together!");
    let g: ShownGrade;
    if (task.kind === "write") {
      try { g = await ai.mutateAsync({ data: { moduleId, taskId: task.id, answer: text } }); }
      catch { g = gradeWrite(task.rules, text); }
    } else if (task.kind === "choose") {
      const ok = choice === task.answer;
      g = { score: ok ? 100 : 0, passed: ok, fix: ok ? null : (task.options[choice ?? 0]?.feedback ?? null), checks: [{ label: "Best choice", ok }] };
    } else if (task.kind === "pickMany") g = gradePickMany(task.options, task.correct, picked);
    else g = gradeNumber(task.answer, task.tolerance, parseFloat(num.replace(",", ".")), task.hint);
    setGrade(g);
    onGraded(g);
  };
  const ready = task.kind === "write" ? text.trim().length > 3 : task.kind === "choose" ? choice !== null : task.kind === "pickMany" ? picked.length > 0 : num.trim() !== "";

  return (
    <Card>
      <p className="text-sm text-muted-foreground">Hands-on task {index + 1} of {total} · attempts: {attempts}</p>
      <h2 className="mt-1 text-xl font-bold">{task.title}</h2>
      <p className="mt-3 rounded-2xl bg-muted px-4 py-3 text-sm"><strong>Scenario:</strong> {task.scenario}</p>
      {task.kind === "number" && task.data && (
        <dl className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {task.data.map(([k, v]) => <div key={k} className="rounded-2xl border-2 border-border px-3 py-2"><dt className="text-xs text-muted-foreground">{k}</dt><dd className="text-lg font-bold">{v}</dd></div>)}
        </dl>
      )}
      <p className="mt-4 font-medium" id={`${task.id}-prompt`}>{task.prompt}</p>

      <div className="mt-3" onFocus={() => { if (!grade) onGuide(`You've got this! ${task.prompt} Take your time, then tap Check my work when you're ready.`); }}>
        {task.kind === "write" && (
          <>
            <Textarea aria-labelledby={`${task.id}-prompt`} rows={task.id === "ad-headline" ? 2 : 6} value={text} onChange={(e) => setText(e.target.value)} placeholder={task.placeholder ?? "Type here…"} />
            <p className="mt-1 text-right text-xs text-muted-foreground">{text.trim().length} characters</p>
          </>
        )}
        {task.kind === "choose" && (
          <div className="grid gap-2" role="radiogroup" aria-labelledby={`${task.id}-prompt`}>
            {task.options.map((o, i) => (
              <label key={o.text} className={`flex cursor-pointer items-center gap-3 rounded-2xl border-2 px-4 py-3 text-sm ${choice === i ? "border-primary bg-primary/5" : "border-border"}`}>
                <input type="radio" name={task.id} className="accent-[var(--primary)]" checked={choice === i} onChange={() => setChoice(i)} /> {o.text}
              </label>
            ))}
          </div>
        )}
        {task.kind === "pickMany" && (
          <div className="flex flex-wrap gap-2" role="group" aria-labelledby={`${task.id}-prompt`}>
            {task.options.map((o, i) => {
              const on = picked.includes(i);
              return (
                <button key={o} type="button" aria-pressed={on} onClick={() => setPicked((p) => (on ? p.filter((x) => x !== i) : [...p, i]))} className={`rounded-full border-2 px-4 py-2 text-sm ${on ? "border-foreground bg-accent font-medium" : "border-border bg-card"}`}>
                  {on && "✓ "}{o}
                </button>
              );
            })}
          </div>
        )}
        {task.kind === "number" && (
          <div className="flex items-center gap-2">
            <Input aria-labelledby={`${task.id}-prompt`} inputMode="decimal" className="w-32" value={num} onChange={(e) => setNum(e.target.value)} />
            <span>{task.unit}</span>
          </div>
        )}
      </div>

      <div className="mt-5 flex flex-wrap gap-3">
        <Button disabled={!ready || ai.isPending} onClick={() => void check()}>
          {ai.isPending ? <><Loader2 className="size-4 animate-spin" aria-hidden /> Maya is reading your work…</> : task.kind === "write" ? <><Sparkles className="size-4" aria-hidden /> Check with AI</> : "Check my work"}
        </Button>
        {(passedBefore || grade?.passed) && <Button variant="outline" onClick={onNext}>{index + 1 < total ? "Next task" : "Finish module"}</Button>}
      </div>

      {grade && (
        <div className="mt-6 rounded-2xl border-2 p-5" role="status" aria-live="polite">
          <div className="flex items-center justify-between gap-4">
            <p className="font-semibold">{grade.passed ? "Passed! 🎉" : "Almost there"}</p>
            <span className="text-2xl font-bold text-primary">{grade.score}%</span>
          </div>
          <Bar value={grade.score} className="mt-3" aria-label="Score" />
          {task.kind === "write" && <p className="mt-2 text-xs text-muted-foreground">{grade.byAi ? "✨ Checked by AI" : "Checked with quick rules (AI unavailable right now)"}</p>}
          {grade.fix && <p className="mt-4 rounded-xl bg-accent px-4 py-3 text-sm text-accent-foreground"><strong>One thing to fix:</strong> {grade.fix}</p>}
          {task.kind === "choose" && grade.passed && <p className="mt-3 text-sm">{task.options[task.answer]?.feedback}</p>}
          {grade.checks.length > 1 && (
            <details className="mt-4 text-sm">
              <summary className="cursor-pointer text-muted-foreground">See all checks</summary>
              <ul className="mt-2 space-y-1">
                {grade.checks.map((c) => <li key={c.label} className="flex items-center gap-2">{c.ok ? <Check className="size-4 text-primary" aria-label="OK" /> : <Circle className="size-4 text-muted-foreground" aria-label="Needs work" />} {c.label}</li>)}
              </ul>
            </details>
          )}
          {!grade.passed && <Button variant="ghost" className="mt-3" onClick={() => { setGrade(null); onGuide(`Let's improve just one thing: ${grade.fix ?? "revisit the task instructions"}. Your work is still here, so make that change and we'll check it again.`); }}><RotateCcw className="size-4" aria-hidden /> Try again</Button>}
        </div>
      )}
    </Card>
  );
}
