import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { speakWithMaya } from "@/lib/maya-speech.functions";

/** Automatically narrate new guidance; Stop invalidates pending playback. */
export function useMayaVoice(text: string, enabled = true) {
  const generate = useServerFn(speakWithMaya);
  const mutation = useMutation({ mutationFn: generate, retry: false });
  const [status, setStatus] = useState<"idle" | "preparing" | "playing">("idle");
  const [error, setError] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const player = useRef<HTMLAudioElement | null>(null);
  const version = useRef(0);
  const cache = useRef(new Map<string, Promise<{ audio: string }>>());

  const stop = () => {
    version.current += 1;
    if (player.current) { player.current.onplaying = null; player.current.onended = null; player.current.onerror = null; player.current.pause(); player.current = null; }
    setStatus("idle");
  };

  const hear = async () => {
    if (!enabled || !text.trim()) return;
    const current = ++version.current;
    setError(false);
    setBlocked(false);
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
    } catch (cause) {
      if (current !== version.current) return;
      if (cause instanceof DOMException && cause.name === "NotAllowedError") {
        setBlocked(true);
      } else {
        cache.current.delete(text);
        setError(true);
      }
      stop();
    }
  };

  useEffect(() => {
    stop();
    setError(false);
    setBlocked(false);
    if (enabled && text.trim()) void hear();
    return () => {
      version.current += 1;
      if (player.current) { player.current.onplaying = null; player.current.onended = null; player.current.onerror = null; player.current.pause(); player.current = null; }
    };
    // New guidance starts speech, not mutation/status rerenders or Stop.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, enabled]);

  return { status, error, blocked, hear, stop };
}