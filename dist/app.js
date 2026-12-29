import { initialLocale, supportedLocale } from './core/language.js'
import { makeSession, score, total } from './core/quiz.js'
import { readLocale, saveLocale, persist, restore } from './services/storage.js'
import { content } from './ui/localization.js'
import * as views from './ui/views.js'
import { button } from './ui/controls.js'

const app = document.querySelector('#app'),
  modal = document.querySelector('#modal'),
  inside = document.querySelector('#inside')
const url = new URL(location.href),
  entry = url.searchParams.get('q'),
  fresh = Boolean(supportedLocale(entry))
const saved = fresh ? null : restore(),
  preferred = readLocale()
let lang = initialLocale({
  manual: preferred,
  entry,
  resume: saved?.lang,
  browser: navigator.languages?.[0] || navigator.language,
})
let t = content[lang],
  session = fresh ? makeSession() : saved?.session
let screen = session && !saved?.home ? (session.pos === total ? 'result' : 'quiz') : 'home'
let locked = false
const primary = () => (!session ? 'start' : session.pos === total ? 'show' : 'resume')
function openModal(html) {
  inside.innerHTML = html
  if (!modal.open) modal.showModal()
  inside.scrollTop = 0
}
function render(keepScroll = false) {
  const y = keepScroll ? window.scrollY : 0
  const stored = persist(session, lang, screen === 'home')
  const html =
    screen === 'home'
      ? views.home(t, lang, primary())
      : screen === 'quiz'
        ? views.quiz(t, session)
        : views.result(t, lang, score(session))
  app.innerHTML =
    (!stored && session ? '<p class="warning" role="status">' + t.noStorage + '</p>' : '') + html
  window.scrollTo({ top: y, behavior: 'instant' })
  if (!keepScroll) app.focus({ preventScroll: true })
}
function choose(i) {
  if (locked || screen !== 'quiz' || modal.open) return
  locked = true
  const { deck, answers, pos } = session
  answers[pos] = deck[pos].order[i]
  session.pos++
  if (session.pos === total) screen = 'result'
  persist(session, lang, false)
  document.querySelectorAll('.option').forEach((o, j) => {
    o.classList.toggle('chosen', i === j)
    o.setAttribute('aria-pressed', i === j)
  })
  setTimeout(() => {
    locked = false
    render()
  }, 190)
}
document.querySelector('nav').addEventListener('change', (e) => {
  if (locked) {
    e.target.value = lang
    return
  }
  lang = e.target.value
  t = content[lang]
  saveLocale(lang)
  views.header(t, lang)
  render(true)
  document.querySelector('select').focus({ preventScroll: true })
})
document.addEventListener('click', async (e) => {
  if (locked) return
  const a = e.target.closest('[data-action]')?.dataset.action
  if (!a) return
  if (a.startsWith('answer-')) return choose(Number(a.slice(-1)))
  if (a.startsWith('person-')) return openModal(views.person(t, lang, a.slice(7), screen, primary()))
  if (a === 'about')
    return openModal(
      '<h2 id="modalTitle">' +
        t.about +
        '</h2>' +
        [t.info1, t.info2, t.info3, t.info4].map((p) => '<p>' + p + '</p>').join('') +
        button('close', t.ok),
    )
  if (a === 'clear')
    return openModal(
      '<h2 id="modalTitle">' +
        t.confirm +
        '</h2>' +
        button('close', t.cancel, 'outline') +
        button('confirm', t.clear),
    )
  if (a === 'poster') {
    openModal('<h2 id="modalTitle">' + t.poster + '</h2><p role="status">' + t.loading + '</p>')
    const anchor = inside.firstChild
    try {
      const { poster } = await import('./services/poster.js')
      if (anchor.isConnected && modal.open)
        await poster({ code: score(session).winner, lang, t, openModal })
    } catch {
      if (anchor.isConnected && modal.open)
        openModal('<h2 id="modalTitle">' + t.failed + '</h2>' + button('poster', t.retry))
    }
    return
  }
  modal.close()
  switch (a) {
    case 'close':
      return
    case 'confirm':
      session = null
      screen = 'home'
      break
    case 'home':
      screen = 'home'
      break
    case 'show':
      screen = 'result'
      break
    case 'gallery':
      if (screen !== 'home') {
        screen = 'home'
        render()
      }
      document.querySelector('#gallery').scrollIntoView()
      return
    case 'start':
      session = makeSession()
      screen = 'quiz'
      break
    case 'resume':
      screen = 'quiz'
      break
    case 'back':
      if (session.pos) session.pos--
      break
    default:
      return
  }
  render()
})
modal.addEventListener('click', (e) => {
  if (e.target !== modal) return
  const r = modal.getBoundingClientRect()
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
    modal.close()
})
document.addEventListener('keydown', (e) => {
  if (
    !e.repeat &&
    !e.ctrlKey &&
    !e.metaKey &&
    !e.altKey &&
    e.target.tagName !== 'SELECT' &&
    /^[a-d]$/i.test(e.key)
  )
    choose('abcd'.indexOf(e.key.toLowerCase()))
})
// Consume a language entry once. Reloading the clean URL resumes the same draw.
if (fresh) {
  url.searchParams.delete('q')
  history.replaceState(null, '', url)
}
views.header(t, lang)
render()
