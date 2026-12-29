const fs = require('fs')
fs.mkdirSync('docs', { recursive: true })
for (const file of [
  'BOSS-en.png',
  'ZZZZ-zh-Hans.png',
  'HUSH-zh-Hant.png',
  'TWIN-ja.png',
  'GEEK-ko.png',
]) {
  fs.copyFileSync('.qa/prints/' + file, 'docs/' + file)
}
