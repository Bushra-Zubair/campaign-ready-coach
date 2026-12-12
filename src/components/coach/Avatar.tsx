import { useContext, useEffect } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { GuidanceContext } from "./GuidanceContext";
import { useMayaVoice } from "./useMayaVoice";

/** Maya, the friendly coach. Mouth animates while she "talks". */
export function Avatar({ size = 96, talking = false }: { size?: number; talking?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label="Maya, your coach" className="shrink-0 animate-float">
      <circle cx="50" cy="50" r="48" fill="var(--accent)" />
      <path d="M18 52c0-24 14-36 32-36s32 12 32 36c-6-10-14-16-32-16S24 42 18 52Z" fill="var(--foreground)" />
      <circle cx="50" cy="56" r="26" fill="oklch(0.86 0.06 60)" />
      <path d="M24 50c4-14 14-20 26-20s22 6 26 20c-8-8-16-10-26-10s-18 2-26 10Z" fill="var(--foreground)" />
      <circle cx="40" cy="55" r="3.5" fill="var(--foreground)" className="animate-blink" />
      <circle cx="60" cy="55" r="3.5" fill="var(--foreground)" className="animate-blink" />
      <circle cx="33" cy="64" r="4" fill="var(--secondary)" opacity=".8" />
      <circle cx="67" cy="64" r="4" fill="var(--secondary)" opacity=".8" />
      <ellipse cx="50" cy="68" rx="7" ry={talking ? 5 : 2.5} fill="var(--primary)" className={talking ? "animate-talk" : ""} />
    </svg>
  );
}

/** Avatar with a speech bubble and an optional read-aloud button. */
export function CoachSays({ text, size = 80, stage = "Let's do this together", hint = "Take your time. Read the instructions, try it out, and we'll improve it together." }: { text: string; size?: number; stage?: string; hint?: string }) {
  const guide = useContext(GuidanceContext);
  const voice = useMayaVoice(text, !guide);
  useEffect(() => {
    if (guide) guide({ text, stage, hint });
  }, [guide, text, stage, hint]);
  if (guide) return null;
  return (
    <div className="flex items-end gap-3">
      <Avatar size={size} talking={voice.status === "playing"} />
      <div className="relative min-w-0 flex-1 rounded-3xl rounded-bl-md border-2 border-foreground bg-card px-5 py-4 shadow-pop">
        <p className="text-base leading-relaxed" aria-live="polite">{text}</p>
        <button onClick={() => voice.status !== "idle" ? voice.stop() : void voice.hear()} className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
          {voice.status !== "idle" ? <VolumeX className="size-4" aria-hidden /> : <Volume2 className="size-4" aria-hidden />} {voice.status !== "idle" ? "Stop Maya" : voice.blocked ? "Enable Maya's voice" : "Replay Maya"}
        </button>
        {voice.blocked && <p role="status" className="text-sm text-muted-foreground">Your browser needs one tap to allow Maya's audio. After that, new guidance speaks automatically.</p>}
        {voice.status === "preparing" && <p role="status" className="text-sm text-muted-foreground">Maya's getting ready to speak…</p>}
        {voice.error && <p role="status" className="text-sm text-muted-foreground">Maya's voice couldn't play just now. You can try again.</p>}
      </div>
    </div>
  );
}
