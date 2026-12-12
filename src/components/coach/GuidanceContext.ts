import { createContext } from "react";

export type Guidance = { text: string; stage: string; hint: string };
export const GuidanceContext = createContext<((guidance: Guidance) => void) | null>(null);