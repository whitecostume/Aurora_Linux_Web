# AGENT.md

给在本仓库工作的 AI 助手 / 开发者的说明。与 `README.md` 的分工：README 面向访客与使用者，
本文件记录**改代码前必须知道的约束**。

## 项目

`linux_ai`（Aurora / 极光 Linux 桌面发行版）的产品官网。纯静态站点，
九种语言在构建期预渲染为独立页面，托管于 GitHub Pages。

- 站点：https://whitecostume.github.io/Aurora_Linux_Web/
- 部署分支：`main` 根目录（`.nojekyll` 已提交，禁用 Jekyll 处理）

## 最重要的规则

**`index.html`、`<locale>/index.html`、`sitemap.xml` 是构建产物，不要手改。**
它们由 `src/template.html` × `src/i18n/*.json` 生成。改了源文件必须重新构建并提交产物，
否则 CI（`.github/workflows/build.yml`）会以“产物与源文件不同步”失败。

```
src/template.html         页面骨架，含 {{placeholder}}
src/i18n/*.json           九份语言包：meta + 125 个 strings
scripts/build.mjs         构建脚本（零依赖，Node 20+）
        ↓  node scripts/build.mjs
index.html                zh-CN 默认页
{en,ja,ko,de,fr,es,pt-BR,ru}/index.html
sitemap.xml               含 hreflang alternate
```

## 常用命令

```bash
node scripts/build.mjs                    # 重新生成全部页面 + sitemap
python -m http.server 8817                # 本地预览 http://127.0.0.1:8817
node --check assets/js/main.js            # JS 语法检查
```

## 改文案

编辑 `src/i18n/<locale>.json` 的 `strings`，然后重新构建。

- 九份语言包的 key 必须**完全一致**，不允许空值；构建脚本会校验并在不一致时失败。
- `meta` 必须包含 `htmlLang`、`ogLocale`、`nativeName`、`short`、`title`、`description`。
- 文案里**不要写 HTML**。唯一例外：`architecture.lead` 中的 `{code}` 占位符，
  构建时替换为 `<code>/usr</code>`。
- 术语保持不译：Mica、Acrylic、Smithay、Flatpak、seccomp、polkit、XWayland、fcitx5 等。

## 新增语言

1. 复制 `src/i18n/en.json` 为 `src/i18n/<locale>.json`，翻译 `strings` 与 `meta`。
2. 在 `scripts/build.mjs` 的 `ORDER` 数组中登记该 locale（顺序即下拉菜单顺序）。
   未登记会直接构建失败，这是有意设计。
3. 在 `assets/css/style.css` 的 `html:lang(...)` 规则里补字体栈；
   若属 CJK 或长词语言，同时调整 `--hero-h1` / `--hero-h1-mobile`。
4. 重新构建，并在浏览器里检查该语言的 1440 / 370 两档宽度。

## 必须注意的实现细节

- **资源路径**：模板中所有本地资源都带 `{{base}}` 前缀（根页为空，子目录页为 `../`），
  否则 `<locale>/` 页面会 404。新增 `<img>`、`<link>`、`<script>` 时必须用 `{{base}}`。
- **站点绝对 URL**：`scripts/build.mjs` 的 `SITE` 常量生成 canonical / hreflang / sitemap；
  但 `src/template.html` 里的 `og:image` 与 `twitter:image` 是**单独硬编码**的。
  换域名或仓库名时两处都要改（可用 `grep -rn "<旧域名>"` 自查）。
- **免转义块**：`{{HREFLANG}}` 与 `{{LANG_OPTIONS}}` 由脚本生成标记片段，走原文插入通道；
  其余占位符一律经过 HTML 转义。不要为了插标记去扩大这个白名单。
- **`main.js` 只做交互**，不含任何文案：语言切换是普通链接跳转，不是运行时替换 DOM。
  改文案永远不需要动 JS。
- **字体**：拉丁文用自托管 Inter；CJK **刻意不引入 webfont**（单字重 2–8 MB）。
  日/韩走系统字体栈，正文行高提高到 1.85–1.9。
- **标题字号**：由 `--hero-h1` / `--hero-h1-mobile` 两个变量按语言分档。
  新增长词语言时改变量，不要在 `.hero h1` 上叠加新的 `font-size` 覆盖——
  那样会盖掉移动端媒体查询。
- **滚动显现**：`.reveal` 依赖 IntersectionObserver，同时有 rAF 节流的滚动兜底扫描，
  保证锚点跳转/瞬时滚动时内容不会停在 `opacity: 0`。改动该逻辑后必须测试锚点跳转。
- **动效**：所有动画需尊重 `prefers-reduced-motion`。

## 改动后的自检清单

1. `node scripts/build.mjs` 无报错、无“未被模板引用”的警告。
2. `git status` 中的产物变更**符合预期**（改了文案 → 对应语言页有 diff）。
3. 无残留占位符：`grep -l '{{' index.html */index.html` 应无输出。
4. 无横向溢出：在 1440 / 1024 / 768 / 390 宽度下检查德语与俄语页面。
5. 至少抽查 1 个根页 + 1 个子目录页，确认图片、字体、样式加载正常。

## 素材与内容来源

- 截图取自 `linux_ai` 仓库的 `out/`（QEMU / llvmpipe 实机渲染），压缩为 WebP。
- 功能与里程碑描述依据该仓库的 `README.md` 与 `docs/status.md`。
  新增内容前先确认仓库里确有对应实现，不要把计划中的功能写成已完成。

## 提交与发布

```bash
git add -A
git commit -m "feat: ..."
git push origin main
```

- 推送后 Pages 会自动重建（约 1 分钟），可用
  `gh api repos/whitecostume/Aurora_Linux_Web/pages --jq .status` 查询是否 `built`。
- 本机若直连 GitHub 失败，用代理：`git -c http.proxy=http://127.0.0.1:7993 -c https.proxy=http://127.0.0.1:7993 push origin main`
- 翻译由 AI 生成，正式对外发布前建议日 / 韩 / 俄由母语者校对。
