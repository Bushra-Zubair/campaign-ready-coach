import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CoachSays } from "@/components/coach/Avatar";
import { MayaCompanion } from "@/components/coach/MayaGuide";
import { speakWithMaya } from "@/lib/maya-speech.functions";

vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@/lib/maya-speech.functions", () => ({ speakWithMaya: vi.fn() }));
const generate = vi.mocked(speakWithMaya);
const play = vi.fn().mockResolvedValue(undefined);
const pause = vi.fn();

function view(text: string) {
  return <QueryClientProvider client={new QueryClient()}><MayaCompanion><CoachSays text={text} hint="First, read the scenario. Next, check the details. Then, try your answer." /></MayaCompanion></QueryClientProvider>;
}
function mockAudio() {
  vi.stubGlobal("Audio", class {
    onplaying: (() => void) | null = null;
    onended: (() => void) | null = null;
    onerror: (() => void) | null = null;
    pause = pause;
    async play() { await play(); this.onplaying?.(); }
  });
}
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.resetAllMocks(); play.mockResolvedValue(undefined); });

describe("Maya's automatic narration", () => {
  it("automatically speaks guidance once and reuses the recording on replay", async () => {
    mockAudio();
    generate.mockResolvedValue({ audio: "data:audio/wav;base64,AA==" });
    render(view("First instruction"));
    await waitFor(() => expect(play).toHaveBeenCalledOnce());
    expect(generate.mock.calls[0]?.[0]).toEqual({ data: { text: "First instruction" } });
    fireEvent.click(screen.getByRole("button", { name: "Stop Maya" }));
    expect(pause).toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Replay Maya" }));
    await waitFor(() => expect(play).toHaveBeenCalledTimes(2));
    expect(generate).toHaveBeenCalledOnce();
  });
  it("keeps Stop available during automatic preparation and discards late audio", async () => {
    mockAudio();
    let finish: ((value: { audio: string }) => void) | undefined;
    generate.mockReturnValue(new Promise((resolve) => { finish = resolve; }));
    render(view("An instruction"));
    await waitFor(() => expect(generate).toHaveBeenCalledOnce());
    fireEvent.click(screen.getByRole("button", { name: "Stop Maya" }));
    await act(async () => finish?.({ audio: "data:audio/wav;base64,AA==" }));
    expect(play).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Replay Maya" })).toBeVisible();
  });
  it("stops old audio and automatically speaks changed instructions and feedback", async () => {
    mockAudio();
    generate.mockResolvedValue({ audio: "data:audio/wav;base64,AA==" });
    const { rerender } = render(view("First instruction"));
    await waitFor(() => expect(play).toHaveBeenCalledOnce());
    rerender(view("Not quite! Check your units and try again."));
    await waitFor(() => expect(play).toHaveBeenCalledTimes(2));
    expect(pause).toHaveBeenCalled();
    expect(generate.mock.calls[1]?.[0]).toEqual({ data: { text: "Not quite! Check your units and try again." } });
  });
  it("speaks contextual help when the applicant asks how to do the work", async () => {
    mockAudio();
    generate.mockResolvedValue({ audio: "data:audio/wav;base64,AA==" });
    render(view("First instruction"));
    await waitFor(() => expect(play).toHaveBeenCalledOnce());
    fireEvent.click(screen.getByRole("button", { name: "How do I do it?" }));
    await waitFor(() => expect(play).toHaveBeenCalledTimes(2));
    expect(generate.mock.calls[1]?.[0]).toEqual({ data: { text: "Of course! Let's work through it together. First, read the scenario. Next, check the details. Then, try your answer." } });
  });
  it("discards an old preparation when newer guidance arrives", async () => {
    mockAudio();
    let finishOld: ((value: { audio: string }) => void) | undefined;
    generate.mockImplementationOnce(() => new Promise((resolve) => { finishOld = resolve; }));
    generate.mockResolvedValue({ audio: "data:audio/wav;base64,NEW=" });
    const { rerender } = render(view("Old instruction"));
    await waitFor(() => expect(generate).toHaveBeenCalledOnce());
    rerender(view("New instruction"));
    await waitFor(() => expect(play).toHaveBeenCalledOnce());
    await act(async () => finishOld?.({ audio: "data:audio/wav;base64,OLD=" }));
    expect(play).toHaveBeenCalledOnce();
    expect(screen.getByRole("button", { name: "Stop Maya" })).toBeVisible();
  });
  it("offers an enable control if the browser blocks automatic audio, without regenerating", async () => {
    mockAudio();
    generate.mockResolvedValue({ audio: "data:audio/wav;base64,AA==" });
    play.mockRejectedValueOnce(new DOMException("Audio needs a gesture", "NotAllowedError"));
    render(view("First instruction"));
    await waitFor(() => expect(screen.getByRole("button", { name: "Enable Maya's voice" })).toBeVisible());
    fireEvent.click(screen.getByRole("button", { name: "Enable Maya's voice" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Stop Maya" })).toBeVisible());
    expect(generate).toHaveBeenCalledOnce();
  });
});
