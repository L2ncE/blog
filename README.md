# lanlance.cn

Zero-theme Zola static blog on Vercel (Cloudflare Pages fallback).  
Page-scoped inline CSS · AVIF + LQIP image pipeline · Edge content negotiation.

```sh
curl lanlance.cn                                   # ANSI terminal card
curl -H "Accept: text/markdown" lanlance.cn/about/ # Markdown for agents
curl -I lanlance.cn/random                         # 302 random post
```

## Layout

```text
zola.toml      site config (Zola 0.22.1)
vercel.json    build, cache, CSP/HSTS headers, edge proxy
proxy.js       Vercel Edge Proxy -> functions/_middleware.js
functions/     terminal card, Accept: text/markdown, /random
templates/     zero-dep templates + page-scoped inline CSS (templates/css/)
scripts/       build.sh, optimize-images.mjs, generate-og.py
content/       posts/ books/ annual/ about/ friends/
static/        images, self-hosted fonts, llms.txt, _headers (CF fallback)
```

## Dev

```sh
zola serve                           # local preview
zola build                           # build -> public/
node scripts/optimize-images.mjs     # 1152px AVIF/WebP + 16px LQIP
python3 scripts/generate-og.py       # monochrome OG cards
```

No License
