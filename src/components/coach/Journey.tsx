import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { CoachSays } from "./Avatar";
import { Greeting } from "./Greeting";
import { MayaCompanion } from "./MayaGuide";
import { extractCompetencies, guessTitle, type Competency } from "@/lib/competencies";
import { Upload, FileText, Search } from "lucide-react";
import { MayaChat } from "./MayaChat";
import { searchJobs } from "@/lib/job-catalog";
import type { ChatMessage, RoleSuggestion } from "@/lib/career-chat";
import { CoachHub } from "./CoachHub";
import { modules, moduleLevel, type Progress } from "@/lib/modules";
import { Check, Plug, Sparkles, Award } from "lucide-react";

const steps = ["Chat with Maya", "Find a job", "AI Coach", "Post-screening", "Certificate"] as const;



type State = { started: boolean; jd: string; step: number; progress: Progress; chat: ChatMessage[]; suggestions: RoleSuggestion[]; role: string };
const initial: State = { started: false, jd: "", step: 0, progress: {}, chat: [], suggestions: [], role: "" };
const KEY = "coach-progress-v3";

export function Journey() {
  const [s, setS] = useState<State>(initial);
  useEffect(() => {
    const raw = localStorage.getItem(KEY);
    if (raw) setS({ ...initial, ...(JSON.parse(raw) as Partial<State>) });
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
        {s.step === 0 && <MayaChat chat={s.chat} suggestions={s.suggestions} onChange={(chat, suggestions) => update({ chat, suggestions })} onPick={(role) => update({ role, step: 1 })} />}
        {s.step === 1 && <UploadStep jd={s.jd} role={s.role} onJd={(jd) => update({ jd })} onNext={() => update({ step: 2 })} />}
        {s.step === 2 && <CoachHub progress={s.progress} onProgress={(progress) => update({ progress })} onFinish={() => update({ step: 3 })} />}
        {s.step === 3 && <PluginStep title="Post-screening interview" desc="A final conversation to confirm the applicant is ready for the role. Powered by our partner's interview tool." onNext={() => update({ step: 4 })} />}
        {s.step === 4 && <CertificateStep s={s} />}
        </MayaCompanion>
      </main>
    </div>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return <section className="rounded-3xl border-2 border-foreground bg-card p-6 shadow-pop sm:p-8">{children}</section>;
}

function PluginStep({ title, desc, onNext }: { title: string; desc: string; onNext: () => void }) {
  return (
    <Card>
      <CoachSays stage={title} text={"Look how far you've come! This final interview will help you show what you've learned. For now, use the demo button to see your certificate."} hint="The interview is a partner-tool placeholder. The demo button only moves you to the next screen; it doesn't assess an interview." />
      <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-xs text-secondary-foreground"><Plug className="size-3.5" aria-hidden /> Connected module · placeholder</div>
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="mt-2 max-w-xl text-muted-foreground">{desc}</p>
      <div className="mt-6 grid place-items-center rounded-xl border-2 border-dashed px-6 py-12 text-center text-sm text-muted-foreground">
        The partner interview will appear here once it's connected.
      </div>
      <Button className="mt-6" onClick={onNext}>Mark as complete (demo)</Button>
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
            {["Chat with Maya", "Find a job", "Train with Maya", "Final chat", "Certificate"].map((t, i) => (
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

function UploadStep({ jd, role, onJd, onNext }: { jd: string; role: string; onJd: (jd: string) => void; onNext: () => void }) {
  const [error, setError] = useState("");
  const [q, setQ] = useState(role);
  const results = searchJobs(q);
  const comps: Competency[] = jd ? extractCompetencies(jd) : [];
  const readFile = async (f: File | undefined) => {
    if (!f) return;
    if (!/\.(txt|md)$/i.test(f.name)) { setError("For this demo, please upload a .txt file or paste the text."); return; }
    setError(""); onJd(await f.text());
  };
  const loadSample = async () => onJd(await (await fetch("/sample-job-description.txt")).text());

  if (!jd) return (
    <div className="space-y-6">
      <CoachSays stage="Let's find your job" text={role ? `Great pick! Here are ${role} jobs and similar ones. Open one that looks exciting and I'll find the skills it needs.` : "Search for a job that interests you, and I'll figure out exactly what skills to practise."} hint="Type a job title or skill in the search box, open a job to read it, then press Use this job. You can also upload or paste your own." />
      <Card>
        <h1 className="text-2xl font-bold">Find a job</h1>
        <label htmlFor="job-search" className="mt-5 block text-sm font-medium">Search jobs</label>
        <div className="relative mt-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <input id="job-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. social media, design, Google Ads" className="h-11 w-full rounded-xl border-2 bg-background pl-9 pr-3" />
        </div>
        <p className="mt-2 text-sm text-muted-foreground" role="status">{results.length} {results.length === 1 ? "job" : "jobs"} found</p>
        <ul className="mt-3 space-y-3">
          {results.map((j) => (
            <li key={j.id}>
              <details className="rounded-2xl border-2 bg-background p-4">
                <summary className="cursor-pointer"><span className="font-semibold">{j.title}</span> <span className="text-sm text-muted-foreground">· {j.company} · {j.location}</span><span className="block text-sm text-muted-foreground">{j.summary}</span></summary>
                <pre className="mt-3 max-h-60 overflow-y-auto whitespace-pre-wrap font-sans text-sm">{j.text}</pre>
                <Button size="sm" className="mt-3 rounded-full" onClick={() => onJd(j.text)}>Use this job</Button>
              </details>
            </li>
          ))}
        </ul>
      </Card>
      <Card>
        <h2 className="text-xl font-bold">Or upload your own job description</h2>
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
      <CoachSays stage="Your skills, mapped out" text={`Ooh, ${guessTitle(jd)}! I found ${comps.length} skills this job needs. Have a look, then let's start training together.`} hint="Check that this is the right job description. You can change it before continuing to training." />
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
          <Button variant="ghost" onClick={() => onJd("")}>Choose a different job</Button>
        </div>
      </Card>
    </div>
  );
}
