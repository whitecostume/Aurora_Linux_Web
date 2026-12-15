# AGENT.md

给在本仓库工作的 AI 助手 / 开发者的说明。README 面向访客与使用者，本文件记录**改代码前必须知道的约束**。

## 项目

Aurora / 极光 Linux 桌面发行版的官网。纯静态站点，九种语言在构建期预渲染为独立页面，托管于 GitHub Pages。

- 站点：https://whitecostume.github.io/Aurora_Linux_Web/
- 部署分支：`main` 根目录（`.nojekyll` 已提交，禁用 Jekyll 处理）
- 产品仓库：https://github.com/whitecostume/aurora-linux
- 设计仓库（本地）：`../Aurora_Design/aurora-studio`

## 最重要规则

**`index.html`、`<locale>/index.html`、`sitemap.xml` 是构建产物，不要手改。**

它们由 `src/template.html` × `src/i18n/*.json` 生成。改了源文件必须重新构建并保留产物，否则 CI 会以“产物与源文件不同步”失败。

```
src/template.html         页面骨架，含 {{placeholder}}
src/i18n/*.json           九份语言包：meta + 162 个 strings
src/og.html               OG 社交分享图源文件（1200 × 630）
scripts/build.mjs         构建脚本（零依赖，Node 20+）
scripts/subset-cjk.py     重建中文 Noto Sans SC 子集（需 fontTools + brotli）
        ↓  node scripts/build.mjs
index.html                zh-CN 默认页
{en,ja,ko,de,fr,es,pt-BR,ru}/index.html
sitemap.xml               含 hreflang alternate
```

## 设计方向（不要退回旧风格）

当前是“墨与瓷白”的系统官网，不是产品概念页：

- **基底**：瓷白 `#f4f8f6` 为主，白色 `#ffffff` 用于体验段；权限与 AI 段、下载 CTA 使用墨色 `#04070a`。只有两条深色带，不要整页暗底。
- **强调色**：薄荷 `#3ddba0` 只做可操作项（按钮、CTA、关键标题第二行）与暗底信号；浅底文字用 `#087b55`（`--mint-ink`），保证对比度。不要引入紫蓝霓虹渐变、发光斑块、整屏玻璃卡片。
- **字体**：`Inter`（标题/UI） + `Aurora Sans SC`（zh-CN 页面用的 Noto Sans SC 子集） + `JetBrains Mono`（标签、数字、代码）。设计基线来自 Aurora Studio：Inter 4.001 / Noto Sans SC 2.004 / JetBrains Mono 2.305。
- **形态**：细描边、克制阴影、低对比玻璃、10px 左右圆角；标题用 320/630 字重对比，中文标题字距收窄但不做负到粘连。
- **层级**：首屏用 1440 × 900 桌面稿 + 深/浅切换；体验段用 5 个标签页展示界面；权限段用静态授权卡示意 AI 计划；架构段用分层表 + 更新流程；下载段给出镜像变体。不要堆叠同质卡片。
- **品牌图形**：header/footer 用 squircle 渐变星标（`assets/img/favicon.svg` 与 `src/og.html` 同源），不要改回旧的极光曲线。

## 常用命令

```bash
python scripts/subset-cjk.py              # 改了 zh-CN 文案/模板/OG 后重建中文字体子集
node scripts/build.mjs                    # 重新生成全部页面 + sitemap
python -m http.server 8817                # 本地预览 http://127.0.0.1:8817
node --check assets/js/main.js            # JS 语法检查
```

重建 OG 图（先启动本地服务器；Chrome 截图输出 PNG，再用 Pillow 转成 1200 × 630 JPEG）：

```bash
chrome --headless=new --disable-gpu --hide-scrollbars \
  --hide-scrollbars --force-device-scale-factor=1 --window-size=1200,630 \
  --virtual-time-budget=2500 --screenshot=.qa/og.png \
  "http://127.0.0.1:8817/src/og.html"
python -c "from PIL import Image; Image.open('.qa/og.png').convert('RGB').save('assets/img/og.jpg', quality=90)"
```

（用 Playwright 时可直接 `page.screenshot({ path: 'assets/img/og.jpg', type: 'jpeg', quality: 90 })`。保持 1200 × 630。）

## 文案与 i18n

- 九份语言包 key 必须**完全一致**、不允许空值；构建脚本会校验。
- `meta` 必填：`htmlLang`、`ogLocale`、`nativeName`、`short`、`title`、`description`。
- 文案里**不要写 HTML**。唯一例外：`arch.lead` 中的 `{code}` 占位符，构建时替换为 `<code>/usr</code>`。
- `installUrl` 由 `scripts/build.mjs` 按语言生成：zh-CN 指向 `docs/install.zh-CN.md`，其余指向 `docs/install.md`，模板里直接用 `{{installUrl}}`。
- **首次访问语言路由**：只有根页（zh-CN）包含由 `langRedirect()` 生成的 `{{LANG_REDIRECT}}` 内联脚本。优先读取 `localStorage['aurora.lang']`：有合法值就不自动跳转；没有时按 `navigator.languages` 顺序匹配并保存：`zh* → zh-CN`、`en* → en`、`ja* → ja`、`ko* → ko`、`de* → de`、`fr* → fr`、`es* → es`、`pt* → pt-BR`、`ru* → ru`，其余回退 zh-CN；仅当结果非 zh-CN 时 `location.replace(locale + "/" + search + hash)`。若新增语言，必须同步更新 `langRedirect()` 里的 `SUPPORTED` 与 `match()`。子目录页面永不自动跳转，避免循环。`file:` 协议下直接跳过自动检测，避免本地 `localStorage` 作用域不一致导致乱跳。
- **本地直接打开**：语言菜单链接由 `langOptions()` 显式生成 `index.html`（根页 `en/index.html`，子页 `../index.html` 等），所以双击 `index.html` 用 `file://` 打开时语言切换仍会落到真实页面而不是目录列表。不要改回 `en/`、`../` 这类目录链接；`hreflang` / canonical / sitemap 仍保持无 `index.html` 的干净 URL。
- 术语保持不译：Aurora、Rust、Smithay、Wayland、Fedora、bootc、Flatpak、bubblewrap、XDG portal、XWayland、seccomp、Ed25519、PAM、App Space、Live ISO、NVIDIA、R580、Turing、Pascal、fcitx5、Inter、Noto Sans SC、JetBrains Mono。
- 标题按语言控制字号变量：`--hero-h1` / `--hero-h1-mobile` / `--section-h2` / `--section-h2-mobile`。不要在 `.hero h1` 或 `.section-title` 上叠加新的 `font-size` 覆盖，否则会盖掉移动端媒体查询。
- 当前 9 语言：zh-CN、en、ja、ko、de、fr、es、pt-BR、ru。新增语言时：
  1. 复制 `src/i18n/en.json` 为 `<locale>.json` 并翻译全部 162 个 key。
  2. 在 `scripts/build.mjs` 的 `ORDER` 数组登记 locale。
  3. 在 `assets/css/style.css` 的 `html:lang(...)` 规则补字体栈与标题字号变量。
  4. 重新构建并检查 1440 / 1024 / 768 / 390 / 370 宽度无横向溢出。

## 必须注意的实现细节

- **资源路径**：模板里所有本地资源都带 `{{base}}` 前缀（根页为空，子目录页为 `../`）。新增 `<img>`、`<link>`、`<script>` 时必须用 `{{base}}`。
- **免转义块**：只有 `{{HREFLANG}}`、`{{LANG_OPTIONS}}` 和 `{{LANG_REDIRECT}}` 走原文插入；其余占位符一律 HTML 转义。不要扩大 `RAW` 白名单。
- **站点绝对 URL**：`scripts/build.mjs` 的 `SITE` 生成 canonical / hreflang / sitemap；`src/template.html` 里的 `og:image` 与 `twitter:image` 是硬编码的。换域名时两处都要改。
- **JS 只做交互，不含任何文案**：语言切换是普通链接跳转。语言菜单链接带 `data-locale`，`main.js` 在 `pointerdown` / `click` 时把选择写入 `localStorage['aurora.lang']`（保证手动切换后根页不再被系统语言覆盖，修饰键新标签打开也生效）；移动菜单的开合标签通过 `data-open-label` / `data-close-label` 从语言包注入。改文案不需要动 JS。
- **中文 webfont 子集**：`assets/fonts/noto-sans-sc-site.woff2` 只覆盖 zh-CN 文案 + `template.html` + `og.html` 用到的字符。**改动 zh-CN 文案或模板后必须运行 `python scripts/subset-cjk.py`**，否则新字会回退到系统字体。该 font-face 只用于 `html:lang(zh-CN)`；ja/ko 仍走系统字体栈，正文行高由 CSS 提到 1.9。
- **图片规格**：桌面稿统一 1440 × 900，同时输出 `-1440.webp` 与 `-960.webp`，模板用 `srcset` + `sizes`。首屏深/浅两张可切换；体验段 5 张（launcher / smart-centre / overview / lock / settings-light）。
- **图片与内容来源**：截图来自 `../Aurora_Design/aurora-studio/screens/` 的设计稿（不是实机截图），页面标注为 “Aurora Studio 设计稿”，不要改写成实机渲染。功能与架构描述以产品仓库 `README.md`（`../linux_ai/aurora-linux`）为准：实验性预览、Fedora 44 bootc、Apache-2.0；不要把计划中的功能写成已完成，也不要恢复旧版硬编码的里程碑百分比。
- **首屏主题切换**：`#hero-shot` 通过 `data-dark-*` / `data-light-*` 属性切换图片与 alt；`aria-pressed` 同步。避免在 HTML 里复制两份 `<img>`。
- **体验画廊**：5 个 `role="tab"` 按钮共享 `role="tabpanel"`；`data-image` / `data-srcset` / `data-title` / `data-desc` / `data-alt` 由模板注入。支持左右方向键、Home/End、焦点跟随与预加载；改动后测试键盘操作。
- **滚动显现**：`.reveal` 依赖 IntersectionObserver，并有 rAF 节流的滚动兜底扫描，锚点跳转不能停在 `opacity: 0`。没有 JS 时内容必须可见（`.js` 类才启用隐藏）。
- **动效**：所有过渡需尊重 `prefers-reduced-motion`；减少动效时主题切换直接换图、reveal 全部可见、不保留 transform 过渡。
- **静态授权卡**：`#trust` 里的 Aurora AI 卡片是 `role="img"` 示意图（内部 `aria-hidden`），不是可操作控件。不要把它改成真按钮或可提交表单。

## 改动后的自检清单

1. 改了 zh-CN 文案、`src/template.html` 或 `src/og.html` → 先跑 `python scripts/subset-cjk.py`。
2. `node scripts/build.mjs` 无报错、无“未被模板引用”的警告。
3. `grep -l '{{' index.html */index.html` 无输出。
4. `node --check assets/js/main.js` 通过。
5. 浏览器无 console / 网络错误；检查 1440 / 1024 / 768 / 390 / 370 宽度下 de / ru 无横向滚动。
6. 交互回归：首屏深/浅切换、画廊点击与方向键、语言菜单 Esc 与焦点、移动菜单开合、锚点跳转 reveal、减少动效、禁用 JS。
7. 语言路由回归：无 `aurora.lang` 时 en/de/ja 等系统语言首次打开根页跳到对应语言并写入偏好；已保存偏好时不自动跳转；手动切换（鼠标与键盘）写入新偏好；不支持的 `it-IT` 回退 zh-CN；子页 `/en/` 永不跳转；`?query#hash` 保留；禁用 JS 时仍显示中文根页；`file://` 打开根页不自动跳转、点击语言菜单可到达 `en/index.html` / `index.html` 等真实文件。
8. OG 图保持 1200 × 630 且与首页视觉一致；如改文案，重新截图。
9. `git status` 中只有预期文件，不提交 `.qa/`、临时截图或 node_modules。

## 提交与发布

```bash
git add -A
git commit -m "feat: ..."
git push origin main
```

- 推送后 GitHub Pages 自动重建；CI（`.github/workflows/build.yml`）会重新构建并检查产物是否同步。
- 翻译由 AI 生成，正式对外发布前建议日 / 韩 / 俄由母语者校对。
