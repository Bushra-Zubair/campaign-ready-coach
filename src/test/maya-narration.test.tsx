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
  return <QueryClientProvider client={new QueryClient()}><MayaCompanion><CoachSays text={text} /></MayaCompanion></QueryClientProvider>;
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

afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.clearAllMocks(); });

describe("Maya's tap-to-hear narration", () => {
  it("speaks only on tap and reuses the generated recording on replay", async () => {
    mockAudio();
    generate.mockResolvedValue({ audio: "data:audio/wav;base64,AA==" });
    const { rerender } = render(view("First instruction"));
    rerender(view("Updated instruction"));
    expect(generate).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: /^Hear Maya$/ }));
    await waitFor(() => expect(play).toHaveBeenCalledOnce());
    expect(generate.mock.calls[0]?.[0]).toEqual({ data: { text: "Updated instruction" } });
    fireEvent.click(screen.getByRole("button", { name: /^Stop Maya$/ }));
    expect(pause).toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: /^Hear Maya$/ }));
    await waitFor(() => expect(play).toHaveBeenCalledTimes(2));
    expect(generate).toHaveBeenCalledOnce();
  });

  it("keeps Stop available during preparation and does not play a stopped result", async () => {
    mockAudio();
    let finish: ((value: { audio: string }) => void) | undefined;
    generate.mockReturnValue(new Promise((resolve) => { finish = resolve; }));
    render(view("An instruction"));
    fireEvent.click(screen.getByRole("button", { name: /^Hear Maya$/ }));
    await waitFor(() => expect(generate).toHaveBeenCalledOnce());
    fireEvent.click(screen.getByRole("button", { name: /^Stop Maya$/ }));
    await act(async () => finish?.({ audio: "data:audio/wav;base64,AA==" }));
    expect(play).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: /^Hear Maya$/ })).toBeVisible();
  });

  it("stops old guidance when the applicant moves to another instruction", async () => {
    mockAudio();
    generate.mockResolvedValue({ audio: "data:audio/wav;base64,AA==" });
    const { rerender } = render(view("First instruction"));
    fireEvent.click(screen.getByRole("button", { name: /^Hear Maya$/ }));
    await waitFor(() => expect(play).toHaveBeenCalledOnce());
    rerender(view("New instruction"));
    expect(pause).toHaveBeenCalled();
    expect(generate).toHaveBeenCalledOnce();
    expect(screen.getByRole("button", { name: /^Hear Maya$/ })).toBeVisible();
  });
});