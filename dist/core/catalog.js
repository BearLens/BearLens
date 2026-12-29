// Codes are permanent identities. Bits encode traits and never depend on list order.
export const locales = {
  en: 'English',
  'zh-Hans': '简体中文',
  'zh-Hant': '繁體中文',
  ja: '日本語',
  ko: '한국어',
}
export const dimensions = {
  sharing: { bit: 4, left: 'public', right: 'private' },
  adoption: { bit: 8, left: 'early', right: 'needed' },
  process: { bit: 2, left: 'planned', right: 'spontaneous' },
  purpose: { bit: 1, left: 'practical', right: 'playful' },
}
export const pools = {
  sharing: ['deadline', 'trick', 'resume', 'showcase', 'agent', 'chatroom'],
  adoption: ['launch', 'button', 'hiring', 'twin', 'techniques', 'steps'],
  process: ['factory', 'company', 'prompts', 'credits', 'redesign', 'bookmarks'],
  purpose: ['dinner', 'reply', 'feature', 'meeting', 'like', 'understood'],
}
export const choices = { strongLeft: -3, left: -1, right: 1, strongRight: 3 }
export const groups = {
  pitch: { file: 'cast-twin.webp', color: '#70419e', tint: '#f4eefd' },
  night: { file: 'cast2.webp', color: '#00695f', tint: '#e4f7f2' },
  reality: { file: 'cast3.webp', color: '#294ba4', tint: '#eaf1ff' },
  off: { file: 'cast4.webp', color: '#895200', tint: '#fff4d8' },
}
// The grid cell is independent of the trait mask.
export const people = {
  BOSS: { mask: 0, group: 'pitch', cell: 0 },
  SOLO: { mask: 1, group: 'pitch', cell: 1 },
  GURU: { mask: 2, group: 'pitch', cell: 2 },
  TWIN: { mask: 3, group: 'pitch', cell: 3 },
  FOMO: { mask: 4, group: 'night', cell: 0 },
  GEEK: { mask: 5, group: 'night', cell: 1 },
  HUSH: { mask: 6, group: 'night', cell: 2 },
  VIBE: { mask: 7, group: 'night', cell: 3 },
  FACT: { mask: 8, group: 'reality', cell: 0 },
  EDIT: { mask: 9, group: 'reality', cell: 1 },
  HELP: { mask: 10, group: 'reality', cell: 2 },
  MEME: { mask: 11, group: 'reality', cell: 3 },
  COST: { mask: 12, group: 'off', cell: 0 },
  SAVE: { mask: 13, group: 'off', cell: 1 },
  ZZZZ: { mask: 14, group: 'off', cell: 2 },
  CHAT: { mask: 15, group: 'off', cell: 3 },
}
export const groupOf = (code) => groups[people[code].group]
export const traits = (code, t) =>
  Object.values(dimensions).map(({ bit, left, right }) => t.axes[people[code].mask & bit ? right : left])
export const quote = (s, lang) => (lang === 'en' || lang === 'ko' ? '“' + s + '”' : '「' + s + '」')
