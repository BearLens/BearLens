const { createCanvas, loadImage } = require('@napi-rs/canvas')
const { writeFileSync } = require('node:fs')
const assert = require('node:assert/strict')

function draw(img, [x, y, w, h], width, height, padding = 0) {
  const canvas = createCanvas(width, height)
  const ctx = canvas.getContext('2d')
  if (padding) {
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, width, height)
  }
  const scale = Math.min((width - 2 * padding) / w, (height - 2 * padding) / h)
  const dw = Math.round(w * scale), dh = Math.round(h * scale)
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(img, x, y, w, h, Math.floor((width - dw) / 2), Math.floor((height - dh) / 2), dw, dh)
  return canvas
}

function bounds(img, white = false) {
  const { width, height } = img
  const ctx = createCanvas(width, height).getContext('2d')
  ctx.drawImage(img, 0, 0)
  const { data } = ctx.getImageData(0, 0, width, height)
  let left = width, right = -1, top = height, bottom = -1
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const i = 4 * (y * width + x)
      if (data[i + 3] <= 10) continue
      if (white && Math.min(data[i], data[i + 1], data[i + 2]) >= 215) continue
      left = Math.min(left, x)
      right = Math.max(right, x)
      top = Math.min(top, y)
      bottom = Math.max(bottom, y)
    }
  assert(right >= left && bottom >= top, 'Empty artwork')
  return [left, top, right - left + 1, bottom - top + 1]
}

async function main() {
  const ja = await loadImage('artwork/BearLens-ja.webp')
  assert.equal(ja.width, 1254)
  assert.equal(ja.height, 1254)
  const wordmark = draw(ja, [327, 542, 625, 171], 625, 171)
  writeFileSync('dist/brand-ja.webp', wordmark.encodeSync('webp', 100))
  for (const lang of ['en', 'zh-Hans', 'zh-Hant', 'ko']) {
    const img = await loadImage('artwork/BearLens-' + lang + '.png')
    assert(img.width >= 720, lang)
    const box = bounds(img)
    const logo = draw(img, box, 720, Math.round(720 * box[3] / box[2]))
    writeFileSync('dist/brand-' + lang + '.webp', logo.encodeSync('webp', 100))
  }
  const ears = await loadImage('artwork/BearLens-14-BearEars.webp')
  const icon = draw(ears, bounds(ears, true), 192, 192, 8)
  writeFileSync('dist/bearlens.png', icon.encodeSync('png'))
  if (process.argv.includes('--logo-only')) return
  for (const name of ['cast0', 'cast-twin', 'cast2', 'cast3', 'cast4']) {
    const img = await loadImage('artwork/' + name + '.png')
    assert.equal(img.width, img.height, name + ' must be square')
    const canvas = draw(img, [0, 0, img.width, img.height], img.width, img.height)
    writeFileSync('dist/' + name + '.webp', canvas.encodeSync('webp', 94))
  }
}
main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
