# Aurora / 极光 — 官网

`linux_ai` 项目（Aurora 极光 Linux 桌面发行版）的产品官网。

站点地址：https://whitecostume.github.io/Aurora_Linux_Web/
仓库：https://github.com/whitecostume/Aurora_Linux_Web

纯静态站点：无运行时依赖，九种语言预渲染为独立页面，直接托管在 GitHub Pages。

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

语言在构建期完成，不在浏览器里切换文案：每个语言都是带正确 `lang`、`title`、
`description`、`canonical` 与 `hreflang` 的静态页，无需 JS 即可阅读，也便于搜索引擎与社交抓取。

## 结构

```
src/template.html       页面模板，含 {{placeholder}}
src/i18n/*.json         九份语言包（meta + 125 个文案字符串）
scripts/build.mjs       构建：模板 × 语言包 -> 预渲染页面 + sitemap.xml
index.html              构建产物（默认语言，请勿手改）
{en,ja,ko,...}/index.html  构建产物（请勿手改）
sitemap.xml             构建产物，含 hreflang alternate
assets/css/style.css    样式系统（暗色极光主题、响应式、多语言排版）
assets/js/main.js       语言菜单、滚动动效、画廊切换、移动菜单
assets/fonts/           Inter 可变字体（自托管，OFL）
assets/img/             实机截图（WebP）与社交分享图
```

## 开发

```bash
node scripts/build.mjs          # 重新生成全部页面
python -m http.server 8817      # 预览 http://127.0.0.1:8817
```

编辑文案只需改 `src/i18n/<locale>.json` 后重新构建。
构建脚本会校验：所有语言 key 完全对齐、无空值、模板占位符全部有值。
`.github/workflows/build.yml` 会在 CI 中检查产物是否与源文件同步。

### 新增语言

1. 复制 `src/i18n/en.json` 为 `src/i18n/<locale>.json`，翻译 `strings` 与 `meta`。
2. 在 `scripts/build.mjs` 的 `ORDER` 数组里加入该 locale。
3. 若语言属 CJK 或长词语言，在 `assets/css/style.css` 的 `html:lang(...)` 规则里补字体栈与标题字号。
4. 运行构建并检查生成目录。

## 内容来源

截图取自 `linux_ai` 仓库的 `out/` 目录（QEMU / llvmpipe 实机渲染），
功能与里程碑描述依据 `README.md` 与 `docs/status.md`。

翻译由项目维护者借助 AI 生成。术语（Mica、Smithay、Flatpak、seccomp 等）保持不译，
风格在各语言间保持一致；正式对外发布前建议由母语者校对。

## 许可

站点代码：MIT。Inter 字体：SIL Open Font License 1.1。
Aurora 项目核心代码：MIT OR Apache-2.0。
