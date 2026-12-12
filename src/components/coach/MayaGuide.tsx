import { useCallback, useEffect, useState } from "react";
import { Lightbulb, Volume2, VolumeX } from "lucide-react";
import { Avatar } from "./Avatar";
import { GuidanceContext, type Guidance } from "./GuidanceContext";
import { useMayaVoice } from "./useMayaVoice";

export function MayaCompanion({ children }: { children: React.ReactNode }) {
  const [guidance, setGuidance] = useState<Guidance>({ text: "", stage: "Your next step", hint: "Focus on one small step. You don't need to know everything yet." });
  const [showHint, setShowHint] = useState(false);
  const voice = useMayaVoice(showHint ? `Of course! Let's work through it together. ${guidance.hint}` : guidance.text);
  const update = useCallback((next: Guidance) => setGuidance(next), []);

  useEffect(() => {
    setShowHint(false);
  }, [guidance.text]);

  return (
    <GuidanceContext.Provider value={update}>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <aside aria-label="Maya's guidance" className="order-first rounded-3xl border-2 border-foreground bg-card p-5 shadow-pop lg:sticky lg:top-6 lg:order-last">
          <div className="flex items-center gap-3 lg:flex-col lg:text-center">
            <Avatar size={112} talking={voice.status === "playing"} />
            <div><h2 className="text-xl font-bold">Maya, your coach</h2><p className="text-sm text-muted-foreground">Right here with you</p></div>
          </div>
          <div className="mt-4 rounded-2xl bg-primary/5 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">{guidance.stage}</p>
            <p className="mt-2 leading-relaxed" aria-live="polite" aria-atomic="true">{guidance.text}</p>
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" onClick={() => voice.status !== "idle" ? voice.stop() : void voice.hear()} className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">{voice.status !== "idle" ? <VolumeX className="size-4" aria-hidden /> : <Volume2 className="size-4" aria-hidden />}{voice.status !== "idle" ? "Stop Maya" : voice.blocked ? "Enable Maya's voice" : "Replay Maya"}</button>
            <button type="button" aria-expanded={showHint} onClick={() => setShowHint((value) => !value)} className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"><Lightbulb className="size-4" aria-hidden />{showHint ? "Hide help" : "How do I do it?"}</button>
          </div>
          {showHint && <p className="mt-3 rounded-2xl bg-accent p-3 text-sm text-accent-foreground">{guidance.hint}</p>}
          {voice.status === "preparing" && <p role="status" className="mt-3 text-sm text-muted-foreground">Maya's getting ready to speak…</p>}
          {voice.status === "playing" && <p role="status" className="mt-3 text-sm text-muted-foreground">Maya is speaking…</p>}
          {voice.error && <p role="status" className="mt-3 text-sm text-muted-foreground">Maya's voice couldn't play just now. You can try again; her guidance is here in writing.</p>}
          {voice.blocked && <p role="status" className="mt-3 text-sm text-muted-foreground">Your browser needs one tap to allow Maya's audio. After that, new guidance speaks automatically.</p>}
          <p className="mt-4 border-t border-border pt-4 text-xs text-muted-foreground">Maya talks you through each step automatically. Stop her whenever you like.</p>
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </GuidanceContext.Provider>
  );
}