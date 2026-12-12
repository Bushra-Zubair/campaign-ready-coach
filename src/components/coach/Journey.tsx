import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { assessPost, brief } from "@/lib/assess";
import { Check, Circle, Plug, Sparkles, Award, BookOpen, PenLine, ClipboardCheck, RotateCcw, Briefcase } from "lucide-react";

const steps = ["Job", "Pre-screening", "AI Coach", "Post-screening", "Certificate"] as const;

const competencies = [
  { name: "Social media content", level: "Train" },
  { name: "Clear, accurate writing", level: "Train" },
  { name: "Canva & Adobe visuals", level: "Later" },
  { name: "Google Ads & Analytics", level: "Later" },
  { name: "SEO / SEM basics", level: "Later" },
];

type State = { step: number; attempts: number; bestScore: number; quizDone: boolean; passed: boolean };
const initial: State = { step: 0, attempts: 0, bestScore: 0, quizDone: false, passed: false };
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

        {s.step === 0 && <JobStep onNext={() => update({ step: 1 })} />}
        {s.step === 1 && <PluginStep title="Pre-screening interview" desc="A short conversation to understand the applicant's starting point. This step will be powered by our partner's interview tool." onNext={() => update({ step: 2 })} />}
        {s.step === 2 && <CoachStep s={s} update={update} />}
        {s.step === 3 && <PluginStep title="Post-screening interview" desc="A final conversation to confirm the applicant is ready for the role. Powered by our partner's interview tool." onNext={() => update({ step: 4 })} />}
        {s.step === 4 && <CertificateStep s={s} />}
      </main>
    </div>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return <section className="rounded-2xl border bg-card p-6 shadow-xs sm:p-8">{children}</section>;
}

function JobStep({ onNext }: { onNext: () => void }) {
  return (
    <Card>
      <p className="mb-2 flex items-center gap-2 text-sm text-primary"><Briefcase className="size-4" aria-hidden /> Biocytogen · Full time</p>
      <h1 className="text-3xl font-semibold tracking-tight">Digital Marketing Assistant</h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">
        Help a life-science company grow its brand through social media, campaigns, events and content. Your coach will help you build the skills that matter most — at your own pace, any time.
      </p>
      <h2 className="mt-8 mb-3 font-medium">Skills this role needs</h2>
      <ul className="grid gap-2 sm:grid-cols-2">
        {competencies.map((c) => (
          <li key={c.name} className="flex items-center justify-between rounded-xl bg-muted px-4 py-3 text-sm">
            {c.name}
            <span className={`rounded-full px-2 py-0.5 text-xs ${c.level === "Train" ? "bg-accent text-accent-foreground" : "text-muted-foreground"}`}>{c.level === "Train" ? "In this demo" : "Coming next"}</span>
          </li>
        ))}
      </ul>
      <details className="mt-6 text-sm">
        <summary className="cursor-pointer text-muted-foreground">Read the full job description</summary>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-muted-foreground">
          <li>Support social media: content, audience research, engagement</li>
          <li>Create LinkedIn posts, press releases, infographics and interviews</li>
          <li>Make visual and video assets for webinars and events</li>
          <li>Support Google Ads, keyword research and SEO/SEM</li>
          <li>Track website, campaign and social media metrics</li>
          <li>Work with business, scientific and operations teams</li>
        </ul>
      </details>
      <Button className="mt-8" size="lg" onClick={onNext}>Apply and start</Button>
    </Card>
  );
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
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-accent text-xl" aria-hidden>🙂</span>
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
        <Award className="mx-auto size-14 text-primary" aria-hidden />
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
