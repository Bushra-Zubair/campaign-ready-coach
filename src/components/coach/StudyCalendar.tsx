import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { scheduledCourse, sessionComplete, syllabus } from "@/lib/curriculum";
import { type Progress } from "@/lib/modules";

export function StudyCalendar({ progress, onOpen }: { progress: Progress; onOpen: (id: string) => void }) {
  const [start, setStart] = useState("");
  const [month, setMonth] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  useEffect(() => {
    const today = new Date();
    const localDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    const first = scheduledCourse(localDate)[0];
    if (first) { setStart(first.date); setMonth(first.date.slice(0, 7)); }
  }, []);
  const sessions = scheduledCourse(start);
  const next = sessions.find((s) => !sessionComplete(s.module, s, progress[s.module.id]));
  const active = sessions.find((s) => s.id === selected) ?? next ?? sessions[0];
  const monthDate = new Date(`${month}-01T00:00:00Z`);
  const valid = Number.isFinite(monthDate.getTime());
  const days = valid ? new Date(Date.UTC(monthDate.getUTCFullYear(), monthDate.getUTCMonth() + 1, 0)).getUTCDate() : 0;
  const offset = valid ? (monthDate.getUTCDay() + 6) % 7 : 0;
  const move = (amount: number) => { const date = new Date(monthDate); date.setUTCMonth(date.getUTCMonth() + amount); setMonth(date.toISOString().slice(0, 7)); };
  return <div className="mt-5 space-y-5">
    <div className="flex flex-wrap items-end justify-between gap-3"><label className="text-sm font-medium" htmlFor="course-start">Course starting date<Input id="course-start" type="date" className="mt-2 w-auto" value={start} onChange={(e) => { if (e.target.value) { const first = scheduledCourse(e.target.value)[0]; if (first) { setStart(first.date); setMonth(first.date.slice(0, 7)); setSelected(null); } } }} /></label><Button variant="outline" disabled={!next} onClick={() => { if (next) { setSelected(next.id); setMonth(next.date.slice(0, 7)); } }}>Show next session</Button></div>
    <p className="text-xs text-muted-foreground">Suggested sessions fall on Monday, Wednesday and Friday. Your chosen start moves to the next Monday. Dates are planning aids, not deadlines, and reset when you leave this course view.</p>
    {valid && <div className="rounded-2xl border-2 border-border p-3 sm:p-4">
      <div className="mb-4 flex items-center justify-between gap-2"><Button variant="ghost" size="sm" aria-label="Previous study month" onClick={() => move(-1)}>←</Button><h3 className="text-sm font-semibold">{monthDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' })}</h3><Button variant="ghost" size="sm" aria-label="Next study month" onClick={() => move(1)}>→</Button></div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted-foreground">{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => <span key={d}>{d}</span>)}</div>
      <div className="mt-2 grid grid-cols-7 gap-1">{Array.from({ length: offset }, (_, i) => <span key={`blank-${i}`} />)}{Array.from({ length: days }, (_, i) => { const date = `${month}-${String(i + 1).padStart(2, '0')}`; const s = sessions.find((item) => item.date === date); const done = s ? sessionComplete(s.module, s, progress[s.module.id]) : false; return s ? <button key={date} type="button" aria-label={`Study session on ${date}: ${s.title}`} aria-pressed={active?.id === s.id} onClick={() => setSelected(s.id)} className={`min-h-12 rounded-lg border-2 text-sm ${active?.id === s.id ? 'border-foreground' : 'border-transparent'} ${done ? 'bg-primary text-primary-foreground' : 'bg-accent text-accent-foreground'}`}><span className="block">{i + 1}</span><span className="block text-[10px]">{done ? '✓' : 'Study'}</span></button> : <span key={date} className="grid min-h-12 place-items-center text-sm text-muted-foreground">{i + 1}</span>; })}</div>
    </div>}
    {active && <article className="rounded-2xl bg-muted p-5" aria-label="Selected study session"><p className="text-xs font-medium text-primary">Week {active.week} · {active.date} · {sessionComplete(active.module, active, progress[active.module.id]) ? 'Complete' : 'Planned'}</p><h3 className="mt-2 font-semibold">{active.title}</h3><p className="mt-2 text-sm text-muted-foreground">{syllabus[active.module.id]?.title}</p><p className="mt-3 text-sm">{active.kind === 'lesson' ? active.module.lessons[active.lessonIndex ?? 0]?.body : active.kind === 'quiz' ? 'Check your understanding of this unit. Maya explains each answer and helps you revisit missed concepts.' : active.kind === 'practice' ? `Apply your learning through ${active.module.tasks.length} assessed tasks: ${active.module.tasks.map((t) => t.title).join(', ')}.` : `Review the assessment evidence for this unit. ${syllabus[active.module.id]?.evidence}`}</p><Button className="mt-4" onClick={() => onOpen(active.module.id)}>Continue this unit with Maya</Button><p className="mt-3 text-xs text-muted-foreground">The unit resumes at your next unfinished lesson or assessment. Session completion is recorded from that work, not from a calendar checkbox.</p></article>}
  </div>;
}