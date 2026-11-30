/** 'fig' = piirretty keiju, jonka asu kehittyy tason mukana. */
/** Hahmot ryhmiteltyinä valitsinta varten. Vanhat valinnat säilyvät kelvollisina. */
export const AVATAR_GROUPS: { title: string; items: string[] }[] = [
  { title: 'Bilemimmit', items: ['💃🏻', '💃🏼', '💃🏽', '💃🏾', '💃🏿', '👯‍♀️', '🪩', '🥂', '🍹', '🎤', '🎧', '😎', '🕶️', '💋', '🔥', '🪭'] },
  { title: 'Keijut', items: ['fig', '🧚🏻‍♀️', '🧚🏼‍♀️', '🧚🏽‍♀️', '🧚🏾‍♀️', '🧚🏿‍♀️', '🧚🏻‍♂️', '🧚🏼‍♂️', '🧚🏽‍♂️', '🧚🏾‍♂️', '🧚🏿‍♂️', '🧚'] },
  { title: 'Taruhahmot', items: ['🧝🏼‍♀️', '🧝🏽‍♂️', '🧙🏼‍♀️', '🧙🏽‍♂️', '🧜🏼‍♀️', '🧜🏽‍♂️', '🧞‍♀️', '🦄', '🐉', '🐲'] },
  { title: 'Eläimet', items: ['🦋', '🐰', '🦊', '🐸', '🐝', '🦉', '🐞', '🐱', '🐶', '🐢', '🦔', '🐙', '🐧', '🐼', '🦁', '🦜'] },
  { title: 'Luonto ja taika', items: ['🍄', '🌸', '🌷', '🌻', '🌼', '🍀', '🌙', '⭐', '☀️', '❄️', '🌈', '🔮', '🪄'] },
];
export const AVATAR_EMOJIS: string[] = AVATAR_GROUPS.flatMap((g) => g.items);
export const AVATAR_BGS = [
  '#f8d7ec', '#d7f2e3', '#e4d9fb', '#fde8c4', '#d4ecfb', '#ffd9d2', '#f3f0b8', '#ffe0f4',
  '#ffd9b8', '#ffc9d6', '#ffe9a8', '#fcd0c0',
  'linear-gradient(135deg,#ff7849,#ff4d7d)', 'linear-gradient(135deg,#ffc93c,#ff7849)', 'linear-gradient(135deg,#ff4d7d,#7c3aed)', 'linear-gradient(135deg,#0ea5e9,#ffc93c)', 'linear-gradient(135deg,#1e1b4b,#ff4d7d)', 'radial-gradient(circle,#fff7d6,#ff9f6b)',
  'linear-gradient(135deg,#ff4d94,#8b5cf6)', 'linear-gradient(135deg,#8b5cf6,#38bdf8)', 'linear-gradient(135deg,#fbbf24,#fb7185)', 'linear-gradient(135deg,#34d399,#38bdf8)',
  'linear-gradient(135deg,#fde68a,#f9a8d4)', 'linear-gradient(135deg,#a78bfa,#f472b6)', 'linear-gradient(135deg,#1e1b4b,#7c3aed)', 'radial-gradient(circle,#ffffff,#f9a8d4)',
];

export function avatarUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/avatars/${path}`;
}
