import { BookOpen, CalendarDays, TrendingUp, Check, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress as Bar } from "@/components/ui/progress";
import { modules, moduleLevel, moduleProgressPct, type Progress } from "@/lib/modules";
import { syllabus, courseWeeks, courseRecord, sessionComplete } from "@/lib/curriculum";
import { StudyCalendar } from "./StudyCalendar";

const panel = "rounded-3xl border-2 border-foreground bg-card p-6 shadow-pop sm:p-8";

export function CourseOverview({ progress, onOpen }: { progress: Progress; onOpen: (id: string) => void }) {
  const record = courseRecord(progress);
  const competent = modules.filter((m) => moduleLevel(m, progress[m.id]) === "Competent").length;
  return <div className="space-y-6">
    <nav aria-label="Course sections" className="flex flex-wrap gap-2 text-sm">
      {[['my-status', 'My status'], ['syllabus', 'Course syllabus'], ['study-calendar', 'Study calendar'], ['learning-record', 'My progress'], ['growth-plan', 'Future self']].map(([id, label]) => <a key={id} href={`#${id}`} className="rounded-full border-2 border-border bg-card px-4 py-2 font-medium text-foreground hover:border-primary">{label}</a>)}
    </nav>

    <section id="my-status" className={panel} aria-labelledby="status-title">
      <h2 id="status-title" className="text-2xl font-bold">My status</h2>
      <p className="mt-2 text-sm text-muted-foreground">Your starting point as an applicant, and the capabilities you are building for your target job.</p>
      <dl className="mt-5 grid gap-3 sm:grid-cols-2"><div className="rounded-2xl bg-muted p-4"><dt className="text-xs text-muted-foreground">Target role</dt><dd className="mt-1 font-semibold">Digital Marketing Assistant</dd></div><div className="rounded-2xl bg-muted p-4"><dt className="text-xs text-muted-foreground">Demonstrated course skills</dt><dd className="mt-1 font-semibold">{competent} of {modules.length} competent</dd></div></dl>
      <p className="mt-4 text-sm">{competent === 0 ? 'Start with a foundation unit to establish your baseline. Your job description sets the course focus; completed assessments establish competency.' : `You have demonstrated ${competent} course competencies. Review your progress record to identify the remaining gaps.`}</p>
      <p className="mt-3 text-xs text-muted-foreground">This is a course-readiness snapshot, not a judgment of your years of experience or career seniority. The pre-screening interview remains a partner-tool placeholder.</p>
    </section>

    <section id="syllabus" className={panel} aria-labelledby="syllabus-title">
      <p className="flex items-center gap-2 text-sm font-medium text-primary"><BookOpen className="size-4" aria-hidden /> Structured learning pathway</p>
      <h2 id="syllabus-title" className="mt-2 text-2xl font-bold">Course syllabus</h2>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">A 12-week suggested schedule, with three study sessions each week. Six units connect core concepts, knowledge checks and applied assignments to the Digital Marketing Assistant role. Move faster or revisit a unit at your own pace.</p>
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {[['Weeks 1–4', 'Build your foundation', 'Social content and professional writing.'], ['Weeks 5–8', 'Practice with purpose', 'Visual communication and paid search.'], ['Weeks 9–12', 'Prove your capability', 'Measurement, optimization and evidence review.']].map(([range, title, text]) => <div key={range} className="rounded-2xl bg-muted p-4"><p className="text-xs font-semibold text-primary">{range}</p><h3 className="mt-1 font-semibold">{title}</h3><p className="mt-2 text-sm text-muted-foreground">{text}</p></div>)}
      </div>
      <ol className="mt-6 space-y-3">
        {modules.map((m, i) => <li key={m.id} className="rounded-2xl border-2 border-border p-4">
          <p className="text-xs font-medium text-muted-foreground">Unit {i + 1} · Weeks {i * 2 + 1}–{i * 2 + 2}</p>
          <h3 className="mt-1 font-semibold">{syllabus[m.id]?.title}</h3>
          <p className="mt-2 text-sm leading-relaxed"><strong>Learning outcome:</strong> {syllabus[m.id]?.outcome}</p>
          <details className="mt-3 text-sm"><summary className="cursor-pointer font-medium text-primary">Topics & assessment evidence</summary><ul className="mt-3 list-inside list-disc space-y-1 text-muted-foreground">{m.lessons.map((l) => <li key={l.title}>{l.title}</li>)}</ul><p className="mt-3"><strong>Evidence:</strong> {syllabus[m.id]?.evidence}</p><p className="mt-2 text-muted-foreground">Pass the knowledge assessment and every applied task to demonstrate competency. Written work receives Maya’s AI feedback; calculations and selections use their answer criteria.</p></details>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3"><span className="rounded-full bg-secondary px-3 py-1 text-xs text-secondary-foreground">{moduleLevel(m, progress[m.id])}</span><Button variant="outline" size="sm" onClick={() => onOpen(m.id)}>Open unit {i + 1}<ArrowRight className="size-4" aria-hidden /></Button></div>
        </li>)}
      </ol>
    </section>

    <section id="study-calendar" className={panel} aria-labelledby="calendar-title">
      <p className="flex items-center gap-2 text-sm font-medium text-primary"><CalendarDays className="size-4" aria-hidden /> Your weekly rhythm</p>
      <h2 id="calendar-title" className="mt-2 text-2xl font-bold">Study calendar</h2>
      <p className="mt-3 text-sm text-muted-foreground">A 12-week calendar with 36 sessions. Inspect a study day, return to your next session, and see completion follow your actual learning and assessments.</p>
      <StudyCalendar progress={progress} onOpen={onOpen} />
      <details className="mt-5"><summary className="cursor-pointer text-sm font-medium text-primary">View all 12 study weeks</summary><div className="mt-5 grid gap-3 sm:grid-cols-2">
        {courseWeeks().map(({ week, module: m, sessions }) => <article key={week} className="rounded-2xl border-2 border-border p-4" aria-label={`Study week ${week}`}>
          <p className="text-xs font-semibold text-primary">Week {week}</p><h3 className="mt-1 text-sm font-semibold">{syllabus[m.id]?.title}</h3>
          <ol className="mt-3 space-y-3">{sessions.map((s, i) => { const done = sessionComplete(m, s, progress[m.id]); return <li key={s.id} className="flex items-start gap-2 text-sm"><span className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full ${done ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>{done ? <Check className="size-3" aria-hidden /> : i + 1}</span><span><span className="block text-xs text-muted-foreground">Session {i + 1} · {done ? 'Complete' : 'Planned'}</span>{s.title}</span></li>; })}</ol>
          <Button className="mt-4" variant="ghost" size="sm" onClick={() => onOpen(m.id)}>Study week {week} with Maya</Button>
        </article>)}
      </div></details>
    </section>

    <section id="learning-record" className={panel} aria-labelledby="record-title">
      <h2 id="record-title" className="text-2xl font-bold">My progress</h2>
      <p className="mt-2 text-sm text-muted-foreground">Evidence of learning, not just time spent. Review sessions are complete when the unit’s competency requirements are met.</p>
      <div className="mt-5 grid grid-cols-2 gap-3"><div className="rounded-2xl bg-accent p-4 text-accent-foreground"><p className="text-2xl font-bold">{record.completed} / {record.total}</p><p className="text-sm">Study sessions complete</p></div><div className="rounded-2xl bg-secondary p-4 text-secondary-foreground"><p className="text-2xl font-bold">{competent} / {modules.length}</p><p className="text-sm">Competencies demonstrated</p></div></div>
      <Bar className="mt-4" value={record.completed / record.total * 100} aria-label="Study session completion" /><p className="mt-2 text-sm text-muted-foreground">{Math.round(record.completed / record.total * 100)}% of study sessions complete</p>
      <details className="mt-5 text-sm"><summary className="cursor-pointer font-medium text-primary">Weekly completion ledger</summary><ol className="mt-3 grid gap-2 sm:grid-cols-2">{courseWeeks().map((w) => <li key={w.week} className="flex justify-between gap-3 rounded-xl bg-muted px-3 py-2"><span>Week {w.week}</span><span>{w.sessions.filter((s) => sessionComplete(w.module, s, progress[w.module.id])).length} / 3 complete</span></li>)}</ol></details>
      <ul className="mt-5 space-y-4">{modules.map((m) => { const p = progress[m.id]; const attempts = Object.values(p?.tasks ?? {}).reduce((n, t) => n + t.attempts, 0); return <li key={m.id}><div className="flex flex-wrap justify-between gap-2 text-sm"><span className="font-medium">{syllabus[m.id]?.title}</span><span className="text-muted-foreground">{moduleLevel(m, p)} · {attempts} attempts</span></div><Bar className="mt-2" value={moduleProgressPct(m, p)} aria-label={`${m.competency} progress`} /></li>; })}</ul>
      <p className="mt-4 text-xs text-muted-foreground">This prototype remembers progress in this browser only; it is not an account-based record yet. Completion timestamps are not recorded.</p>
    </section>

    <section id="growth-plan" className={panel} aria-labelledby="growth-title">
      <p className="flex items-center gap-2 text-sm font-medium text-primary"><TrendingUp className="size-4" aria-hidden /> Connect learning to your next role</p>
      <h2 id="growth-title" className="mt-2 text-2xl font-bold">Future self & growth plan</h2>
      <p className="mt-3 text-sm text-muted-foreground">Your immediate goal is readiness for a Digital Marketing Assistant role. Career steps below are possibilities, not promotions promised by completing this course.</p>
      <ol className="mt-5 space-y-4">{[
        ['Build a reliable foundation', 'Digital Marketing Assistant', 'Use the six course units to produce accurate content, make sound channel choices and explain campaign results.'],
        ['Develop independent campaign delivery', 'Digital Marketing Executive / Coordinator', 'After the course, assemble your assessed work into a portfolio and practise taking a campaign from brief to report.'],
        ['Choose a specialization', 'Digital Marketing Specialist', 'Explore SEO & Content, Performance / Paid, Social & Community, Lifecycle & CRM, or Marketing Analytics. Specialist depth requires further practice beyond this introductory course.'],
      ].map(([title, role, body], i) => <li key={title} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3"><span className="grid size-8 place-items-center rounded-full bg-primary/10 font-semibold text-primary">{i + 1}</span><div><h3 className="font-semibold">{title}</h3><p className="mt-1 text-sm font-medium text-primary">{role}</p><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p></div></li>)}</ol>
      <div className="mt-5 rounded-2xl bg-muted p-4"><h3 className="font-semibold">Your next development priority</h3><p className="mt-2 text-sm">{modules.find((m) => moduleLevel(m, progress[m.id]) !== 'Competent') ? `Continue ${syllabus[modules.find((m) => moduleLevel(m, progress[m.id]) !== 'Competent')!.id]?.title}. Use Maya’s feedback to close the remaining assessment gaps.` : 'All six competencies are demonstrated. Review your strongest work and prepare for the final interview.'}</p></div>
    </section>
  </div>;
}