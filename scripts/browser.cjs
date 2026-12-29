const fs = require('node:fs'),
  assert = require('node:assert/strict'),
  http = require('node:http')
const { chromium } = require('playwright')
const { content } = require('../dist/ui/localization.js')
const { checkPoster } = require('./readcode.cjs')
const { publicBase } = require('../dist/config.js')
const prefix = new URL(publicBase).pathname
const server = http.createServer((req, res) => {
  const { pathname } = new URL(req.url, 'http://127.0.0.1/')
  if (!pathname.startsWith(prefix)) {
    res.writeHead(404)
    return res.end()
  }
  const path = pathname.slice(prefix.length) || 'index.html'
  const mime = {
    html: 'text/html; charset=utf-8',
    js: 'text/javascript; charset=utf-8',
    css: 'text/css',
    webp: 'image/webp',
    png: 'image/png',
  }[path.split('.').at(-1)]
  if (!mime || !/^([\w-]+\/)*[\w-]+\.\w+$/.test(path) || !fs.existsSync('dist/' + path)) {
    res.writeHead(404)
    return res.end()
  }
  res.setHeader('Content-Type', mime)
  fs.createReadStream('dist/' + path).pipe(res)
})
async function run(browser, url, lang, width, height) {
  const errors = []
  const page = await browser.newPage({
    viewport: { width, height },
    reducedMotion: 'reduce',
    hasTouch: width < 740,
  })
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  page.setDefaultTimeout(8000)
  const act = (a) =>
    page
      .locator('[data-action="' + a + '"]:visible')
      .first()
      .click()
  const checkWidth = async () =>
    assert(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      'horizontal overflow ' + lang + ' ' + width,
    )
  const shot = async (name) => {
    if (process.env.SNAPSHOTS) await page.screenshot({ path: '.qa/' + lang + '-' + name + '.png' })
  }
  const wait = (n) =>
    page.waitForFunction((n) => Number(document.querySelector('.quiz b')?.textContent) === n, n)
  const text = () => page.locator('.fade').textContent()
  await page.goto(url)
  const storageKey = await page.evaluate(() => 'bear-quiz-v1:' + location.pathname)
  assert.equal(await page.locator('.person').count(), 16)
  await page.selectOption('select', lang)
  await page.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth))
  assert.equal(await page.getAttribute('.logo img', 'src'), 'brand-' + lang + '.webp')
  await page.locator('select').blur()
  await checkWidth()
  await shot('home')
  await act('person-ZZZZ')
  assert.equal(await page.textContent('#modalTitle'), content[lang].profiles.ZZZZ.name)
  await act('close')
  await page.goto(url + '?q=' + lang)
  await wait(1)
  assert.equal(page.url(), url)
  const first = await text()
  await page.keyboard.press('a')
  await wait(2)
  await act('back')
  await wait(1)
  assert.equal(await text(), first)
  assert.equal(await page.locator('.chosen').count(), 1)
  await act('answer-2')
  await wait(2)
  const second = await text()
  await page.reload()
  await wait(2)
  assert.equal(await text(), second)
  await page.selectOption('select', lang === 'en' ? 'ja' : 'en')
  await page.selectOption('select', lang)
  assert.equal(await text(), second)
  await act('gallery')
  await act('resume')
  await wait(2)
  assert.equal(await text(), second)
  await shot('quiz')
  for (let n = 2; n <= 20; n++) {
    await wait(n)
    await checkWidth()
    await act('answer-' + (n % 4))
  }
  await page.waitForSelector('.result')
  const result = await text()
  assert(!result.includes('undefined'))
  await checkWidth()
  await page.reload()
  await page.waitForSelector('.result')
  assert.equal(await text(), result)
  await shot('result')
  await act('poster')
  await page.waitForSelector('.poster')
  await shot('poster')
  assert(await page.evaluate(() => document.querySelector('.poster').naturalWidth === 1080))
  if (width < 740)
    assert(
      await page.evaluate(
        () => document.querySelector('[download]').getBoundingClientRect().bottom < innerHeight,
      ),
      'download button outside viewport ' + lang,
    )
  const download = page.waitForEvent('download')
  await page.click('[download]')
  const item = await download
  assert(item.suggestedFilename().endsWith('-' + lang + '.png'))
  await checkPoster(await item.path(), lang)
  await act('close')
  await act('home')
  await act('clear')
  await act('confirm')
  assert.equal(await page.evaluate((k) => sessionStorage.getItem(k), storageKey), null)
  await page.evaluate((k) => sessionStorage.setItem(k, '{invalid'), storageKey)
  await page.goto(url + '?q=unknown')
  await page.waitForSelector('.hero')
  assert.equal(await page.getAttribute('html', 'lang'), lang)
  assert.deepEqual(errors, [])
  console.log(lang, width, height, 'passed quiz, resume, locale, result, PNG, QR, reset')
  await page.close()
}
async function measureScreens(browser, url) {
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  await page.goto(url)
  await page.waitForSelector('.hero')
  for (const [width, height] of [
    [320, 568],
    [360, 640],
    [375, 667],
    [390, 844],
    [412, 915],
    [430, 932],
    [768, 1024],
    [1440, 900],
  ]) {
    await page.setViewportSize({ width, height })
    for (const lang of Object.keys(content)) {
      await page.selectOption('select', lang)
      const stats = await page.evaluate(async (lang) => {
        const { quiz } = await import('./ui/views.js')
        const { content } = await import('./ui/localization.js')
        const { pools, choices } = await import('./core/catalog.js')
        const t = content[lang],
          main = document.querySelector('main')
        await document.fonts.ready
        const bottom = (s) => document.querySelector(s).getBoundingClientRect().bottom
        const over = () => document.documentElement.scrollWidth > innerWidth
        const hero = bottom('.hero .cta')
        const nav =
          document.querySelector('nav').getBoundingClientRect().left -
          document.querySelector('.logo').getBoundingClientRect().right
        const home = main.innerHTML
        let clipped = over(),
          maxBottom = 0
        for (const [d, ids] of Object.entries(pools))
          for (const id of ids) {
            const q = { d, id, order: Object.keys(choices) }
            main.innerHTML = quiz(t, { deck: Array(20).fill(q), pos: 0, answers: [] })
            maxBottom = Math.max(maxBottom, bottom('.option:last-child'))
            clipped ||= over()
          }
        main.innerHTML = home
        return { hero, nav, clipped, maxBottom }
      }, lang)
      assert(!stats.clipped && stats.nav >= 0, JSON.stringify({ width, lang, stats }))
      if (width <= 740)
        assert(stats.hero <= height && stats.maxBottom <= height, JSON.stringify({ width, lang, stats }))
    }
  }
  await page.close()
  console.log('8 viewports x 5 locales x 24 questions checked in Chromium')
}
async function storageDisabled(browser, url) {
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  await page.addInitScript(() => {
    for (const name of ['localStorage', 'sessionStorage'])
      Object.defineProperty(window, name, {
        get() {
          throw Error('Disabled')
        },
      })
  })
  await page.goto(url + '?q=en')
  await page.waitForSelector('.warning')
  await page.keyboard.press('b')
  await page.waitForFunction(() => document.querySelector('.quiz b')?.textContent === '02')
  await page.close()
  console.log('Memory-only fallback passed')
}

async function languageChecks(browser, url) {
  const context = await browser.newContext({ locale: 'zh-HK', reducedMotion: 'reduce' })
  const page = await context.newPage()
  await page.goto(url)
  const language = () => page.getAttribute('html', 'lang')
  const manual = () => page.evaluate(() => localStorage.getItem('bear-locale'))
  await page.waitForSelector('.hero')
  assert.equal(await language(), 'zh-Hant')
  assert.equal(await manual(), null)
  assert.deepEqual(await page.locator('select option').allTextContents(), [
    'English',
    '简体中文',
    '繁體中文',
    '日本語',
    '한국어',
  ])
  await page.selectOption('select', 'ko')
  assert.equal(await manual(), 'ko')
  await page.reload()
  assert.equal(await language(), 'ko')
  const next = await context.newPage()
  await next.goto(url)
  assert.equal(await next.getAttribute('html', 'lang'), 'ko')
  await next.goto(url + '?q=zh-TW')
  await next.waitForSelector('.quiz')
  assert.equal(await next.getAttribute('html', 'lang'), 'ko')
  await next.close()
  await page.evaluate(() => localStorage.removeItem('bear-locale'))
  for (const [query, expected] of [
    ['zh-CN', 'zh-Hans'],
    ['zh-TW', 'zh-Hant'],
    ['zh-MO', 'zh-Hant'],
    ['ko-KR', 'ko'],
    ['ja-JP', 'ja'],
  ]) {
    await page.goto(url + '?q=' + query)
    await page.waitForSelector('.quiz')
    assert.equal(await language(), expected)
    assert.equal(await manual(), null)
    await page.reload()
    assert.equal(await language(), expected)
  }
  await page.evaluate(() => localStorage.setItem('bear-locale', 'zh-CN'))
  await page.reload()
  assert.equal(await language(), 'zh-Hans')
  await context.close()
  for (const [locale, expected] of [
    ['de-DE', 'en'],
    ['zh-SG', 'zh-Hans'],
    ['zh-MO', 'zh-Hant'],
    ['ja-JP', 'ja'],
    ['ko-KR', 'ko'],
  ]) {
    const fresh = await browser.newPage({ locale })
    await fresh.goto(url)
    await fresh.waitForSelector('.hero')
    assert.equal(await fresh.getAttribute('html', 'lang'), expected, locale)
    assert.equal(await fresh.getAttribute('.logo img', 'src'), 'brand-' + expected + '.webp')
    await fresh.close()
  }
  console.log('Automatic locale, legacy links, manual preference and fallback passed')
}

async function main() {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  let browser
  try {
    const url = 'http://127.0.0.1:' + server.address().port + prefix
    browser = await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH || undefined,
      args: ['--disable-gpu'],
    })
    await languageChecks(browser, url)
    await measureScreens(browser, url)
    await storageDisabled(browser, url)
    await Promise.all(
      [
        ['zh-Hans', 390, 844],
        ['zh-Hant', 360, 640],
        ['ko', 360, 640],
        ['ja', 320, 568],
        ['en', 1440, 900],
      ].map((params) => run(browser, url, ...params)),
    )
  } finally {
    await browser?.close()
    server.close()
  }
}
main().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
