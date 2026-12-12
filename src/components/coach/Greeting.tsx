import { useEffect, useRef, useState } from "react";
import { Play, VolumeX } from "lucide-react";
import { Avatar } from "./Avatar";
import greetingAudio from "@/assets/maya-friendly-greeting.asset.json";

/** What Maya says out loud the moment someone lands on the platform. */
export const GREETING = "Hi, I'm Maya. You're good. Let's get you ready for this job, one small step at a time.";

/**
 * Landing greeting: Maya speaks as soon as the page loads. Browsers keep audio
 * silent until the visitor taps something, so a play button appears if that happens,
 * and a quiet note if the recording cannot be played on this device.
 */
export function Greeting() {
  const [talking, setTalking] = useState(false);
  const [needsTap, setNeedsTap] = useState(false);
  const [noVoice, setNoVoice] = useState(false);
  const [hasPlayed, setHasPlayed] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);

  const say = () => {
    const player = audio.current;
    if (!player) return;
    player.currentTime = 0;
    void player.play().catch((error: unknown) => {
      setTalking(false);
      if (error instanceof DOMException && error.name === "NotAllowedError") setNeedsTap(true);
      else if (!(error instanceof DOMException && error.name === "AbortError")) setNoVoice(true);
    });
  };

  useEffect(() => {
    const player = audio.current;
    if (!player) return;
    let active = true;
    void player.play().catch((error: unknown) => {
      if (!active) return;
      if (error instanceof DOMException && error.name === "NotAllowedError") setNeedsTap(true);
      else if (!(error instanceof DOMException && error.name === "AbortError")) setNoVoice(true);
    });
    return () => { active = false; player.pause(); };
  }, []);

  return (
    <div className="relative flex flex-col items-center gap-4">
      <audio
        ref={audio}
        src={greetingAudio.url}
        preload="auto"
        onPlaying={() => { setTalking(true); setHasPlayed(true); setNeedsTap(false); setNoVoice(false); }}
        onPause={() => setTalking(false)}
        onEnded={() => setTalking(false)}
        onError={() => { setTalking(false); setNoVoice(true); }}
      />
      <Avatar size={220} talking={talking} />
      <div className="max-w-xs rounded-3xl rounded-tl-md border-2 border-foreground bg-card px-5 py-3 text-center font-medium shadow-pop">
        {GREETING}
      </div>
      {talking ? (
        <button
          onClick={() => audio.current?.pause()}
          className="inline-flex items-center gap-2 rounded-full border-2 border-foreground bg-card px-4 py-1.5 text-sm font-medium shadow-pop"
        >
          <VolumeX className="size-4" aria-hidden /> Stop
        </button>
      ) : noVoice ? (
        <p className="max-w-xs text-center text-sm text-muted-foreground">
          Sound isn't available in this browser, so here's Maya's hello in writing.
        </p>
      ) : needsTap || hasPlayed ? (
        <button
          onClick={say}
          className="inline-flex items-center gap-2 rounded-full border-2 border-foreground bg-primary px-5 py-2 font-semibold text-primary-foreground shadow-pop transition-transform hover:-translate-y-0.5"
        >
          <Play className="size-4" aria-hidden /> {hasPlayed ? "Hear Maya again" : "Hear Maya say hello"}
        </button>
      ) : null}
    </div>
  );
}
