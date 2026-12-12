import { useEffect, useRef, useState } from "react";
import { Play, VolumeX } from "lucide-react";
import { Avatar, speak } from "./Avatar";

/** What Maya says out loud the moment someone lands on the platform. */
export const GREETING = "Hi, I'm Maya. You're good. Let's get you ready for this job, one small step at a time.";

/**
 * Landing greeting: Maya speaks as soon as the page loads. Browsers keep audio
 * silent until the visitor taps something, so a play button appears if that happens,
 * and a quiet note if this browser has no voice to play with at all.
 */
export function Greeting() {
  const [talking, setTalking] = useState(false);
  const [needsTap, setNeedsTap] = useState(false);
  const [noVoice, setNoVoice] = useState(false);
  const spoke = useRef(false);
  const timer = useRef<number | undefined>(undefined);

  const say = () => {
    const ok = speak(GREETING, {
      onstart: () => {
        spoke.current = true;
        window.clearTimeout(timer.current);
        setNeedsTap(false);
        setNoVoice(false);
        setTalking(true);
      },
      onend: () => setTalking(false),
    });
    if (!ok) { setNeedsTap(true); return; }
    // Nothing started? Either the browser is waiting for a tap, or it has no voice.
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      if (spoke.current) return;
      if (needsTap) setNoVoice(true);
      else setNeedsTap(true);
    }, 700);
  };

  useEffect(() => {
    say();
    return () => {
      window.clearTimeout(timer.current);
      window.speechSynthesis?.cancel();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="relative flex flex-col items-center gap-4">
      <Avatar size={220} talking={talking} />
      <div className="max-w-xs rounded-3xl rounded-tl-md border-2 border-foreground bg-card px-5 py-3 text-center font-medium shadow-pop">
        {GREETING}
      </div>
      {talking ? (
        <button
          onClick={() => { window.speechSynthesis?.cancel(); setTalking(false); }}
          className="inline-flex items-center gap-2 rounded-full border-2 border-foreground bg-card px-4 py-1.5 text-sm font-medium shadow-pop"
        >
          <VolumeX className="size-4" aria-hidden /> Stop
        </button>
      ) : noVoice ? (
        <p className="max-w-xs text-center text-sm text-muted-foreground">
          Sound isn't available in this browser, so here's Maya's hello in writing.
        </p>
      ) : needsTap ? (
        <button
          onClick={say}
          className="inline-flex items-center gap-2 rounded-full border-2 border-foreground bg-primary px-5 py-2 font-semibold text-primary-foreground shadow-pop transition-transform hover:-translate-y-0.5"
        >
          <Play className="size-4" aria-hidden /> Hear Maya say hello
        </button>
      ) : null}
    </div>
  );
}
