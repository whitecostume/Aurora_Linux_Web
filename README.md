# Aurora / 极光 — 官网

`linux_ai` 项目（Aurora 极光 Linux 桌面发行版）的产品官网。

- 站点：https://whitecostume.github.io/Aurora_Linux_Web/
- 产品仓库：https://github.com/whitecostume/aurora-linux
- 网站仓库：https://github.com/whitecostume/Aurora_Linux_Web

纯静态站点：无运行时依赖，九种语言预渲染为独立页面，直接托管在 GitHub Pages。

## 设计

官网与 Aurora Studio 的 **方案 C · 创界** 设计语言保持一致：

- 瓷白底 `#f4f8f6` + 墨色深色段 `#04070a`，薄荷 `#3ddba0` 作为克制的信号色
- Inter（Latin/UI）、Noto Sans SC（zh-CN 子集）、JetBrains Mono（标签/代码），全部自托管（OFL 1.1）
- 细描边、低对比玻璃、10px 级圆角、320/630 字重对比；不使用整页霓虹渐变和卡片堆叠
- 首屏桌面稿支持深色 / 浅色切换；体验段用 5 个标签页展示启动器、智能中心、窗口概览、锁屏与设置
- 权限与 AI 段用“先计划、再确认、后留痕”的静态授权卡说明产品边界
- 架构段展示 Fedora 44 bootc 分层、Rust + Smithay 合成器与原子更新 / 回滚流程

## 语言

| 语言 | 路径 |
|---|---|
| 简体中文 `zh-CN`（默认） | `/` |
| English `en` | `/en/` |
| 日本語 `ja` | `/ja/` |
| 한국어 `ko` | `/ko/` |
| Deutsch `de` | `/de/` |
| Français `fr` | `/fr/` |
| Español `es` | `/es/` |
| Português (Brasil) `pt-BR` | `/pt-BR/` |
| Русский `ru` | `/ru/` |

语言在构建期完成，不在浏览器里切换文案：每个语言都是带正确 `lang`、`title`、`description`、`canonical` 与 `hreflang` 的静态页，无需 JS 即可阅读，也便于搜索引擎与社交抓取。

首次访问根路径 `/` 时会按浏览器语言自动跳转：`navigator.languages` 按顺序匹配到 `zh-CN`、`en`、`ja`、`ko`、`de`、`fr`、`es`、`pt-BR`、`ru` 中第一个受支持的语言，非中文会 `replace` 到对应语言页并保留查询参数与锚点；不支持的浏览器语言回退到中文。结果写入 `localStorage['aurora.lang']`，之后在语言菜单手动切换会更新这个偏好；只要偏好存在，根页就不再自动跳转。只有根页参与检测，`/en/`、`/ja/` 等子页不会跳转；禁用 JavaScript 时根页保持中文可读。

语言菜单链接显式指向各语言的 `index.html`，因此本地直接双击打开 `index.html`（`file://`）时也能通过菜单切换语言；本地打开时不会执行自动语言跳转。注意浏览器会对 `file://` 字体施加 CORS 限制，想看到完整字体效果仍建议用 `python -m http.server 8817` 预览。

## 结构

```
src/template.html        页面模板，含 {{placeholder}}
src/i18n/*.json          九份语言包（meta + 162 个文案字符串）
src/og.html              OG 分享图源文件（1200 × 630）
scripts/build.mjs        构建：模板 × 语言包 -> 预渲染页面 + sitemap.xml
scripts/subset-cjk.py    从设计基线生成 zh-CN 的 Noto Sans SC 子集
index.html               构建产物（默认语言，请勿手改）
{en,ja,ko,...}/index.html  构建产物（请勿手改）
sitemap.xml              构建产物，含 hreflang alternate
assets/css/style.css     样式系统（墨与瓷白、响应式、多语言排版）
assets/js/main.js        语言菜单、移动菜单、主题预览、画廊、滚动显现
assets/fonts/            自托管字体、中文字体子集与 OFL 许可文本
assets/img/              1440/960 WebP 界面稿、OG 图、favicon、壁纸矢量
```

## 开发

```bash
node scripts/build.mjs          # 重新生成全部页面
python -m http.server 8817      # 预览 http://127.0.0.1:8817
```

只改文案时，编辑 `src/i18n/<locale>.json` 后运行构建即可。
构建脚本会校验：所有语言 key 完全对齐、无空值、模板占位符全部有值。
`.github/workflows/build.yml` 会在 CI 中检查产物是否与源文件同步。

### 中文字体子集

`assets/fonts/noto-sans-sc-site.woff2` 是从设计仓库的 Noto Sans SC 2.004 抽取的子集，只包含 zh-CN 文案、模板与 OG 卡用到的字符。修改中文文案、模板或 OG 卡后运行：

```bash
python scripts/subset-cjk.py
```

脚本依赖 `fonttools` 与 `brotli`，默认从同级 `../Aurora_Design/aurora-studio/fonts/NotoSansSC-VF.ttf` 读取源字体；也可用环境变量 `NOTO_SANS_SC_SOURCE` 指定路径。

### 重建 OG 图

先启动本地服务器，再用 1200 × 630 的窗口对 `src/og.html` 截图，输出为 `assets/img/og.jpg`（JPEG）。

### 新增语言

1. 复制 `src/i18n/en.json` 为 `src/i18n/<locale>.json`，翻译 `meta` 与全部 `strings`。
2. 在 `scripts/build.mjs` 的 `ORDER` 数组里登记该 locale，并在 `langRedirect()` 的 `SUPPORTED` 与 `match()` 中补上语言标签映射（否则首次访问不会自动进入该语言）。
3. 在 `assets/css/style.css` 的 `html:lang(...)` 规则里补字体栈与标题字号变量。
4. 重新构建并检查 1440 / 1024 / 768 / 390 / 370 宽度。

## 素材与内容来源

- 界面稿取自 `Aurora_Design/aurora-studio/screens/`（深色 / 浅色桌面、启动器、智能中心、窗口概览、锁屏、设置），压缩为 1440 / 960 两档 WebP；页面标注为设计稿。
- 字体取自 `Aurora_Design/aurora-studio/fonts/`：Inter 4.001、Noto Sans SC 2.004（子集）、JetBrains Mono 2.305；许可文件在 `assets/fonts/`。
- 图标与壁纸来自 Aurora Studio 设计交付；favicon 与页头品牌标使用其 squircle 星标语言。
- 产品事实与链接依据 `linux_ai` 的 `README.md`：实验性预览、Fedora 44 bootc、Rust + Smithay、权限模型、AI 先确认后执行、原子更新与回滚。不要在官网抢先宣称未完成的功能。

翻译由项目维护者借助 AI 生成。术语（Aurora、Smithay、Flatpak、bootc、seccomp 等）保持不译；正式对外发布前建议由母语者校对。

## 许可

站点代码：MIT。Inter / Noto Sans SC / JetBrains Mono 字体：SIL Open Font License 1.1（见 `assets/fonts/OFL-*.txt`）。Aurora 核心代码：Apache-2.0。
