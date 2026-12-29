# <img src="dist/brand-ja.webp" alt="BearLens · こぐまレンズ" width="200">

[English](README.md) | [简体中文](README.zh-Hans.md) | [繁體中文](README.zh-Hant.md) | 日本語 | [한국어](README.ko.md)

こぐまレンズは、普段の AI の使い方からあなたのタイプを見つける、約3分の性格診断です。日常の場面を描いた20問に答えると、16人のキャラクターのうち誰に一番似ているかがわかり、意外な一面も見えてきます。

## オンラインで試す

**[診断を始める →](https://bearlens.github.io/BearLens/?q=ja)**

回答はお使いのブラウザーにのみ保存されます。登録や API キーは不要です。

## ローカルで実行する

Git と Python 3 をインストールし、ターミナルで次のコマンドを実行します。

```sh
git clone https://github.com/BearLens/BearLens.git
cd BearLens
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

ブラウザーで [http://127.0.0.1:8000/](http://127.0.0.1:8000/) を開きます。ビルドは不要です。

---

[Developer guide](docs/DEVELOPMENT.en.md) · [Changelog](docs/CHANGELOG.en.md) · [Apache-2.0 license](LICENSE)
