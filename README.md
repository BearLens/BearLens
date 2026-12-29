# BearLens 小熊透镜 · v1.0.0

<img src="dist/brand-zh-Hans.webp" alt="BearLens 小熊透镜" width="248">

20 道日常情境题，16 种趣味角色，支持 English、简体中文、繁體中文、日本語和 한국어。答题、计分、海报生成和下载全部由浏览器完成，无需账户、后端或模型密钥。

[英文海报](docs/BOSS-en.png) · [简中海报](docs/ZZZZ-zh-Hans.png) · [繁中海报](docs/HUSH-zh-Hant.png) · [日文海报](docs/TWIN-ja.png) · [韩文海报](docs/GEEK-ko.png) · [更新记录](docs/CHANGELOG.md)

## GitHub Pages

项目主页为 [bearlens.github.io/BearLens](https://bearlens.github.io/BearLens/)。仓库的 Settings → Pages → Build and deployment → Source 选择 GitHub Actions。推送到 `main` 会触发 `.github/workflows/pages.yml`，检查源码并仅发布 `dist/` 中的静态文件。也可以在 Actions 中手动运行该工作流。

## 本地预览和其他部署方式

源码包自带可发布的 dist。进入含本文件的目录后运行以下命令。

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

在浏览器打开 [首页](http://127.0.0.1:8000/) 或 [日语测试](http://127.0.0.1:8000/?q=ja)。Windows 可将 python3 换为 py。页面使用原生 ES 模块，需要 HTTP 或 HTTPS 服务，直接双击 HTML 可能被浏览器拦截。

发布时将 **dist 内的全部文件和子目录** 放入站点根目录或子目录，保留目录结构。服务器要以 JavaScript MIME 类型返回 .js 文件。更新时同步替换入口、模块和图片，并刷新旧版缓存。dist 同时也是源码目录，请纳入版本控制。

## 品牌标志和角色素材

- artwork 目录保留英文、简中、繁中、韩语四张透明 PNG 和日文 WebP 原图。页头和海报使用同一张本地化标志，英文只包含图标和 BearLens 字标。
- 浏览器与 Apple 图标使用独立 BearLens-14-BearEars.webp 导出的 192 × 192 PNG。
- 运行 `npm run logo` 重新生成五语标志和网站图标。更换日文原图时检查 scripts/artwork.cjs 中的裁切坐标，其他四张图按透明边缘自动裁切。
- 运行 `npm run artwork` 还会把 5 张角色 PNG 转为 WebP。cast0 是首页主图。另四张图各为 2 × 2，角色所在格子由 cell 定义，依次为左上、右上、左下、右下。

| 图集 | 左上 | 右上 | 左下 | 右下 |
|---|---|---|---|---|
| cast-twin | BOSS | SOLO | GURU | TWIN |
| cast2 | FOMO | GEEK | HUSH | VIBE |
| cast3 | FACT | EDIT | HELP | MEME |
| cast4 | COST | SAVE | ZZZZ | CHAT |

## 修改内容和功能

| 位置 | 负责内容 |
|---|---|
| dist/index.html、style.css | HTML 入口、图标、页面组件样式、窄屏与横屏布局 |
| dist/app.js | 页面切换、事件和本轮测试状态 |
| dist/core/catalog.js | 维度、题目 ID、选项权重、人格编码和图集 |
| dist/core/quiz.js | 抽题、会话校验、主结果与隐藏人格算法 |
| dist/locales/ | 五语内容，按语言独立维护 |
| dist/ui/ | 加载语言、公共控件和页面渲染 |
| dist/services/storage.js | 进度恢复、清除和浏览器存储降级 |
| dist/services/poster.js | Canvas 海报排版、PNG 下载和系统分享 |
| dist/services/qr.js、dist/config.js | 海报网址和多语言二维码 |
| dist/vendor/ | 本地二维码生成库及许可 |

例如修改大睡理论践行者的金句，编辑各语言 profiles.ZZZZ.saying。调整题目时用 questions.deadline.prompt 这样的固定键。每道题的 options 包含 strongLeft、left、right、strongRight。五语的键相同，排列顺序可不同。请只使用可信文案，因为标题、介绍等允许 HTML。添加语言时同步更新 core/catalog.js、core/language.js、ui/localization.js、页头简写、海报字体及测试。

### 计分规则

四组各 6 题，每轮每组抽 1 题，共 5 轮，题目不重复，选项打乱。强选项给对应一侧加 3 分，弱选项加 1 分。每组恰好 5 次奇数加分，左右不会平分。

| 维度 | 左侧 | 右侧 | 右侧胜出时的位值 |
|---|---|---|---|
| sharing | 公开分享 | 低调自用 | 4 |
| adoption | 抢先尝鲜 | 按需使用 | 8 |
| process | 提前规划 | 即兴发挥 | 2 |
| purpose | 解决问题 | 寻找乐趣 | 1 |

各位合并得到 mask，再查找人格代号。例子中 4 + 8 + 2 = 14 对应 ZZZZ。隐藏人格来自相对分差最小的维度，计算为两侧分差的绝对值除以两侧总分。并列时分别翻转各维度。条形图呈现本次得分占比，仅供娱乐。

### 语言顺序和识别

菜单依次显示 English、简体中文、繁體中文、日本語、한국어。语言切换只更新文字和标志，答题顺序、选项和结果保持不变。

1. 优先使用用户在当前站点手动选过的语言，支持语言和地区代码。
2. 没有手动偏好时，链接中的 q 参数可指定本轮语言。刷新页面时沿用本轮语言。
3. 普通首次访问取浏览器首选语言，不支持或无效时显示英语。自动选择和链接参数不会写入手动偏好。

| 内容标识 | 品牌名称 | 识别示例 |
|---|---|---|
| en | BearLens | en-US、en-GB、其他不支持的语言 |
| zh-Hans | 小熊透镜 | zh、zh-CN、zh-SG、zh-MY、zh-Hans-HK |
| zh-Hant | 小熊透鏡 | zh-HK、zh-MO、zh-TW、zh-Hant-US、yue-HK |
| ja | こぐまレンズ | ja、ja-JP |
| ko | 아기곰 렌즈 | ko、ko-KR |

中文先看明确的 Hans 或 Hant 书写体系，再看地区。香港、澳门、台湾共用繁体内容。没有地区或书写体系的 zh 默认简体。规则见 dist/core/language.js。

### 保存与隐私

- 当前标签页的 sessionStorage 保存题目 ID、顺序、答案键、进度和语言。刷新可继续作答或重新查看结果。回首页后可在页底选择清除记录，再确认删除。重新测试会覆盖本轮记录。
- 手动选择的语言通过 localStorage 的 bear-locale 保存。浏览器禁用存储时仍能完成测试，进度仅留在内存中。改变 ID 或评分规则后，请更新 storage.js 中的会话版本号。
- 网站代码不上传答案，不加载远端字体、跟踪器或二维码服务。只有点击系统分享并在设备上确认后才会分享文件。系统不支持文件分享时仍可下载或长按保存。

### 语言链接与海报

链接参数 `?q=en`、`?q=zh-Hans`、`?q=zh-Hant`、`?q=ja` 或 `?q=ko` 可以开启新一轮测试。页面读取参数后会移除它，刷新即可继续作答。

海报显示 `bearlens.github.io/BearLens`，二维码指向同一站点并携带语言参数，例如 `https://bearlens.github.io/BearLens/?q=zh-Hans`。扫码会直接开始测试，已手动选择的语言优先。海报不包含用户答案或人格结果链接。

海报地址由 `dist/config.js` 中的 `publicBase` 统一设置。本地预览也使用正式地址。更换地址时需同步更新 `scripts/checks.cjs` 中的预期值，运行 `npm run example` 更新五张示例。

## 开发和回归

建议 Node.js 24，至少 22.13。仅预览网站无需安装依赖。完整检查需要 Chromium，以及覆盖中文、日语、韩语和拉丁文字的字体。Linux 测试使用 Noto Sans CJK 和 Liberation Sans。

```sh
npm ci
npx playwright install chromium
npm run test:all
```

已有 Chromium 可通过 CHROMIUM_PATH 环境变量指定可执行文件。需要记录测试截图时设置 SNAPSHOTS=1。图像处理和二维码识别使用 @napi-rs/canvas 和 jsQR。

| 命令 | 检查范围 |
|---|---|
| npm test | 内容键、图集、会话校验、1000 次随机计分、五语 16 人格 |
| npm run test:layout | 6 档手机屏幕的文字和弹窗尺寸估算 |
| npm run test:posters | 输出 80 张 PNG 至 .qa/prints，检查文字宽度和图像内容 |
| npm run test:qr | 生成海报后，核对原图和两档 JPEG 的二维码地址及语言参数 |
| npm run test:browser | 在与 Pages 相同的子目录下验证布局、答题、刷新、语言、清除、下载及扫码地址 |
| npm run example | 重新渲染并更新 docs 下五张示例 |

发布前建议在真实 iOS 和 Android 设备上检查原生分享、长按保存、横屏和安全区。
