# <img src="dist/brand-zh-Hans.webp" alt="BearLens · 小熊透镜" width="200">

[English](README.md) | 简体中文 | [繁體中文](README.zh-Hant.md) | [日本語](README.ja.md) | [한국어](README.ko.md)

小熊透镜是一款关于 AI 使用习惯的趣味人格测试。用大约 3 分钟回答 20 道日常情境题，看看 16 个插画角色里谁最像你，再认识一下你的隐藏人格。

## 在线体验

**[开始测试 →](https://bearlens.github.io/BearLens/?q=zh-Hans)**

答案只保存在你的浏览器里。无需注册或填写 API 密钥。

## 本地部署

安装 Git 和 Python 3 后，在终端运行以下命令。

```sh
git clone https://github.com/BearLens/BearLens.git
cd BearLens
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

在浏览器中打开 [http://127.0.0.1:8000/](http://127.0.0.1:8000/) 即可，无需构建。

---

[Developer guide](docs/DEVELOPMENT.en.md) · [Changelog](docs/CHANGELOG.en.md) · [Apache-2.0 license](LICENSE)
