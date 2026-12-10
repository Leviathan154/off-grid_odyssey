import type { ReactNode } from "react";

/**
 * Preset profile pictures. Players pick one of these instead of uploading an image,
 * so there is nothing to moderate. Only the `id` is stored in the database (users.avatar);
 * an empty string means "no pick yet" and falls back to the coloured initial.
 *
 * To add one: give it an id, a label, a background colour and a glyph drawn on a 48×48 grid.
 * Glyphs are stroked in `INK`. Avoid anything that spoils the story (no cyclops, sirens, etc).
 */
const INK = "#f1e7cf";
const stroke = { fill: "none", stroke: INK, strokeWidth: 2.6, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export type AvatarPreset = { id: string; label: string; bg: string; glyph: ReactNode };

export const AVATARS: AvatarPreset[] = [
  { id: "owl", label: "Owl", bg: "#1b2a33", glyph: (
    <g {...stroke}><path d="M13 12 L19 17 Q24 15 29 17 L35 12 L34 26 Q34 38 24 40 Q14 38 14 26 Z" /><circle cx="19.5" cy="26" r="3.6" /><circle cx="28.5" cy="26" r="3.6" /><path d="M22.5 31 L24 34 L25.5 31 Z" /></g>
  ) },
  { id: "ship", label: "Ship", bg: "#24485c", glyph: (
    <g {...stroke}><path d="M8 31 H40 L35 38 H13 Z" /><path d="M24 10 V31" /><path d="M24 12 L36 26 H24 Z" /><path d="M24 15 L14 26 H24" /></g>
  ) },
  { id: "laurel", label: "Laurel", bg: "#3d5a32", glyph: (
    <g {...stroke}><path d="M24 40 C12 38 8 26 12 14" /><path d="M24 40 C36 38 40 26 36 14" /><path d="M13 29 L8 27 M12 22 L7 19 M14 15 L10 11" /><path d="M35 29 L40 27 M36 22 L41 19 M34 15 L38 11" /></g>
  ) },
  { id: "olive", label: "Olive branch", bg: "#55612b", glyph: (
    <g {...stroke}><path d="M10 38 Q24 28 38 10" /><path d="M16 33 Q12 26 18 24 Q22 28 16 33 Z" /><path d="M23 28 Q20 20 27 19 Q29 24 23 28 Z" /><path d="M30 20 Q29 13 36 14 Q36 19 30 20 Z" /></g>
  ) },
  { id: "trident", label: "Trident", bg: "#1f5560", glyph: (
    <g {...stroke}><path d="M24 40 V12" /><path d="M14 12 V20 Q14 26 24 26 Q34 26 34 20 V12" /><path d="M24 12 L24 8" /><path d="M11 15 L14 11 L17 15" /><path d="M31 15 L34 11 L37 15" /></g>
  ) },
  { id: "helmet", label: "Helmet", bg: "#6b3a2a", glyph: (
    <g {...stroke}><path d="M11 30 V24 Q11 12 24 12 Q37 12 37 24 V30 L33 38 H28 V30 H20 V38 H15 Z" /><path d="M24 12 V6 Q30 6 32 11" /></g>
  ) },
  { id: "lyre", label: "Lyre", bg: "#5a3d6b", glyph: (
    <g {...stroke}><path d="M13 10 Q9 24 17 34 Q24 40 31 34 Q39 24 35 10" /><path d="M11 12 H37" /><path d="M19 12 V34 M24 12 V37 M29 12 V34" /></g>
  ) },
  { id: "amphora", label: "Amphora", bg: "#8a4a2a", glyph: (
    <g {...stroke}><path d="M19 8 H29 M20 8 V14 Q12 18 14 30 Q16 40 24 40 Q32 40 34 30 Q36 18 28 14 V8" /><path d="M20 12 Q8 12 10 22 M28 12 Q40 12 38 22" /><path d="M16 26 H32" /></g>
  ) },
  { id: "sun", label: "Sun", bg: "#a8741a", glyph: (
    <g {...stroke}><circle cx="24" cy="24" r="8" /><path d="M24 6 V11 M24 37 V42 M6 24 H11 M37 24 H42 M11 11 L15 15 M33 33 L37 37 M37 11 L33 15 M15 33 L11 37" /></g>
  ) },
  { id: "wave", label: "Wave", bg: "#1d4f7a", glyph: (
    <g {...stroke}><path d="M6 20 Q12 12 18 20 T30 20 T42 20" /><path d="M6 29 Q12 21 18 29 T30 29 T42 29" /><path d="M6 38 Q12 30 18 38 T30 38 T42 38" /></g>
  ) },
  { id: "magnifier", label: "Magnifier", bg: "#7a2a2a", glyph: (
    <g {...stroke}><circle cx="21" cy="21" r="11" /><path d="M29 29 L40 40" /><path d="M16 19 Q18 15 22 15" /></g>
  ) },
  { id: "key", label: "Key", bg: "#4a4a4a", glyph: (
    <g {...stroke}><circle cx="16" cy="24" r="7" /><path d="M23 24 H41 M35 24 V31 M41 24 V29" /></g>
  ) },
  { id: "column", label: "Column", bg: "#6e6a5c", glyph: (
    <g {...stroke}><path d="M10 12 H38 M12 12 V8 H36 V12" /><path d="M16 12 V36 M24 12 V36 M32 12 V36" /><path d="M10 36 H38 M8 40 H40" /></g>
  ) },
  { id: "compass", label: "Compass", bg: "#2f4a3a", glyph: (
    <g {...stroke}><circle cx="24" cy="24" r="16" /><path d="M24 11 L29 24 L24 37 L19 24 Z" /><path d="M24 11 V8" /></g>
  ) },
];

const BY_ID = new Map(AVATARS.map((a) => [a.id, a]));
export const getAvatarPreset = (id: string | null | undefined) => (id ? BY_ID.get(id) ?? null : null);
export const isAvatarId = (id: unknown): id is string => typeof id === "string" && (id === "" || BY_ID.has(id));
