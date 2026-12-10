# AGENTS.md

`lanlance.cn` — Zola `0.22.1` zero-theme static blog (`templates/` + `templates/css/`), deployed on Vercel (CF Pages fallback via `static/_headers`).

## Content & Slug

- 分区：`content/books/`（书评笔记）、`content/annual/`（年终总结）、`content/posts/`（技术/随笔）。
- front-matter 必填短英文 kebab-case `slug`（2-4 词，如 `hertz-csrf`），禁省略（防生成超长拼音 URL）。

## Templates, CSS & Design

- 遵循 [`DESIGN.md`](./DESIGN.md)，样式改动需在真实浏览器视觉验收。项目覆写：学术衬线正文/标题（`Times New Roman` / `Songti SC`，不用 Geist）、首页自托管 `Pinyon Script` 斜花体、保留首页彩蛋。
- CSS 按页拆分在 `templates/css/`（`core` / `home` / `page` / `static`），构建时直接内联进 `<style>`，无外部 theme / Sass。
- 默认只修 bug，不做无授权结构重构。**防回退**：emoji 按 RI 对整体包 span（Safari 国旗）；nav 用 `&nbsp;` 分隔（`minify_html` 折叠空白）；feed 判断键用 `generate_feeds`（`generate_feed` 已废弃）。

## Images

- 禁外部图床热链，统一放 `static/images/posts/`，跑 `node scripts/optimize-images.mjs` 生成 1152px AVIF + WebP + 16px LQIP `<picture>`（含 `width`/`height`/`loading="lazy"`/`decoding="async"`）。
- 必填中文 `alt`；`<picture>` 及双列画廊 `<div class="img-gallery">...</div>` 后必须留空行。

## Verify & Ship

```sh
~/.local/bin/zola build              # 版本与 scripts/build.sh (ZOLA_VERSION=0.22.1) 同步
python3 scripts/generate-og.py       # 新文章生成 static/images/og/<slug>.png
```

- 判据：build 无报错且 `public/` 符合预期。
- push `main` → Vercel（`vercel.json` 执行 `sh scripts/build.sh`，`proxy.js` 复用 `functions/_middleware.js`）；缓存与安全头在 `vercel.json`，`static/_headers` 留作 CF Pages 备站。
