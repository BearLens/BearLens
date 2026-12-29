import { logoFile } from '../core/language.js'
import { groupOf, people, traits, quote } from '../core/catalog.js'
import { drawCode, makeQR, quizLink } from './qr.js'
import { button } from '../ui/controls.js'

export function brandFiles(lang) {
  return [logoFile(lang)]
}
export function makePoster({ canvas, img, logos, code, t, lang, url }) {
  canvas.width = 1080
  canvas.height = 1440
  const c = canvas.getContext('2d')
  const { name, saying } = t.profiles[code]
  const { cell, group } = people[code]
  const { color: accent, tint } = groupOf(code)
  const cjk = { 'zh-Hans': 'SC', 'zh-Hant': 'TC', ja: 'JP', ko: 'KR', en: 'SC' }[lang]
  const fontStack =
    'Arial, "Noto Sans CJK ' +
    cjk +
    '", "PingFang ' +
    cjk +
    '", "Apple SD Gothic Neo", "Malgun Gothic", "Hiragino Sans", "Microsoft YaHei", sans-serif'
  const ink = '#17171a',
    muted = '#51535c'
  function font(size, weight) {
    c.font = weight + ' ' + size + 'px ' + fontStack
  }
  function label(str, x, y, size, maxWidth, weight = 600, color = ink, align = 'center') {
    font(size, weight)
    while (c.measureText(str).width > maxWidth && size > 23) font(--size, weight)
    c.fillStyle = color
    c.textAlign = align
    c.fillText(str, x, y, maxWidth)
  }
  function round(x, y, w, h, r, fill) {
    c.beginPath()
    c.moveTo(x + r, y)
    c.arcTo(x + w, y, x + w, y + h, r)
    c.arcTo(x + w, y + h, x, y + h, r)
    c.arcTo(x, y + h, x, y, r)
    c.arcTo(x, y, x + w, y, r)
    c.closePath()
    c.fillStyle = fill
    c.fill()
  }
  function rule(y) {
    c.fillStyle = '#dedee3'
    c.fillRect(62, y, 956, 2)
  }
  c.fillStyle = '#fff'
  c.fillRect(0, 0, 1080, 1440)
  const logoHeight = (358 * logos[0].naturalHeight) / logos[0].naturalWidth
  c.drawImage(logos[0], 56, 91 - logoHeight / 2, 358, logoHeight)
  label(t.groups[group] + '   /   ' + code, 1016, 106, 36, 600, 700, accent, 'right')
  c.fillStyle = tint
  c.beginPath()
  c.arc(540, 425, 260, 0, Math.PI * 2)
  c.fill()
  const n = img.naturalWidth / 2
  c.drawImage(img, (cell % 2) * n, Math.floor(cell / 2) * n, n, n, 254, 138, 572, 572)
  label(name, 540, 808, 90, 960, 800)
  const sayingText = quote(saying, lang)
  font(46, 500)
  const measure = (s) => c.measureText(s).width
  let lines = [sayingText]
  if (measure(sayingText) > 950) {
    const words = lang === 'en' || lang === 'ko' ? sayingText.split(' ') : Array.from(sayingText)
    const join = lang === 'en' || lang === 'ko' ? ' ' : ''
    let best = Infinity
    for (let j = 1; j < words.length; j++) {
      const a = words.slice(0, j).join(join),
        b = words.slice(j).join(join)
      if (/^[，。、：；！？」』）]/.test(b) || /[「『（]$/.test(a)) continue
      const cost = Math.max(measure(a), measure(b)) - (/[，。？！、,?!]$/.test(a) ? 50 : 0)
      if (cost < best) {
        best = cost
        lines = [a, b]
      }
    }
  }
  lines.forEach((s, k) => label(s, 540, lines.length === 1 ? 920 : 887 + k * 62, 46, 950, 500))
  const tags = traits(code, t)
  let size = 32,
    widths,
    total
  do {
    font(size, 600)
    widths = tags.map((s) => Math.ceil(measure(s)) + 44)
    total = widths.reduce((a, b) => a + b, 0) + 3 * 14
    if (total <= 962) break
    size--
  } while (size > 20)
  let left = (1080 - total) / 2
  tags.forEach((tag, k) => {
    round(left, 993, widths[k], 66, 33, tint)
    label(tag, left + widths[k] / 2, 1026 + Math.round(size * 0.35), size, widths[k] - 32, 600, accent)
    left += widths[k] + 14
  })
  rule(1100)
  const qr = makeQR(url)
  if (qr) {
    const link = new URL(url)
    const address = link.host + link.pathname.replace(/\/$/, '')
    label(t.scan, 64, 1213, 54, 621, 700, ink, 'left')
    label(t.time, 65, 1281, 35, 620, 500, muted, 'left')
    label(address, 65, 1361, 37, 630, 600, accent, 'left')
    drawCode(c, qr)
  } else {
    label(url ? t.noQR : t.tagline, 540, 1242, 46, 950, 700, accent)
    label(t.time, 540, 1320, 35, 950, 500, muted)
  }
  return canvas
}
export async function poster({ code, lang, t, openModal }) {
  const { name } = t.profiles[code]
  openModal(
    `<h2 id="modalTitle" class="center">${t.poster}</h2><div id="print" class="center"><p role="status">${t.loading}</p></div>`,
  )
  const modal = document.querySelector('#modal')
  const dest = document.querySelector('#print')
  try {
    const load = async (src) => {
      const image = new Image()
      image.src = src
      await image.decode()
      return image
    }
    const [img, ...logos] = await Promise.all([groupOf(code).file, ...brandFiles(lang)].map(load))
    if (!dest.isConnected || !modal.open) return
    const canvas = makePoster({
        canvas: document.createElement('canvas'),
        img,
        logos,
        code,
        lang,
        t,
        url: quizLink(lang),
      }),
      url = canvas.toDataURL('image/png')
    const filename = 'BearLens-' + code + '-' + lang + '.png'
    dest.innerHTML = `<img class="poster" alt="${name} · ${t.poster}" src="${url}" width="1080" height="1440"><div class="poster-actions"><a class="cta" href="${url}" download="${filename}">${t.download}</a></div><p class="save-note" role="status">${t.press}</p>`
    if (typeof navigator === 'undefined' || !navigator.canShare || !navigator.share || !canvas.toBlob)
      return
    canvas.toBlob((blob) => {
      if (!blob || !dest.isConnected || !modal.open) return
      try {
        const files = [new File([blob], filename, { type: 'image/png' })]
        if (!navigator.canShare({ files })) return
        const box = dest.querySelector('.poster-actions')
        const share = document.createElement('button')
        share.className = 'cta'
        share.textContent = t.share
        share.onclick = async () => {
          try {
            await navigator.share({ files })
          } catch (err) {
            if (err.name !== 'AbortError') dest.querySelector('.save-note').textContent = t.fallback
          }
        }
        box.querySelector('a').className = 'outline'
        box.prepend(share)
      } catch {
        /* Saving the PNG remains available on browsers without file sharing. */
      }
    }, 'image/png')
  } catch {
    dest.innerHTML = '<p>' + t.failed + '</p>' + button('poster', t.retry)
  }
}
