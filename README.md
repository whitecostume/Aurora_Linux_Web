# Aurora / 极光 — 官网

`linux_ai` 项目（Aurora 极光 Linux 桌面发行版）的产品官网。

纯静态站点：无构建步骤、无运行时依赖，直接托管在 GitHub Pages。

## 结构

```
index.html              页面结构（中英双语由 data-i18n 驱动）
assets/css/style.css    样式系统（暗色极光主题、响应式）
assets/js/main.js       语言切换、滚动动效、画廊切换、移动菜单
assets/fonts/           Inter 可变字体（自托管，OFL）
assets/img/             实机截图（WebP）与社交分享图
```

## 本地预览

```bash
python -m http.server 8817
# 打开 http://127.0.0.1:8817
```

## 内容来源

截图取自 `linux_ai` 仓库的 `out/` 目录（QEMU / llvmpipe 实机渲染），
功能与里程碑描述依据 `README.md` 与 `docs/status.md`。

## 许可

站点代码：MIT。Inter 字体：SIL Open Font License 1.1。
Aurora 项目核心代码：MIT OR Apache-2.0。
