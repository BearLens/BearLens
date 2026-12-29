# <img src="dist/bearlens.png" width="36" alt="" align="center"> BearLens

English | [简体中文](README.zh-Hans.md) | [繁體中文](README.zh-Hant.md) | [日本語](README.ja.md) | [한국어](README.ko.md)

BearLens is a three-minute personality quiz about how you use AI. Answer 20 everyday questions to find your match among 16 illustrated characters and discover your hidden side.

> With a little help from AI, you finish a report at 9 a.m. It’s due at 3 p.m. Do you teach the team your trick so everyone can leave early, or quietly schedule the email for 2:59?

**[Take the quiz →](https://bearlens.github.io/BearLens/?q=en)** · [Sample poster for The Factory Futurist](docs/BOSS-en.png)

Your answers stay in your browser. You can save your result as a PNG poster or share it with friends. No sign-up or API key required.

## Run locally

Run this command from the repository root, then open [127.0.0.1:8000](http://127.0.0.1:8000/) in your browser.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

---

[Developer guide (简体中文)](docs/DEVELOPMENT.md) · [Changelog (简体中文)](docs/CHANGELOG.md) · [Apache-2.0](LICENSE)
