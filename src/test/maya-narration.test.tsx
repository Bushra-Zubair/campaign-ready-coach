import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CoachSays } from "@/components/coach/Avatar";
import { MayaCompanion } from "@/components/coach/MayaGuide";

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe("Maya's tap-to-hear narration", () => {
  it("does not narrate guidance changes until the applicant taps, and prefers a feminine voice", () => {
    const voice = { name: "Microsoft Jenny Online (Natural)", lang: "en-US" };
    const speak = vi.fn();
    vi.stubGlobal("speechSynthesis", { cancel: vi.fn(), getVoices: () => [voice], speak });
    vi.stubGlobal("SpeechSynthesisUtterance", class { constructor(public text: string) {} });
    const { rerender } = render(<MayaCompanion><CoachSays text="First instruction" /></MayaCompanion>);
    rerender(<MayaCompanion><CoachSays text="Updated instruction" /></MayaCompanion>);
    expect(speak).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: /^Hear Maya$/ }));
    expect(speak).toHaveBeenCalledOnce();
    expect(speak.mock.calls[0]?.[0]).toMatchObject({ text: "Updated instruction", voice });
  });
});