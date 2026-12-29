# <img src="dist/bearlens.png" width="36" alt="" align="center"> BearLens · こぐまレンズ

[English](README.md) | [简体中文](README.zh-Hans.md) | [繁體中文](README.zh-Hant.md) | 日本語 | [한국어](README.ko.md)

こぐまレンズは、普段の AI の使い方からあなたのタイプを見つける、約3分の性格診断です。日常の場面を描いた20問に答えると、16人のキャラクターのうち誰に一番似ているかがわかり、意外な一面も見えてきます。

> 午後が締め切りの資料が、AI のおかげで朝9時に完成。みんなで早く帰れるようにコツを披露する？ それとも、そっと見直して送信ボタンは定時まで待機？

**[診断を始める →](https://bearlens.github.io/BearLens/?q=ja)** · [「AI分身のマネージャー」のポスター見本](docs/TWIN-ja.png)

回答はお使いのブラウザーにのみ保存されます。結果は PNG 形式のポスターにして、保存したり友達にシェアしたりできます。登録や API キーは不要です。

## ローカルで試す

リポジトリのルートで次のコマンドを実行し、[127.0.0.1:8000](http://127.0.0.1:8000/) を開きます。

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

---

[開発ガイド（簡体字中国語）](docs/DEVELOPMENT.md) · [変更履歴（簡体字中国語）](docs/CHANGELOG.md) · [Apache-2.0](LICENSE)
