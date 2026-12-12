import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { speakWithMaya } from "@/lib/maya-speech.functions";

/** Tap-only speech. Keep a small session cache so replay doesn't generate again. */
export function useMayaVoice(text: string) {
  const generate = useServerFn(speakWithMaya);
  const mutation = useMutation({ mutationFn: generate, retry: false });
  const [status, setStatus] = useState<"idle" | "preparing" | "playing">("idle");
  const [error, setError] = useState(false);
  const player = useRef<HTMLAudioElement | null>(null);
  const version = useRef(0);
  const cache = useRef(new Map<string, Promise<{ audio: string }>>());

  const stop = () => {
    version.current += 1;
    if (player.current) { player.current.onplaying = null; player.current.onended = null; player.current.onerror = null; player.current.pause(); player.current = null; }
    setStatus("idle");
  };

  useEffect(() => {
    stop();
    setError(false);
    return () => {
      version.current += 1;
      if (player.current) { player.current.onplaying = null; player.current.onended = null; player.current.onerror = null; player.current.pause(); player.current = null; }
    };
    // Playback must stop when the instruction changes, not when a mutation rerenders.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  const hear = async () => {
    if (status !== "idle") { stop(); return; }
    const current = ++version.current;
    setError(false);
    setStatus("preparing");
    try {
      let pending = cache.current.get(text);
      if (!pending) {
        if (cache.current.size >= 4) { const oldest = cache.current.keys().next().value; if (oldest !== undefined) cache.current.delete(oldest); }
        pending = mutation.mutateAsync({ data: { text } });
        cache.current.set(text, pending);
      }
      const result = await pending;
      if (current !== version.current) return;
      const audio = new Audio(result.audio);
      player.current = audio;
      audio.onplaying = () => { if (current === version.current) setStatus("playing"); };
      audio.onended = () => { if (current === version.current) setStatus("idle"); };
      audio.onerror = () => { if (current === version.current) { setError(true); stop(); } };
      await audio.play();
    } catch {
      cache.current.delete(text);
      if (current === version.current) { setError(true); stop(); }
    }
  };

  return { status, error, hear, stop };
}