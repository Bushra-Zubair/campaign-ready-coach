import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { CoachSays } from "./Avatar";
import { Greeting } from "./Greeting";
import { MayaCompanion } from "./MayaGuide";
import { extractCompetencies, guessTitle, type Competency } from "@/lib/competencies";
import { Upload, FileText } from "lucide-react";
import { CoachHub } from "./CoachHub";
import { modules, moduleLevel, type Progress } from "@/lib/modules";
import { Check, Plug, Sparkles, Award, ExternalLink } from "lucide-react";
import { interviewUrl, readInterviewResult, RESULT_PARAMS, MET_SCORE, type InterviewResult } from "@/lib/interview";

const steps = ["Job description", "Pre-screening", "AI Coach", "Post-screening", "Certificate"] as const;



type State = { started: boolean; jd: string; step: number; progress: Progress; pre?: InterviewResult | undefined; post?: InterviewResult | undefined };
const initial: State = { started: false, jd: "", step: 0, progress: {} };
const KEY = "coach-progress-v2";

export function Journey() {
  const [s, setS] = useState<State>(initial);
  useEffect(() => {
    const raw = localStorage.getItem(KEY);
    let next: State = raw ? { ...initial, ...(JSON.parse(raw) as Partial<State>) } : initial;
    // Coming back from Student Succeed's scorecard: the first attempt is the
    // pre-screening, a later one the post-screening.
    const result = readInterviewResult(window.location.search);
    if (result) {
      next = result.attempt === 1 || !next.pre
        ? { ...next, started: true, pre: result, step: Math.max(next.step, 2) }
        : { ...next, started: true, post: result, step: 4 };
      localStorage.setItem(KEY, JSON.stringify(next));
      const url = new URL(window.location.href);
      RESULT_PARAMS.forEach((p) => url.searchParams.delete(p));
      window.history.replaceState(null, "", url.toString());
    }
    setS(next);
  }, []);
  const update = (p: Partial<State>) =>
    setS((prev) => {
      const n = { ...prev, ...p };
      localStorage.setItem(KEY, JSON.stringify(n));
      return n;
    });

  if (!s.started) return <Landing onStart={() => update({ started: true })} />;
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card/60">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-2 font-semibold">
            <span className="grid size-8 place-items-center rounded-full bg-primary text-primary-foreground"><Sparkles className="size-4" aria-hidden /></span>
            Workforce Coach
          </div>
          <button className="text-sm text-muted-foreground underline-offset-4 hover:underline" onClick={() => { localStorage.removeItem(KEY); setS(initial); }}>
            Restart demo
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10">
        <nav aria-label="Progress" className="mb-10">
          <ol className="grid grid-cols-5 gap-2">
            {steps.map((label, i) => {
              const done = i < s.step, current = i === s.step;
              return (
                <li key={label}>
                  <button
                    disabled={i > s.step}
                    onClick={() => update({ step: i })}
                    aria-current={current ? "step" : undefined}
                    className="flex w-full flex-col items-center gap-2 text-center disabled:cursor-not-allowed"
                  >
                    <span className={`grid size-9 place-items-center rounded-full border-2 text-sm font-medium ${done ? "border-primary bg-primary text-primary-foreground" : current ? "border-primary text-primary" : "border-border text-muted-foreground"}`}>
                      {done ? <Check className="size-4" aria-hidden /> : i + 1}
                    </span>
                    <span className={`text-xs sm:text-sm ${current ? "font-medium" : "text-muted-foreground"}`}>{label}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        <MayaCompanion>
        {s.step === 0 && <UploadStep jd={s.jd} onJd={(jd) => update({ jd })} onNext={() => update({ step: 1 })} />}
        {s.step === 1 && <InterviewStep title="Pre-screening interview" desc="A short voice interview with Sarah, a senior marketing interviewer on Student Succeed. Your scores show where to start training." result={s.pre} onNext={() => update({ step: 2 })} />}
        {s.step === 2 && <CoachHub progress={s.progress} interview={s.pre} onProgress={(progress) => update({ progress })} onFinish={() => update({ step: 3 })} />}
        {s.step === 3 && <InterviewStep title="Post-screening interview" desc="The same interview again on Student Succeed, scored on the same skills, so you can see how far you have come." result={s.post} onNext={() => update({ step: 4 })} />}
        {s.step === 4 && <CertificateStep s={s} />}
        </MayaCompanion>
      </main>
    </div>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return <section className="rounded-3xl border-2 border-foreground bg-card p-6 shadow-pop sm:p-8">{children}</section>;
}

function SkillScores({ r, before }: { r: InterviewResult; before?: InterviewResult | undefined }) {
  const names = Object.fromEntries([...modules.map((m) => [m.id, m.competency] as const), ["teamwork", "Teamwork & communication"] as const]);
  return (
    <ul className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
      {Object.entries(r.skills).map(([slug, score]) => {
        const prev = before?.skills[slug];
        return (
          <li key={slug} className="flex items-center gap-2 rounded-xl bg-muted px-3 py-2">
            <span className={`size-2 rounded-full ${score >= MET_SCORE ? "bg-green-600" : "bg-amber-500"}`} aria-hidden />
            <span className="min-w-0 flex-1">{names[slug] ?? slug}</span>
            <span className="font-semibold tabular-nums">{score}</span>
            {prev !== undefined && <span className="w-9 text-right text-xs tabular-nums text-muted-foreground">{score - prev >= 0 ? `+${score - prev}` : score - prev}</span>}
          </li>
        );
      })}
    </ul>
  );
}

function InterviewStep({ title, desc, result, onNext }: { title: string; desc: string; result?: InterviewResult | undefined; onNext: () => void }) {
  const pre = title.startsWith("Pre");
  return (
    <Card>
      <CoachSays stage={title} text={result ? `Your interview is in! You scored ${result.overall} overall. Let's see what it tells us.` : pre ? "Before we practise, let's find your starting point. Do a short voice interview on Student Succeed, then come back here with your results." : "Look how far you've come! Do the interview once more on Student Succeed, and we'll compare it with your first one."} hint="The interview opens on Student Succeed. When your scorecard is ready, use its link back to Workforce Coach and your scores come with you." />
      <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-xs text-secondary-foreground"><Plug className="size-3.5" aria-hidden /> Powered by Student Succeed</div>
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="mt-2 max-w-xl text-muted-foreground">{desc}</p>
      {result ? (
        <>
          <p className="mt-6 text-sm text-muted-foreground">Overall interview score</p>
          <p className="text-4xl font-bold tabular-nums text-primary">{result.overall}</p>
          <SkillScores r={result} />
          <Button className="mt-6" onClick={onNext}>{pre ? "See my training plan" : "See my certificate"}</Button>
        </>
      ) : (
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Button asChild size="lg" className="rounded-full">
            <a href={interviewUrl()}><ExternalLink className="size-4" aria-hidden /> Start the interview on Student Succeed</a>
          </Button>
          <Button variant="ghost" size="sm" onClick={onNext}>Skip for now (demo)</Button>
        </div>
      )}
    </Card>
  );
}

function CertificateStep({ s }: { s: State }) {
  const all = modules.flatMap((m) => m.tasks.map((t) => s.progress[m.id]?.tasks[t.id]));
  const attempts = all.reduce((n, t) => n + (t?.attempts ?? 0), 0);
  const best = all.length ? Math.round(all.reduce((n, t) => n + (t?.best ?? 0), 0) / all.length) : 0;
  return (
    <Card>
      <div className="mx-auto max-w-lg py-6 text-center">
        <CoachSays stage="Your achievements" text={`Here's your journey so far! You've practised ${attempts} times. The skill list shows what you've mastered and what we can keep working on together.`} hint="A skill becomes competent when you've passed its quiz and every hands-on task. Demo skips don't complete those skills." />
        <Award className="mx-auto mt-2 size-10 text-primary" aria-hidden />
        <p className="mt-4 text-sm uppercase tracking-widest text-muted-foreground">Certificate of completion</p>
        <h1 className="mt-2 text-3xl font-bold">Digital Marketing Assistant</h1>
        <p className="mt-3 text-muted-foreground">Competency pathway</p>
        <ul className="mt-6 grid gap-2 text-left text-sm sm:grid-cols-2">
          {modules.map((m) => {
            const ok = moduleLevel(m, s.progress[m.id]) === "Competent";
            return <li key={m.id} className="flex items-center gap-2 rounded-xl bg-muted px-3 py-2"><span aria-hidden>{m.emoji}</span><span className="min-w-0 flex-1">{m.competency}</span>{ok ? <Check className="size-4 text-primary" aria-label="Competent" /> : <span className="text-xs text-muted-foreground">In progress</span>}</li>;
          })}
        </ul>
        {s.pre && s.post && (
          <div className="mt-6 rounded-xl border-2 border-foreground p-4 text-left">
            <p className="text-sm font-semibold">Interview score: {s.pre.overall} before training, {s.post.overall} after</p>
            <SkillScores r={s.post} before={s.pre} />
          </div>
        )}
        <dl className="mt-6 grid grid-cols-2 gap-4 rounded-xl bg-muted p-4 text-sm">
          <div><dt className="text-muted-foreground">Average best score</dt><dd className="text-xl font-semibold">{best}%</dd></div>
          <div><dt className="text-muted-foreground">Total attempts</dt><dd className="text-xl font-semibold">{attempts}</dd></div>
        </dl>
      </div>
    </Card>
  );
}

function Landing({ onStart }: { onStart: () => void }) {
  return (
    <main className="min-h-screen overflow-hidden bg-background">
      <div className="mx-auto grid max-w-5xl items-center gap-10 px-6 py-16 md:grid-cols-[1.2fr_1fr] md:py-24">
        <div>
          <p className="inline-flex rounded-full border-2 border-foreground bg-accent px-4 py-1.5 text-sm font-semibold">
            From job ad to job offer 🎯
          </p>
          <h1 className="mt-6 text-4xl font-bold leading-tight tracking-tight text-balance sm:text-6xl">
            Build your competencies, <span className="text-primary">land your dream job.</span>
          </h1>
          <p className="mt-5 max-w-lg text-lg text-muted-foreground">
            Upload the job description. Your AI coach Maya finds the skills you need, trains you with fun real-world tasks, and you walk away with a certificate.
          </p>
          <Button size="lg" onClick={onStart} className="mt-8 h-14 rounded-full border-2 border-foreground px-8 text-lg shadow-pop transition-transform hover:-translate-y-0.5">
            Let's go 🚀
          </Button>
          <ol className="mt-10 flex flex-wrap gap-2 text-sm">
            {["Upload job", "Quick chat", "Train with Maya", "Final chat", "Certificate"].map((t, i) => (
              <li key={t} className="rounded-full bg-card px-3 py-1 ring-1 ring-border">{i + 1}. {t}</li>
            ))}
          </ol>
        </div>
        <div className="relative mx-auto">
          <div className="absolute -inset-6 -z-0 rounded-full bg-secondary/40 blur-2xl" aria-hidden />
          <div className="relative flex flex-col items-center gap-4">
            <Greeting />
          </div>
        </div>
      </div>
    </main>
  );
}

function UploadStep({ jd, onJd, onNext }: { jd: string; onJd: (jd: string) => void; onNext: () => void }) {
  const [error, setError] = useState("");
  const comps: Competency[] = jd ? extractCompetencies(jd) : [];
  const readFile = async (f: File | undefined) => {
    if (!f) return;
    if (!/\.(txt|md)$/i.test(f.name)) { setError("For this demo, please upload a .txt file or paste the text."); return; }
    setError(""); onJd(await f.text());
  };
  const loadSample = async () => onJd(await (await fetch("/sample-job-description.txt")).text());

  if (!jd) return (
    <div className="space-y-6">
      <CoachSays stage="Let's meet your job" text="First things first! Share the job you're applying for and I'll figure out exactly what skills to practise." hint="Upload a text file, paste the description, or use the sample Digital Marketing Assistant job to explore the demo." />
      <Card>
        <h1 className="text-2xl font-bold">Upload the job description</h1>
        <label htmlFor="jd-file" className="mt-5 flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-primary/50 bg-primary/5 px-6 py-10 text-center hover:bg-primary/10">
          <Upload className="size-8 text-primary" aria-hidden />
          <span className="font-medium">Choose a file</span>
          <span className="text-sm text-muted-foreground">.txt file</span>
          <input id="jd-file" type="file" accept=".txt,.md" className="sr-only" onChange={(e) => void readFile(e.target.files?.[0])} />
        </label>
        {error && <p className="mt-3 text-sm text-destructive" role="alert">{error}</p>}
        <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
          <span className="text-muted-foreground">No file handy?</span>
          <Button variant="outline" size="sm" onClick={() => void loadSample()}><FileText className="size-4" aria-hidden /> Use the Digital Marketing Assistant job</Button>
        </div>
        <details className="mt-4 text-sm">
          <summary className="cursor-pointer text-muted-foreground">Or paste the text</summary>
          <Textarea aria-label="Job description text" rows={6} className="mt-2" onBlur={(e) => e.target.value.trim() && onJd(e.target.value)} />
        </details>
      </Card>
    </div>
  );

  return (
    <div className="space-y-6">
      <CoachSays stage="Your skills, mapped out" text={`Ooh, ${guessTitle(jd)}! I found ${comps.length} skills this job needs. Have a look, then let's find your starting point together.`} hint="Check that this is the right job description. You can change it before continuing to the first interview." />
      <Card>
        <p className="text-sm text-muted-foreground">Job you're applying for</p>
        <h1 className="text-2xl font-bold">{guessTitle(jd)}</h1>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {comps.map((c) => (
            <li key={c.name} className={`flex items-center gap-3 rounded-2xl border-2 px-4 py-3 ${c.inDemo ? "border-foreground bg-accent" : "border-border bg-muted"}`}>
              <span className="text-2xl" aria-hidden>{c.emoji}</span>
              <span className="min-w-0 flex-1 font-medium">{c.name}</span>
              <span className="text-xs text-muted-foreground">{c.inDemo ? "Today" : "Later"}</span>
            </li>
          ))}
        </ul>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button size="lg" className="rounded-full" onClick={onNext}>Looks good, continue</Button>
          <Button variant="ghost" onClick={() => onJd("")}>Upload a different job</Button>
        </div>
      </Card>
    </div>
  );
}
