import { publicBase } from '../config.js'
import { locales } from '../core/catalog.js'
import qrcode from '../vendor/qrcode.js'
export function quizLink(lang, address = publicBase) {
  if (!Object.hasOwn(locales, lang)) throw new Error('Unknown locale')
  if (!address) return null
  const base = new URL(address)
  if (base.protocol !== 'https:' || base.username || base.password)
    throw new Error('Expected public HTTPS directory')
  base.hash = ''
  base.search = ''
  if (!base.pathname.endsWith('/')) base.pathname += '/'
  base.searchParams.set('q', lang)
  return base.href
}
export function makeQR(url) {
  // Use the smallest Q-level matrix that fits. Keep a four-module quiet zone.
  if (!url || url.length > 230) return null
  const qr = qrcode(0, 'Q')
  qr.addData(url)
  qr.make()
  const n = qr.getModuleCount()
  const unit = Math.floor(328 / (n + 8))
  if (unit < 4) return null
  return { unit, n, dark: (y, x) => qr.isDark(y, x) }
}
export function drawCode(c, qr) {
  const { unit, n, dark } = qr
  const offset = Math.floor((328 - n * unit) / 2)
  c.fillStyle = '#fff'
  c.fillRect(720, 1108, 328, 328)
  c.fillStyle = '#080808'
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++)
      if (dark(y, x)) {
        c.fillRect(720 + offset + x * unit, 1108 + offset + y * unit, unit, unit)
      }
}
