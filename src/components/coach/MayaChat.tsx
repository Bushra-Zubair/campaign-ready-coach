import { useContext, useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar } from "./Avatar";
import { GuidanceContext } from "./GuidanceContext";
import { chatWithMaya } from "@/lib/career-chat.functions";
import { MAYA_OPENING, type ChatMessage, type RoleSuggestion } from "@/lib/career-chat";

const chips = ["I love writing", "I'm creative and visual", "I like numbers", "I'm new to marketing"];

export function MayaChat({ chat, suggestions, onChange, onPick }: {
  chat: ChatMessage[]; suggestions: RoleSuggestion[];
  onChange: (chat: ChatMessage[], suggestions: RoleSuggestion[]) => void; onPick: (role: string) => void;
}) {
  const ask = useServerFn(chatWithMaya);
  const publish = useContext(GuidanceContext);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const end = useRef<HTMLDivElement>(null);
  const messages = chat.length ? chat : [{ role: "maya" as const, text: MAYA_OPENING }];
  const last = messages.filter((m) => m.role === "maya").at(-1)?.text ?? MAYA_OPENING;

  useEffect(() => {
    publish?.({ stage: "Let's find your job", text: last, hint: "Just answer in your own words. After a few answers I'll suggest three jobs, and you can pick one to explore." });
  }, [last, publish]);
  useEffect(() => { end.current?.scrollIntoView({ block: "nearest" }); }, [messages.length]);

  const send = async (text: string) => {
    const t = text.trim();
    if (!t || busy) return;
    const next = [...messages, { role: "user" as const, text: t }];
    onChange(next, suggestions); setDraft(""); setBusy(true); setError("");
    try {
      const res = await ask({ data: { messages: next } });
      onChange([...next, { role: "maya", text: res.reply }], res.suggestions.length ? res.suggestions : suggestions);
    } catch {
      setError("Maya couldn't reply just now. Please try sending again.");
    } finally { setBusy(false); }
  };

  return (
    <section className="rounded-3xl border-2 border-foreground bg-card p-6 shadow-pop sm:p-8">
      <h1 className="text-2xl font-bold">Chat with Maya</h1>
      <p className="mt-1 text-sm text-muted-foreground">Tell Maya about yourself and she'll suggest jobs that fit you.</p>
      <ol aria-label="Conversation" className="mt-6 max-h-[420px] space-y-3 overflow-y-auto pr-1">
        {messages.map((m, i) => (
          <li key={i} className={`flex items-end gap-2 ${m.role === "user" ? "justify-end" : ""}`}>
            {m.role === "maya" && <span className="shrink-0"><Avatar size={36} /></span>}
            <p className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${m.role === "maya" ? "bg-primary/10" : "bg-accent text-accent-foreground"}`}>
              <span className="sr-only">{m.role === "maya" ? "Maya: " : "You: "}</span>{m.text}
            </p>
          </li>
        ))}
        {busy && <li role="status" className="text-sm text-muted-foreground">Maya is typing…</li>}
        <div ref={end} />
      </ol>

      {suggestions.length > 0 && (
        <div className="mt-6">
          <h2 className="font-semibold">Jobs Maya suggests for you</h2>
          <ul className="mt-3 grid gap-3 sm:grid-cols-3">
            {suggestions.map((r) => (
              <li key={r.title} className="flex flex-col rounded-2xl border-2 border-foreground bg-background p-4">
                <h3 className="font-bold">{r.title}</h3>
                <p className="mt-1 flex-1 text-sm text-muted-foreground">{r.reason}</p>
                <p className="mt-2 text-xs">{r.skills.join(" · ")}</p>
                <Button size="sm" className="mt-3 rounded-full" onClick={() => onPick(r.title)}>Find jobs like this</Button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-6 flex flex-wrap gap-2">
        {chips.map((c) => <button key={c} type="button" disabled={busy} onClick={() => void send(c)} className="rounded-full border px-3 py-1 text-sm hover:bg-muted disabled:opacity-50">{c}</button>)}
      </div>
      <form className="mt-3 flex items-end gap-2" onSubmit={(e) => { e.preventDefault(); void send(draft); }}>
        <Textarea aria-label="Your message to Maya" rows={2} value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void send(draft); } }} placeholder="Type your answer…" />
        <Button type="submit" disabled={busy || !draft.trim()} aria-label="Send"><Send className="size-4" aria-hidden /></Button>
      </form>
      {error && <p role="alert" className="mt-2 text-sm text-destructive">{error}</p>}
      {suggestions.length === 0 && <button type="button" className="mt-4 text-sm text-muted-foreground underline" onClick={() => onPick("")}>Skip and search jobs myself</button>}
    </section>
  );
}
