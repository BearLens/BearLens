// These are content identifiers. Older regional URLs and saved preferences are also accepted.
export function supportedLocale(input) {
  if (typeof input !== 'string' || !input.trim()) return null
  try {
    const tag = input
      .trim()
      .replaceAll('_', '-')
      .replace(/^zh-(chs|cht)$/i, (_, key) => (key.toLowerCase() === 'cht' ? 'zh-Hant' : 'zh-Hans'))
    const { language, script, region } = new Intl.Locale(tag)
    if (['en', 'ja', 'ko'].includes(language)) return language
    if (!['zh', 'yue', 'cmn'].includes(language)) return null
    if (script === 'Hans' || script === 'Hant') return 'zh-' + script
    if (language === 'yue' && region !== 'CN') return 'zh-Hant'
    return ['HK', 'TW', 'MO'].includes(region) ? 'zh-Hant' : 'zh-Hans'
  } catch {
    return null
  }
}
export function initialLocale({ manual, entry, resume, browser }) {
  return (
    supportedLocale(manual) ||
    supportedLocale(entry) ||
    supportedLocale(resume) ||
    supportedLocale(browser) ||
    'en'
  )
}
export const shortNames = { en: 'EN', 'zh-Hans': '简中', 'zh-Hant': '繁中', ja: '日本語', ko: '한국어' }
export const logoFile = (lang) => 'brand-' + lang + '.webp'
