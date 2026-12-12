import { useContext, useEffect, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { GuidanceContext } from "./GuidanceContext";

type SpeakHandlers = { onstart?: () => void; onend?: () => void };

/** Speak with the browser's built-in voice. Returns false when speech isn't available. */
export function speak(text: string, h: SpeakHandlers = {}) {
  const synth = typeof window === "undefined" ? undefined : window.speechSynthesis;
  if (!synth) return false;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  // Prefer natural feminine English voices rather than the device's default.
  const voices = synth.getVoices().filter((voice) => /^en(?:-|$)/i.test(voice.lang));
  const preferred = ["Microsoft Jenny", "Microsoft Aria", "Google UK English Female", "Samantha", "Karen", "Moira", "Tessa", "Victoria"];
  const voice = preferred.map((name) => voices.find((v) => v.name.includes(name))).find(Boolean);
  if (voice) u.voice = voice;
  u.lang = voice?.lang ?? "en-US";
  u.rate = 1.04;
  u.pitch = 1.02;
  u.onstart = () => h.onstart?.();
  u.onend = () => h.onend?.();
  u.onerror = () => h.onend?.();
  synth.speak(u);
  return true;
}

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
  const [talking, setTalking] = useState(false);
  useEffect(() => {
    if (guide) guide({ text, stage, hint });
    return () => { if (!guide) window.speechSynthesis?.cancel(); };
  }, [guide, text, stage, hint]);
  const toggle = () => {
    const synth = window.speechSynthesis;
    if (synth?.speaking) { synth.cancel(); setTalking(false); return; }
    speak(text, { onstart: () => setTalking(true), onend: () => setTalking(false) });
  };
  if (guide) return null;
  return (
    <div className="flex items-end gap-3">
      <Avatar size={size} talking={talking} />
      <div className="relative min-w-0 flex-1 rounded-3xl rounded-bl-md border-2 border-foreground bg-card px-5 py-4 shadow-pop">
        <p className="text-base leading-relaxed" aria-live="polite">{text}</p>
        <button onClick={toggle} className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
          {talking ? <VolumeX className="size-4" aria-hidden /> : <Volume2 className="size-4" aria-hidden />} {talking ? "Stop" : "Hear Maya"}
        </button>
      </div>
    </div>
  );
}
