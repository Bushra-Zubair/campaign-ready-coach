import { useEffect, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

type SpeakHandlers = { onstart?: () => void; onend?: () => void };

/** Speak with the browser's built-in voice. Returns false when speech isn't available. */
export function speak(text: string, h: SpeakHandlers = {}) {
  const synth = typeof window === "undefined" ? undefined : window.speechSynthesis;
  if (!synth) return false;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.rate = 1.02;
  u.pitch = 1.15;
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
export function CoachSays({ text, size = 80 }: { text: string; size?: number }) {
  const [talking, setTalking] = useState(false);
  useEffect(() => {
    setTalking(true);
    const t = setTimeout(() => setTalking(false), Math.min(4000, text.length * 40));
    return () => { clearTimeout(t); window.speechSynthesis?.cancel(); };
  }, [text]);
  const toggle = () => {
    const synth = window.speechSynthesis;
    if (synth?.speaking) { synth.cancel(); setTalking(false); return; }
    setTalking(true);
    speak(text, { onend: () => setTalking(false) });
  };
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
