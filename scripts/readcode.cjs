const { createCanvas, loadImage } = require('@napi-rs/canvas')
const jsQR = require('jsqr')
const assert = require('node:assert/strict')
const { quizLink } = require('../dist/services/qr.js')
const { people, locales } = require('../dist/core/catalog.js')

async function checkPoster(file, lang, width = 1080) {
  const image = await loadImage(file)
  assert.equal(image.width, 1080)
  assert.equal(image.height, 1440)
  const frame = createCanvas(width, (width * 4) / 3)
  const ctx = frame.getContext('2d')
  ctx.drawImage(image, 0, 0, frame.width, frame.height)
  if (width < image.width) {
    const jpeg = await loadImage(frame.encodeSync('jpeg', 72))
    ctx.drawImage(jpeg, 0, 0)
  }
  // Check the full footer when disabled, including the usual QR area.
  const target = quizLink(lang)
  const left = target ? (width * 2) / 3 : 0
  const pixels = ctx.getImageData(left, width, width - left, frame.height - width)
  const result = jsQR(pixels.data, pixels.width, pixels.height)
  if (target) assert.equal(result?.data, target, file + ' @' + width)
  else assert.equal(result, null, file + ' @' + width)
}
module.exports = { checkPoster }

async function main() {
  let count = 0
  for (const lang of Object.keys(locales))
    for (const code of Object.keys(people)) {
      const file = '.qa/prints/' + code + '-' + lang + '.png'
      for (const width of [1080, 540, 360]) {
        await checkPoster(file, lang, width)
        count++
      }
    }
  console.log('Poster QR checks passed:', count)
}
if (require.main === module)
  main().catch((e) => {
    console.error(e)
    process.exitCode = 1
  })
