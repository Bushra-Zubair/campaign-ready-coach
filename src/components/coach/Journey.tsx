import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Avatar, CoachSays } from "./Avatar";
import { extractCompetencies, guessTitle, type Competency } from "@/lib/competencies";
import { Upload, FileText } from "lucide-react";
import { assessPost, brief } from "@/lib/assess";
import { Check, Circle, Plug, Sparkles, Award, BookOpen, PenLine, ClipboardCheck, RotateCcw } from "lucide-react";

const steps = ["Job description", "Pre-screening", "AI Coach", "Post-screening", "Certificate"] as const;



type State = { started: boolean; jd: string; step: number; attempts: number; bestScore: number; quizDone: boolean; passed: boolean };
const initial: State = { started: false, jd: "", step: 0, attempts: 0, bestScore: 0, quizDone: false, passed: false };
const KEY = "coach-progress-v1";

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

      <main className="mx-auto max-w-4xl px-6 py-10">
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

        {s.step === 0 && <UploadStep jd={s.jd} onJd={(jd) => update({ jd })} onNext={() => update({ step: 1 })} />}
        {s.step === 1 && <PluginStep title="Pre-screening interview" desc="A short conversation to understand the applicant's starting point. This step will be powered by our partner's interview tool." onNext={() => update({ step: 2 })} />}
        {s.step === 2 && <CoachStep s={s} update={update} />}
        {s.step === 3 && <PluginStep title="Post-screening interview" desc="A final conversation to confirm the applicant is ready for the role. Powered by our partner's interview tool." onNext={() => update({ step: 4 })} />}
        {s.step === 4 && <CertificateStep s={s} />}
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

const quiz = [
  { q: "What must every event post include?", options: ["A funny joke", "Date, time, place and how to register", "Lots of hashtags"], answer: 1 },
  { q: "Who is this workshop for?", options: ["Professional artists", "Complete beginners", "Kids only"], answer: 1 },
];

function CoachStep({ s, update }: { s: State; update: (p: Partial<State>) => void }) {
  const [phase, setPhase] = useState<"teach" | "practice">(s.quizDone ? "practice" : "teach");
  const [answers, setAnswers] = useState<(number | null)[]>([null, null]);
  const [post, setPost] = useState("");
  const [result, setResult] = useState<ReturnType<typeof assessPost> | null>(null);
  const quizCorrect = answers.every((a, i) => a === quiz[i]?.answer);

  const plan = [
    { label: "Learn", icon: BookOpen, done: s.quizDone },
    { label: "Practice", icon: PenLine, done: s.attempts > 0 },
    { label: "Pass", icon: ClipboardCheck, done: s.passed },
  ];

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex items-start gap-4">
          <Avatar size={56} />
          <div className="min-w-0">
            <p className="text-sm text-muted-foreground">Your coach, Maya</p>
            <h1 className="text-2xl font-semibold">Module 1 · Writing a post that gets bookings</h1>
            <ol className="mt-4 flex flex-wrap gap-2 text-sm">
              {plan.map((p) => (
                <li key={p.label} className={`flex items-center gap-1.5 rounded-full px-3 py-1 ${p.done ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
                  {p.done ? <Check className="size-3.5" aria-hidden /> : <p.icon className="size-3.5" aria-hidden />} {p.label}
                </li>
              ))}
              <li className="px-1 py-1 text-muted-foreground">· about 15 min</li>
            </ol>
          </div>
        </div>
      </Card>

      <CoachSays text={phase === "teach" ? "Hi, I'm Maya! A local studio needs more people at its free workshop. Let's learn what makes a post work — then you'll write one. Ready?" : result ? (result.passed ? "Woohoo! That post would fill the room. You nailed it!" : `So close! ${result.fix ?? ""} You've got this.`) : "Your turn! Write a friendly post. Don't forget the date, time, place and how to sign up."} />
      {phase === "teach" && (
        <Card>
          <h2 className="text-lg font-medium">The brief</h2>
          <p className="mt-2 text-muted-foreground">
            {brief.business} wants more sign-ups for its {brief.event}. A good post is friendly, gets every detail right, and tells people exactly what to do next.
          </p>
          <dl className="mt-5 grid gap-3 rounded-xl bg-muted p-4 text-sm sm:grid-cols-2">
            {([["When", `${brief.date}, ${brief.time}`], ["Where", brief.place], ["Who", brief.audience], ["Register", brief.link]] as const).map(([k, v]) => (
              <div key={k}><dt className="text-muted-foreground">{k}</dt><dd className="font-medium">{v}</dd></div>
            ))}
          </dl>
          <h2 className="mt-8 text-lg font-medium">Quick check</h2>
          <div className="mt-3 space-y-5">
            {quiz.map((item, qi) => (
              <fieldset key={item.q}>
                <legend className="mb-2 text-sm font-medium">{item.q}</legend>
                <div className="grid gap-2">
                  {item.options.map((o, oi) => {
                    const picked = answers[qi] === oi;
                    return (
                      <label key={o} className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-2.5 text-sm ${picked ? "border-primary bg-primary/5" : ""}`}>
                        <input type="radio" name={`q${qi}`} className="accent-[var(--primary)]" checked={picked} onChange={() => setAnswers((a) => a.map((x, i) => (i === qi ? oi : x)))} />
                        {o}
                      </label>
                    );
                  })}
                </div>
                {answers[qi] !== null && answers[qi] !== item.answer && <p className="mt-2 text-sm text-destructive" role="status">Not quite — look at the brief above.</p>}
              </fieldset>
            ))}
          </div>
          <Button className="mt-6" disabled={!quizCorrect} onClick={() => { update({ quizDone: true }); setPhase("practice"); }}>Continue to practice</Button>
        </Card>
      )}

      {phase === "practice" && (
        <Card>
          <h2 className="text-lg font-medium">Your turn: write the post</h2>
          <p className="mt-1 text-sm text-muted-foreground">Write it for Instagram or Facebook. Keep it warm and clear. The brief: {brief.event}, {brief.date}, {brief.time}, {brief.place}, for {brief.audience}, register at {brief.link}.</p>
          <label htmlFor="post" className="sr-only">Your post</label>
          <Textarea id="post" rows={6} className="mt-4" value={post} onChange={(e) => setPost(e.target.value)} placeholder="Ever wanted to try watercolor? …" />
          <div className="mt-4 flex items-center gap-3">
            <Button disabled={post.trim().length < 20} onClick={() => {
              const r = assessPost(post);
              setResult(r);
              update({ attempts: s.attempts + 1, bestScore: Math.max(s.bestScore, r.score), passed: s.passed || r.passed });
            }}>Check my post</Button>
            <span className="text-sm text-muted-foreground">Attempts: {s.attempts}</span>
          </div>

          {result && (
            <div className="mt-6 rounded-xl border p-5" role="status" aria-live="polite">
              <div className="flex items-center justify-between gap-4">
                <p className="font-medium">{result.passed ? "Great work — this post is ready to go!" : "Almost there."}</p>
                <span className="text-2xl font-semibold text-primary">{result.score}%</span>
              </div>
              <Progress value={result.score} className="mt-3" aria-label="Score" />
              {result.fix && (
                <p className="mt-4 rounded-lg bg-accent px-4 py-3 text-sm text-accent-foreground"><strong>One thing to fix:</strong> {result.fix}</p>
              )}
              <details className="mt-4 text-sm">
                <summary className="cursor-pointer text-muted-foreground">See all checks</summary>
                <ul className="mt-2 space-y-1">
                  {result.checks.map((c) => (
                    <li key={c.id} className="flex items-center gap-2">
                      {c.ok ? <Check className="size-4 text-primary" aria-label="Passed" /> : <Circle className="size-4 text-muted-foreground" aria-label="Missing" />} {c.label}
                    </li>
                  ))}
                </ul>
              </details>
              <div className="mt-5 flex gap-3">
                {s.passed ? (
                  <Button onClick={() => update({ step: 3 })}>Continue to post-screening</Button>
                ) : (
                  <Button variant="outline" onClick={() => setResult(null)}><RotateCcw className="size-4" aria-hidden /> Edit and try again</Button>
                )}
              </div>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}

function CertificateStep({ s }: { s: State }) {
  return (
    <Card>
      <div className="mx-auto max-w-lg py-6 text-center">
        <div className="flex justify-center"><Avatar size={88} talking /></div>
        <Award className="mx-auto mt-2 size-10 text-primary" aria-hidden />
        <p className="mt-4 text-sm uppercase tracking-widest text-muted-foreground">Certificate of completion</p>
        <h1 className="mt-2 text-3xl font-semibold">Writing a post that gets bookings</h1>
        <p className="mt-3 text-muted-foreground">Digital Marketing Assistant pathway · Module 1</p>
        <dl className="mt-8 grid grid-cols-2 gap-4 rounded-xl bg-muted p-4 text-sm">
          <div><dt className="text-muted-foreground">Best score</dt><dd className="text-xl font-semibold">{s.bestScore}%</dd></div>
          <div><dt className="text-muted-foreground">Attempts</dt><dd className="text-xl font-semibold">{s.attempts}</dd></div>
        </dl>
        <p className="mt-6 text-sm text-muted-foreground">Next up: Canva visuals for event posts</p>
      </div>
    </Card>
  );
}

function Landing({ onStart }: { onStart: () => void }) {
  return (
    <main className="min-h-screen overflow-hidden bg-background">
      <div className="mx-auto grid max-w-5xl items-center gap-10 px-6 py-16 md:grid-cols-[1.2fr_1fr] md:py-24">
        <div>
          <p className="inline-flex rounded-full border-2 border-foreground bg-accent px-3 py-1 text-sm font-medium">24/7 · self-paced · free to try</p>
          <h1 className="mt-6 text-4xl font-bold leading-tight tracking-tight sm:text-6xl">
            Applying for a job? <span className="text-primary">Let's get you ready.</span>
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
            <Avatar size={220} talking />
            <div className="rounded-3xl rounded-tl-md border-2 border-foreground bg-card px-5 py-3 font-medium shadow-pop">Hi! I'm Maya, your coach 👋</div>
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
      <CoachSays text="First things first! Share the job you're applying for and I'll figure out exactly what skills to practise." />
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
      <CoachSays text={`Ooh, ${guessTitle(jd)}! I found ${comps.length} skills this job needs. We'll start with the first two today.`} />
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
