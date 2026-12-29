const assert = require('node:assert/strict')
const { initialLocale, supportedLocale } = require('../dist/core/language.js')
const cases = {
  'zh-Hant': [
    'zh-HK',
    'zh-MO',
    'zh-TW',
    'zh-Hant',
    'zh-Hant-US',
    'zh-Hant-CN',
    'ZH_hk',
    'zh-Hant-SG',
    'zh-CHT',
    'yue-HK',
    'yue',
    'zh-Hant-HK-u-nu-hanidec',
  ],
  'zh-Hans': [
    'zh',
    'zh-SG',
    'zh-CN',
    'zh-MY',
    'zh-Hans',
    'zh-Hans-TW',
    'zh-Hans-HK',
    'zh-CHS',
    'zh_Hans_MO',
  ],
  en: ['en', 'en-AU', 'en-GB', 'en-US'],
  ko: ['ko', 'ko-KR', 'ko-KP'],
  ja: ['ja', 'ja-JP'],
}
for (const [expected, values] of Object.entries(cases))
  for (const value of values) assert.equal(supportedLocale(value), expected, value)
for (const value of ['de', 'fr-CA', 'invalid#', 'constructor', '', null, undefined]) {
  assert.equal(supportedLocale(value), null)
  assert.equal(initialLocale({ browser: value }), 'en')
}
assert.equal(initialLocale({ manual: 'ko', entry: 'zh-Hant', resume: 'ja', browser: 'en' }), 'ko')
assert.equal(initialLocale({ manual: 'xx', entry: 'zh-HK', resume: 'ko', browser: 'ja' }), 'zh-Hant')
assert.equal(initialLocale({ resume: 'zh-TW', browser: 'en' }), 'zh-Hant')
console.log('Language mapping passed')
