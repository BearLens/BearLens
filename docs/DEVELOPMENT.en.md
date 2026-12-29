# BearLens developer guide

[Home](../README.md) · [Changelog](CHANGELOG.en.md)

BearLens runs entirely in the browser. The [dist](../dist/) directory holds both the application source and the files served in production. Edit these files directly and keep them under version control.

## Preview and deploy

From the repository root, serve the site with Python 3. On Windows, you can replace `python3` with `py`.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Open the [local home page](http://127.0.0.1:8000/) or [start a quiz in Japanese](http://127.0.0.1:8000/?q=ja). Use HTTP or HTTPS because browsers can block ES modules loaded from the file system.

- **GitHub Pages** — Select **GitHub Actions** under **Settings → Pages → Build and deployment → Source**. Each push to `main` runs the [Pages workflow](../.github/workflows/pages.yml), checks the app and publishes only `dist/` to [the live site](https://bearlens.github.io/BearLens/). You can also run the workflow manually.
- **Other static hosts** — Copy the contents of `dist/` to the site root or a subdirectory. Preserve the directory structure and serve JavaScript files with a JavaScript MIME type. Deploy HTML, scripts and images together, then clear any stale caches.

## Where to make changes

| Task | Files in `dist/` |
| --- | --- |
| Change page structure, icons or responsive styles | `index.html`, `style.css` |
| Handle navigation, events or quiz state | `app.js` |
| Edit dimensions, question IDs, weights or character mappings | `core/catalog.js` |
| Change question selection, session validation or scoring | `core/quiz.js` |
| Edit questions, results or interface copy | `locales/` |
| Update shared controls, localization or rendering | `ui/` |
| Save, restore or clear progress | `services/storage.js` |
| Render, download or share posters | `services/poster.js` |
| Configure poster URLs and QR codes | `config.js`, `services/qr.js` |
| Inspect the bundled QR library and its license | `vendor/` |

### Questions and translations

Use the same keys across all five [locale files](../dist/locales/). For example, edit `questions.deadline.prompt` to change the deadline question or `profiles.ZZZZ.saying` to change the character’s quote. Keep all four option keys, `strongLeft`, `left`, `right` and `strongRight`. Their order can vary. Some titles and introductions accept HTML, so use trusted content.

To add a language, update the catalog, [language detection](../dist/core/language.js), UI localization, header labels, poster fonts and tests. Switching languages preserves question order, answer order and results.

| Language | Content ID | Example browser settings |
| --- | --- | --- |
| English | `en` | `en-US`, `en-GB` |
| Simplified Chinese | `zh-Hans` | `zh`, `zh-CN`, `zh-SG`, `zh-Hans-HK` |
| Traditional Chinese | `zh-Hant` | `zh-HK`, `zh-MO`, `zh-TW`, `yue-HK` |
| Japanese | `ja` | `ja-JP` |
| Korean | `ko` | `ko-KR` |

A manual language choice takes priority, followed by a supported `q` parameter, the restored session, the browser’s preferred language and finally English. For Chinese, an explicit script takes precedence over the region.

### Scoring

Each dimension has six questions. The quiz draws one unused question per dimension in each of five rounds. It shuffles the dimensions within each round and the options within each question.

An answer adds one or three points to one side. Five odd scores give each dimension an odd total, so the two sides cannot tie. Sum the values for the dimensions where the right side wins to look up the character.

| Dimension | Left | Right | Value if right wins |
| --- | --- | --- | ---: |
| Sharing | Share openly | Keep it private | 4 |
| Adoption | Try it early | Wait until needed | 8 |
| Process | Plan ahead | Improvise | 2 |
| Purpose | Solve problems | Have fun | 1 |

For example, `4 + 8 + 2 = 14` selects `ZZZZ`. To find a hidden personality, the quiz compares `abs(left - right) / (left + right)` across dimensions and flips the closest result. When several margins tie for the minimum, each flip produces a separate alternative. The bars show each side’s share of the points.

### Storage and privacy

The current tab stores questions, option order, answers, progress and language in `sessionStorage`. Reloading restores the session. Starting over replaces it. Users can clear the session on the home page. If you change question IDs or scoring rules, update the session key version in [storage.js](../dist/services/storage.js).

Only a manual language choice sets `bear-locale` in `localStorage`. With storage disabled, the quiz keeps progress in memory. The app uses local assets and generates QR codes in the browser. It does not upload answers or load tracking scripts. Users can share a poster through the device share sheet or save the PNG.

### Poster links

A supported query parameter such as [`?q=en`](https://bearlens.github.io/BearLens/?q=en) starts a new quiz. The app removes the parameter after reading it so reloading resumes the same quiz. Each QR code carries a language preference. It contains no answers or personal result.

Local previews use the production poster URL. If the deployment address changes, update `publicBase` in [config.js](../dist/config.js) and the expected URL in [checks.cjs](../scripts/checks.cjs). Run `npm run example` to refresh the five sample posters.

## Artwork

The [artwork directory](../artwork/) contains the original logos and character illustrations. After installing dependencies, run `npm run logo` to regenerate the five wordmarks and the 192 × 192 browser and Apple touch icon. The icon comes from `BearLens-14-BearEars.webp`. The Japanese wordmark uses a fixed crop in [artwork.cjs](../scripts/artwork.cjs). The other four use the transparent bounds of their source images.

Run `npm run artwork` to regenerate the logos and convert all five character images to WebP. The home page uses `cast0`. The catalog’s `cell` field selects a character from each of the four remaining images.

| Image | Top left | Top right | Bottom left | Bottom right |
| --- | --- | --- | --- | --- |
| `cast-twin` | BOSS | SOLO | GURU | TWIN |
| `cast2` | FOMO | GEEK | HUSH | VIBE |
| `cast3` | FACT | EDIT | HELP | MEME |
| `cast4` | COST | SAVE | ZZZZ | CHAT |

## Tests

Use Node.js 24 if available. The minimum is 22.13. Full tests require Chromium and fonts covering Latin, Chinese, Japanese and Korean. On Linux, use Liberation Sans and Noto Sans CJK.

```sh
npm ci
npx playwright install chromium
npm run test:all
```

Set `CHROMIUM_PATH` to use an existing browser installation or `SNAPSHOTS=1` to capture screenshots during browser tests.

| Command | Coverage |
| --- | --- |
| `npm test` | Translation keys, assets, session validation, 1,000 randomized quizzes and all 16 characters in five languages |
| `npm run test:layout` | Text and dialog sizing across six phone layouts |
| `npm run test:posters` | Generate and check 80 PNG files in `.qa/prints/` |
| `npm run test:qr` | Read QR codes from those PNGs and two smaller JPEG versions of each poster |
| `npm run test:browser` | Layout, quiz flow, reloads, language changes, clearing progress, downloads and QR links under the Pages path |
| `npm run example` | Regenerate the sample posters in `docs/` |

Before releasing, check native sharing, long-press saving, landscape orientation and safe areas on iOS and Android devices.
