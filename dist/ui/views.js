import { shortNames, logoFile } from '../core/language.js'
import { groupOf, groups, people, traits, quote, dimensions, locales } from '../core/catalog.js'
import { button, icon } from './controls.js'
const face = (code) => {
  const { cell } = people[code]
  return `<span class="face" aria-hidden="true" style="background-image:url(${groupOf(code).file});background-position:${(cell % 2) * 100}% ${Math.floor(cell / 2) * 100}%"></span>`
}
const accent = (code) => `style="--accent:${groupOf(code).color};--tint:${groupOf(code).tint}"`
export function header(t, lang) {
  document.documentElement.lang = lang
  const name = ['BearLens', t.alias].filter(Boolean).join(' ')
  document.title = name + ' · ' + t.tagline
  document.querySelector('meta[name="description"]').content =
    t.tagline + (lang === 'en' || lang === 'ko' ? '. ' : '。') + t.time
  const logo = document.querySelector('.logo')
  logo.setAttribute('aria-label', name + ' · ' + t.home)
  logo.innerHTML = `<img class="full-logo" alt="" src="${logoFile(lang)}">`
  document.querySelector('.x').setAttribute('aria-label', t.close)
  const nav = (id, i) =>
    button(
      id,
      icon(i) + '<span class="navtext">' + t[id] + '</span>',
      'navitem',
      'aria-label="' + t[id] + '"',
    )
  document.querySelector('nav').innerHTML =
    nav('gallery', 'grid') +
    nav('about', 'help') +
    `<label class="locale">${icon('globe')}${shortNames[lang]}<select aria-label="${t.locale}">${Object.entries(
      locales,
    )
      .map(
        ([key, label]) =>
          `<option lang="${key}" value="${key}" ${lang === key ? 'selected' : ''}>${label}</option>`,
      )
      .join('')}</select></label>`
}
export function home(t, lang, primary) {
  const card = (code) => {
    const p = t.profiles[code]
    return button(
      'person-' + code,
      face(code) +
        '<strong>' +
        p.name +
        '</strong><small>' +
        code +
        '</small><span class="oneliner">' +
        quote(p.saying, lang) +
        '</span>',
      'person',
      accent(code),
    )
  }
  const cards = Object.entries(groups)
    .map(
      ([key, g]) =>
        `<section class="family" style="--accent:${g.color}"><h3>${t.groups[key]}</h3><div class="people">${Object.keys(
          people,
        )
          .filter((code) => people[code].group === key)
          .map(card)
          .join('')}</div></section>`,
    )
    .join('')
  const extra =
    primary === 'start'
      ? button('about', t.about, 'link')
      : button('start', primary === 'show' ? t.again : t.restart, 'link') +
        button('clear', t.clear, 'link')
  return `<div class="wrap"><section class="hero"><div class="copy"><h1>${t.headline}</h1><p class="intro">${t.intro}</p><div class="actions">${button(primary, icon('spark') + t[primary])}<span class="time">${icon('clock')}${t.time}</span></div></div>
 <div class="art"><img src="cast0.webp" alt="${t.hero}" fetchpriority="high" width="1254" height="1254"></div></section>
 <section class="gallery" id="gallery"><h2>${t.gallery}</h2>${cards}</section>
 <footer><span>BearLens · ${t.fun}</span><div class="end-actions">${extra}${button(primary, t[primary])}</div></footer></div>`
}
export function quiz(t, { deck, answers, pos }) {
  const { id, order } = deck[pos],
    q = t.questions[id]
  const progress = deck.map((_, i) => '<i class="' + (i <= pos ? 'on' : '') + '"></i>').join('')
  const opts = order
    .map((v, i) =>
      button(
        'answer-' + i,
        '<span>' + 'ABCD'[i] + '</span><span class="answer-text">' + q.options[v] + '</span>',
        'option' + (answers[pos] === v ? ' chosen' : ''),
        'aria-pressed="' + (answers[pos] === v) + '"',
      ),
    )
    .join('')
  return `<section class="quiz"><div class="row"><span>${t.title}</span><span class="code"><b>${String(pos + 1).padStart(2, '0')}</b> / ${deck.length}</span></div><div class="progress">${progress}</div><div class="fade"><h2>${q.prompt}</h2>${opts}</div><div class="row bottom">${button(pos ? 'back' : 'home', pos ? t.prev : t.home, 'link')}<small>${t.keys}</small></div></section>`
}
export function result(t, lang, { winner: code, others, points }) {
  const { name, saying, desc, tip } = t.profiles[code]
  const bars = Object.entries(points)
    .map(([d, [a, b]]) => {
      const { left, right } = dimensions[d]
      const percent = Math.round((100 * a) / (a + b)),
        l = t.axes[left] + ' ' + percent + '%',
        r = 100 - percent + '% ' + t.axes[right]
      return `<div class="row">${a > b ? '<b>' + l + '</b>' : '<span>' + l + '</span>'}${b > a ? '<b>' + r + '</b>' : '<span>' + r + '</span>'}</div><div class="bar"><i style="width:${percent}%"></i></div>`
    })
    .join('')
  return `<section class="result fade" ${accent(code)}>${face(code)}<div class="profile"><div class="eyebrow">${t.result} · ${t.groups[people[code].group]} · ${code}</div>
 <h2>${name}</h2><div class="quote">${quote(saying, lang)}</div>
 <div class="quick-share">${button('poster', t.save)}</div><p>${desc}</p>
 <section class="bars"><div class="row"><b>${t.bars}</b>${button('about', t.about, 'link')}</div>${bars}</section>
 <div class="note"><b>${t.other}</b>${others.map((x) => button('person-' + x, t.profiles[x].name, 'link')).join('')}</div>
 <p>${tip}</p><div class="actions">${button('poster', t.save)}${button('start', t.again, 'outline')}</div></div></section>`
}
export function person(t, lang, code, screen, primary) {
  const { name, saying, desc } = t.profiles[code]
  return `<div class="center" ${accent(code)}>${face(code)}<div class="code">${t.groups[people[code].group]} · ${code}</div><h2 id="modalTitle">${name}</h2>
 ${traits(code, t)
   .map((s) => '<span class="pill">' + s + '</span>')
   .join(
     '',
   )}<div class="quote">${quote(saying, lang)}</div></div><p>${desc}</p>${button(screen === 'home' ? primary : 'close', screen === 'result' ? t.return : t[primary])}`
}
