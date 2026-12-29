import { validSession } from '../core/quiz.js'
import { supportedLocale } from '../core/language.js'
const key = 'bear-quiz-v1:' + new URL('.', location.href).pathname
export function readLocale() {
  try {
    return localStorage.getItem('bear-locale')
  } catch {
    return null
  }
}
export function saveLocale(lang) {
  try {
    localStorage.setItem('bear-locale', lang)
  } catch {}
}
export function restore() {
  try {
    const data = JSON.parse(sessionStorage.getItem(key))
    if (validSession(data?.session) && typeof data.lang === 'string' && supportedLocale(data.lang))
      return data
    sessionStorage.removeItem(key)
  } catch {}
  return null
}
export function persist(session, lang, home) {
  try {
    if (session) sessionStorage.setItem(key, JSON.stringify({ session, lang, home }))
    else sessionStorage.removeItem(key)
    return true
  } catch {
    try {
      sessionStorage.removeItem(key)
    } catch {}
    return false
  }
}
