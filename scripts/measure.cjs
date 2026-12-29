const assert = require('node:assert/strict')
const content = require('../dist/ui/localization.js').content
const { shortNames } = require('../dist/core/language.js')
const ctx = require('@napi-rs/canvas').createCanvas(5, 5).getContext('2d')
function width(s, size, weight = 400) {
  ctx.font = weight + ' ' + size + 'px "Liberation Sans","Noto Sans CJK JP",sans-serif'
  return ctx.measureText(s).width
}
function rows(s, w, size, weight = 400) {
  let n = 1,
    line = ''
  for (const part of s.match(/[A-Za-z0-9’'-]+|./gu) || []) {
    if (width(line + part, size, weight) > w) {
      n++
      line = part.trimStart()
    } else line += part
    assert(width(line, size, weight) <= w + 1, [part, w])
  }
  return n
}
for (let [w, h] of [
  [320, 568],
  [360, 640],
  [375, 667],
  [390, 844],
  [412, 915],
  [430, 932],
]) {
  const short = h <= 680
  let highest = 0,
    overflow = 0,
    top = 0,
    headlineRows = 0,
    dialogH = 0
  for (const [lang, t] of Object.entries(content)) {
    const navLabel = shortNames[lang],
      compact = lang === 'ja' || lang === 'ko'
    const nav =
      (w <= 380 ? 120 : 140) +
      88 +
      (w > 365 ? 4 : 0) +
      Math.max(54, width(navLabel, 14, 500) + (w <= 380 ? 20 : 44))
    assert(nav <= w - 28, 'nav ' + w + ' ' + nav)
    const titleSize =
      w <= 365 ? w * (compact ? 0.1 : 0.12) : compact ? w * 0.106 : lang === 'en' ? w * 0.12 : w * 0.128
    const nr = t.headline.split('<br>').reduce((n, s) => n + rows(s, 0.89 * w, titleSize, 700), 0)
    headlineRows = Math.max(headlineRows, nr)
    const intro = (w <= 365 && lang.startsWith('zh-') ? t.intro.replace('<br>', '') : t.intro)
      .split('<br>')
      .reduce(
        (n, s) =>
          n + rows(s, w * 0.89, compact ? (w <= 365 ? 13 : 15) : Math.max(14, Math.min(16, w * 0.039))),
        0,
      )
    const startBottom =
      62 +
      (short ? 8 : 21) +
      titleSize * nr * 1.22 +
      (short ? 3 * 10 : 3 * 18) +
      Math.min((short ? 0.65 : 0.81) * w, (short ? 0.31 : 0.34) * h, 330) +
      intro * 16 * 1.55 +
      52
    top = Math.max(top, startBottom)
    for (const item of Object.values(t.questions)) {
      const q = [item.prompt, ...Object.values(item.options)]
      const size = short ? 21 : Math.max(21, w * 0.0565)
      const titleHeight = rows(q[0], w * 0.91, size, 700) * size * 1.35
      const answersHeight = q
        .slice(1)
        .reduce(
          (n, s) =>
            n +
            Math.max(
              short ? 52 : 58,
              rows(s, 0.91 * w - (short ? 60 : 64), 16, 500) * 23.2 + (short ? 20 : 26),
            ),
          0,
        )
      const bottom =
        62 +
        (short ? 6 : 22) +
        24 +
        14 +
        titleHeight +
        (short ? 31 : 44) +
        answersHeight +
        (short ? 8 : 10) * 3
      highest = Math.max(bottom, highest)
      if (bottom > h) overflow++
    }
    const insideW = Math.min(0.94 * w, 465) - 30
    const maxImageH =
      (Math.min(insideW, Math.max(h <= 620 ? 184 : 205, 0.7 * h - (h <= 620 ? 162 : 136))) * 4) / 3
    const dialog =
      (h <= 620 ? 12 : 28) +
      Math.max(34, rows(t.poster, insideW - 84, 19, 700) * 25.65) +
      12 +
      maxImageH +
      14 +
      Math.max(
        48,
        ...[t.download, t.share].map((x) => rows(x, (insideW - 8) / 2 - 14, 15, 600) * 18.75 + 18),
      ) +
      12 +
      rows(t.press, insideW, 14) * 20.3
    dialogH = Math.max(dialogH, dialog)
    for (const profile of Object.values(t.profiles)) {
      const a = [profile.name, profile.saying]
      rows(a[0], w * 0.9, w <= 365 ? 27 : Math.max(28, w * 0.082), 700)
      rows(a[0], (w * 0.89 - 12) / 2 - 6, w <= 365 ? 15 : 16, 700)
      rows(a[1], w * 0.9, 18, 600)
    }
  }
  assert(top <= h && overflow === 0 && dialogH < 0.94 * h - 2)
  console.log({
    w,
    h,
    headlineRows,
    startBottom: Math.ceil(top),
    maxQuizBottom: Math.ceil(highest),
    overflow,
    dialogH: Math.ceil(dialogH),
    dialogLimit: Math.floor(0.94 * h - 2),
  })
}
