import { dimensions, pools, people, choices } from './catalog.js'
const axes = Object.keys(dimensions)
const byMask = new Map(Object.entries(people).map(([code, p]) => [p.mask, code]))
const rounds = 5
export const total = axes.length * rounds
function shuffle(items) {
  const a = items.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
export function makeSession() {
  const shuffled = Object.fromEntries(axes.map((d) => [d, shuffle(pools[d])]))
  const deck = []
  for (let i = 0; i < rounds; i++)
    for (const d of shuffle(axes)) {
      deck.push({ d, id: shuffled[d][i], order: shuffle(Object.keys(choices)) })
    }
  return { deck, answers: [], pos: 0 }
}
export function validSession(s) {
  if (
    !s ||
    !Array.isArray(s.deck) ||
    s.deck.length !== total ||
    !Array.isArray(s.answers) ||
    !Number.isInteger(s.pos) ||
    s.pos < 0 ||
    s.pos > s.answers.length ||
    s.answers.length > total
  )
    return false
  const seen = new Set()
  for (const q of s.deck) {
    if (
      !q ||
      typeof q.id !== 'string' ||
      !axes.includes(q.d) ||
      !pools[q.d].includes(q.id) ||
      seen.has(q.id)
    )
      return false
    if (
      !Array.isArray(q.order) ||
      q.order.length !== 4 ||
      !Object.keys(choices).every((k) => q.order.includes(k))
    )
      return false
    seen.add(q.id)
  }
  return (
    axes.every((d) => s.deck.filter((q) => q.d === d).length === rounds) &&
    s.answers.every((k) => typeof k === 'string' && Object.hasOwn(choices, k))
  )
}
export function score({ deck, answers }) {
  const points = Object.fromEntries(axes.map((d) => [d, [0, 0]]))
  deck.forEach(({ d }, i) => {
    const v = choices[answers[i]]
    points[d][v > 0 ? 1 : 0] += Math.abs(v)
  })
  const mask = axes.reduce((m, d) => (points[d][1] > points[d][0] ? m | dimensions[d].bit : m), 0)
  const margins = axes.map((d) => {
    const [a, b] = points[d]
    return Math.abs(a - b) / (a + b)
  })
  const min = Math.min(...margins)
  const others = axes.flatMap((d, i) =>
    margins[i] === min ? [byMask.get(mask ^ dimensions[d].bit)] : [],
  )
  return { winner: byMask.get(mask), others, points }
}
