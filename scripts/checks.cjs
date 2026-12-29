require('./language.cjs')
const assert = require('node:assert/strict'),
  fs = require('fs')
const keys = Object.keys
const equalKeys = (x, y) => assert.deepEqual(keys(x).sort(), keys(y).sort())
async function main() {
  const { dimensions, pools, choices, people, groups, locales, traits, groupOf } = await import(
    '../dist/core/catalog.js'
  )
  const { makeSession, validSession, score } = await import('../dist/core/quiz.js')
  const { content } = await import('../dist/ui/localization.js')
  const views = await import('../dist/ui/views.js')
  const { makePoster, brandFiles } = await import('../dist/services/poster.js')
  const { quizLink, makeQR } = await import('../dist/services/qr.js')
  const posters = process.argv.includes('--posters')
  const canvas = posters ? require('@napi-rs/canvas') : null
  const cache = {}
  function load(file) {
    assert(fs.existsSync('dist/' + file), file)
    if (posters && !cache[file]) {
      const img = new canvas.Image()
      img.src = fs.readFileSync('dist/' + file)
      cache[file] = img
    }
    return cache[file]
  }
  if (posters) fs.mkdirSync('.qa/prints', { recursive: true })
  equalKeys(content, locales)
  assert.equal(keys(people).length, 16)
  const questions = Object.values(pools).flat()
  assert.equal(new Set(questions).size, 24)
  assert.equal(new Set(Object.values(people).map((p) => p.group + p.cell)).size, 16)
  assert.equal(new Set(Object.values(people).map((p) => p.mask)).size, 16)
  assert.equal(traits('ZZZZ', content['zh-Hans']).join('/'), '低调自用/按需使用/即兴发挥/解决问题')
  assert.equal(traits('VIBE', content['zh-Hans']).join('/'), '低调自用/抢先尝鲜/即兴发挥/寻找乐趣')
  assert.equal(quizLink('ja', ''), null)
  assert.equal(makeQR(null), null)
  assert.equal(quizLink('ja', 'https://127.0.0.1/test?x=5#details'), 'https://127.0.0.1/test/?q=ja')
  assert.throws(() => quizLink('ja', 'http://127.0.0.1/'))
  assert(makeQR(quizLink('en', 'https://127.0.0.1/')))
  assert(!makeQR('a'.repeat(250)))
  const damaged = makeSession()
  damaged.deck[2].order = ['left', 'left', 'left', 'left']
  assert(!validSession(damaged))
  for (let i = 0; i < 1000; i++) {
    const s = makeSession()
    assert(validSession(s))
    for (let j = 0; j < 20; j += 4) assert.equal(new Set(s.deck.slice(j, j + 4).map((q) => q.d)).size, 4)
    s.answers = s.deck.map((q) => q.order[Math.floor(Math.random() * 4)])
    s.pos = 20
    assert(validSession(s))
    const v = score(s)
    assert(Object.values(v.points).every(([a, b]) => (a + b) % 2 === 1 && a !== b))
    assert.deepEqual(score({ deck: s.deck.toReversed(), answers: s.answers.toReversed() }), v)
    const opposite = s.answers.map((a) => keys(choices).find((k) => choices[k] === -choices[a]))
    assert.equal(people[score({ ...s, answers: opposite }).winner].mask, 15 - people[v.winner].mask)
  }
  load('cast0.webp')
  for (const [lang, t] of Object.entries(content)) {
    assert.equal(quizLink(lang), 'https://bearlens.github.io/BearLens/?q=' + lang)
    equalKeys(t, content['zh-Hans'])
    equalKeys(t.groups, groups)
    equalKeys(t.profiles, people)
    assert.deepEqual(
      keys(t.axes).sort(),
      Object.values(dimensions)
        .flatMap((d) => [d.left, d.right])
        .sort(),
    )
    assert.deepEqual(keys(t.questions).sort(), questions.slice().sort())
    for (const q of Object.values(t.questions)) {
      equalKeys(q.options, choices)
      assert([q.prompt, ...Object.values(q.options)].every((v) => typeof v === 'string' && v.trim()))
    }
    const logos = brandFiles(lang).map(load)
    assert.equal(views.home(t, lang, 'start').match(/class="person"/g).length, 16)
    for (const [code, p] of Object.entries(people)) {
      const img = load(groupOf(code).file),
        profile = t.profiles[code]
      if (posters)
        for (const image of [img, ...logos]) {
          await image.decode()
          assert(image.naturalWidth > 0)
        }
      assert(['name', 'saying', 'desc', 'tip'].every((k) => profile[k]?.trim()))
      const s = makeSession()
      for (const q of s.deck) {
        assert(views.quiz(t, s).includes(t.questions[q.id].prompt))
        s.answers.push(p.mask & dimensions[q.d].bit ? 'strongRight' : 'strongLeft')
        s.pos++
      }
      const v = score(s)
      assert.equal(v.winner, code)
      assert.equal(v.others.length, 4)
      const html = views.result(t, lang, v)
      assert(html.includes(profile.name) && !html.includes('undefined'))
      if (posters) {
        const surface = canvas.createCanvas(1080, 1440)
        const ctx = surface.getContext('2d'),
          put = ctx.fillText.bind(ctx)
        const labels = []
        ctx.fillText = (text, x, y, w) => {
          labels.push(text)
          assert(ctx.measureText(text).width <= w + 1, text)
          put(text, x, y, w)
        }
        const url = quizLink(lang)
        makePoster({ canvas: surface, img, logos, code, t, lang, url })
        assert(labels.includes('bearlens.github.io/BearLens'))
        assert(labels.includes(t.scan))
        // Ensure PNG decoders finished before the drawing pass.
        const ink = (x, y, w, h) =>
          ctx.getImageData(x, y, w, h).data.filter((v, i) => i % 4 === 0 && v < 160).length
        assert(ink(50, 40, 110, 110) > 900, 'missing brand mark')
        assert(ink(255, 145, 570, 564) > 4000, 'missing character ' + code)
        fs.writeFileSync('.qa/prints/' + code + '-' + lang + '.png', surface.toBuffer('image/png'))
      }
    }
  }
  console.log(
    'Passed 1,000 randomized checks and 80 locale/type combinations.',
    posters ? '80 posters rendered.' : '',
  )
}
main().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
