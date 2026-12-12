export type ChatMessage = { role: "maya" | "user"; text: string };
export type RoleSuggestion = { title: string; reason: string; skills: string[] };

export const MAYA_OPENING = "Hi, I'm Maya! Before we pick a job, tell me a little about you. What kind of work do you enjoy most?";
export const CORE_ROLE = "Digital Marketing Assistant";

const pool: (RoleSuggestion & { keys: string[] })[] = [
  { title: "Social Media Coordinator", reason: "You enjoy creating and sharing content with people.", skills: ["Social media", "Writing", "Canva"], keys: ["social", "instagram", "tiktok", "post", "people", "community"] },
  { title: "Content Writer", reason: "You like writing and explaining ideas clearly.", skills: ["Writing", "SEO basics", "Research"], keys: ["writ", "story", "blog", "read", "word"] },
  { title: "Junior Graphic Designer", reason: "You have a creative, visual side.", skills: ["Canva", "Photoshop", "Video editing"], keys: ["design", "draw", "art", "visual", "creative", "video", "photo"] },
  { title: "PPC Marketing Associate", reason: "You like numbers and seeing results.", skills: ["Google Ads", "Analytics", "Keywords"], keys: ["number", "data", "math", "excel", "analy", "result"] },
];

/** Always 3 roles with the Digital Marketing Assistant first, ranked by keywords in the user's answers. */
export function fallbackSuggestions(answers: string): RoleSuggestion[] {
  const t = answers.toLowerCase();
  const ranked = [...pool].sort((a, b) => b.keys.filter((k) => t.includes(k)).length - a.keys.filter((k) => t.includes(k)).length);
  return [
    { title: CORE_ROLE, reason: "It mixes content, design and data, and it's the role you can train for today.", skills: ["Social media", "Writing", "Google Ads"] },
    ...ranked.slice(0, 2).map(({ keys: _k, ...r }) => r),
  ];
}

/** Ensure the trainable role is always offered, and keep exactly 3 suggestions. */
export function withCoreRole(list: RoleSuggestion[]): RoleSuggestion[] {
  if (list.some((r) => r.title.toLowerCase().includes("digital marketing"))) return list.slice(0, 3);
  return [fallbackSuggestions("")[0]!, ...list].slice(0, 3);
}
