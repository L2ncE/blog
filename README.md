# LanLance's Blog

Zola 静态博客，部署于 Vercel（保留 Cloudflare Pages 备站）。

## Infra

```
blog/
├── zola.toml            # 站点配置
├── vercel.json          # Vercel 构建、路由、缓存与安全响应头配置
├── proxy.js             # Vercel Edge Proxy 入口（转发至 functions/_middleware.js）
├── functions/           # 边缘中间件（curl 终端名片、Accept: text/markdown、/random）
├── templates/           # 零依赖自定义模板与按页拆分的 CSS（templates/css/）
├── scripts/             # build.sh、optimize-images.mjs、generate-og.py
├── content/             # 文章内容
│   ├── posts/           # 技术文与杂谈
│   ├── books/           # 书评/读书笔记
│   ├── annual/          # 年终总结
│   ├── about/           # 关于页面
│   └── friends/         # 友链页面
└── static/              # 静态资源（图片、字体、llms.txt、_headers 备站规则）
```

## Usage

```bash
zola serve
```

## 模板与样式维护

已移除外部主题与 Sass 编译链，所有模板和样式均在 `templates/` 下维护：样式按页面类型拆分为 `templates/css/`（`core.html` / `home.html` / `page.html` / `static.html`），构建时自动内联进对应页面的 `<style>`，修改后直接 `zola build` 即可。

## License

No License