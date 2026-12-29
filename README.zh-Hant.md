# <img src="dist/brand-zh-Hant.webp" alt="BearLens · 小熊透鏡" width="200">

[English](README.md) | [简体中文](README.zh-Hans.md) | 繁體中文 | [日本語](README.ja.md) | [한국어](README.ko.md)

小熊透鏡是一款關於 AI 使用習慣的趣味人格測驗。花約 3 分鐘回答 20 道日常情境題，看看 16 個插畫角色裡誰最像你，也認識自己的隱藏人格。

## 線上體驗

**[開始測驗 →](https://bearlens.github.io/BearLens/?q=zh-Hant)**

答案只會儲存在你的瀏覽器裡。無需註冊或輸入 API 金鑰。

## 本機部署

安裝 Git 和 Python 3 後，在終端機執行以下指令。

```sh
git clone https://github.com/BearLens/BearLens.git
cd BearLens
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

用瀏覽器開啟 [http://127.0.0.1:8000/](http://127.0.0.1:8000/) 即可，無需建置。

---

[Developer guide](docs/DEVELOPMENT.en.md) · [Changelog](docs/CHANGELOG.en.md) · [Apache-2.0 license](LICENSE)
