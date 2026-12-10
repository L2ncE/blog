const ASSET_RE = /\.(png|jpe?g|webp|avif|gif|svg|ico|xml|xsl|txt|json|css|js|woff2?|map)$/i;
const CLI_UA_RE = /^(curl|wget|httpie|fetch|xh)\b/i;
const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', nbsp: " " };

const decode = (s) =>
  s.replace(/&(amp|lt|gt|quot|nbsp);|&#(?:x([0-9a-f]+)|(\d+));/gi, (_, n, h, d) =>
    n ? ENTITIES[n.toLowerCase()] : String.fromCharCode(h ? parseInt(h, 16) : Number(d))
  );
const strip = (s) => decode(s.replace(/<[^>]+>/g, ""));
const attr = (a, k) => (a.match(new RegExp(`\\b${k}=["']?([^"'\\s>]+)`, "i")) || [])[1] || "";

function parseAtomEntries(xml, limit = 8) {
  const entries = [];
  for (const [, b] of xml.matchAll(/<entry\b[^>]*>([\s\S]*?)<\/entry>/gi)) {
    if (entries.length >= limit) break;
    const t = b.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
    const l = b.match(/<link\b[^>]*href=["']([^"']+)["']/i);
    if (!t || !l) continue;
    const p = b.match(/<(?:published|updated)>([\s\S]*?)<\/(?:published|updated)>/i);
    entries.push({ title: strip(t[1]).trim(), date: p ? p[1].trim().slice(0, 10) : "", href: decode(l[1].trim()) });
  }
  return entries;
}

const C = { r: "\x1b[0m", b: "\x1b[1m", d: "\x1b[2m", c: "\x1b[36m", g: "\x1b[32m", y: "\x1b[33m", u: "\x1b[34m" };
const formatEntries = (entries) =>
  entries.flatMap((e) => [`  ${C.d}${e.date}${C.r}  ${C.b}${e.title}${C.r}`, `              ${C.u}${e.href}${C.r}`]);

function renderTerminalCard(entries) {
  const tip = entries[0]?.href || "https://lanlance.cn/posts/harness-llm-dynamic-game/";
  const banner = [
    " _                 _                              ",
    "| |    __ _ _ __  | |    __ _ _ __   ___ ___      ",
    "| |   / _` | '_ \\ | |   / _` | '_ \\ / __/ _ \\     ",
    "| |__| (_| | | | || |__| (_| | | | | (_|  __/     ",
    "|_____\\__,_|_| |_||_____\\__,_|_| |_|\\___\\___|     ",
  ].map((l) => `${C.b}${C.c}${l}${C.r}`);
  return [
    ...banner, "",
    `${C.b}LanLance's Blog${C.r} ${C.d}// Code is Cheap${C.r}`, "",
    `${C.g}web${C.r}     https://lanlance.cn/        ${C.g}photo${C.r}  https://photo.lanlance.cn/`,
    `${C.g}gists${C.r}   https://gists.lanlance.cn/  ${C.g}rss${C.r}    https://lanlance.cn/atom.xml`,
    `${C.g}github${C.r}  https://github.com/L2ncE    ${C.g}x${C.r}      https://x.com/LanLance24`, "",
    `${C.b}${C.y}Latest Posts${C.r}`, `${C.d}${"-".repeat(64)}${C.r}`,
    ...formatEntries(entries), "",
    `${C.b}${C.y}Terminal Tips${C.r}`,
    `  ${C.d}$${C.r} curl ${tip}`,
    `  ${C.d}$${C.r} curl -L https://lanlance.cn/random`,
    `  ${C.d}$${C.r} curl https://lanlance.cn/posts/`,
    `  ${C.d}$${C.r} curl -H "Accept: text/markdown" ${tip}`, "",
  ].join("\n");
}

const renderTerminalArchive = (entries) => [
  `${C.b}${C.y}LanLance's Blog - Recent Posts (${entries.length})${C.r}`,
  `${C.d}${"-".repeat(64)}${C.r}`,
  ...formatEntries(entries), "",
].join("\n");

function inlineMd(html) {
  return decode(
    html
      .replace(/<a\b[^>]*class=["']?zola-anchor["']?[^>]*>[\s\S]*?<\/a>/gi, "")
      .replace(/<source\b[^>]*>|<\/?picture\b[^>]*>/gi, "")
      .replace(/<img\b([^>]*)>/gi, (_, a) => { const s = attr(a, "src"); return s ? `![${(a.match(/\balt=["']([^"']*)["']/i) || [])[1] || ""}](${s})` : ""; })
      .replace(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi, (_, a, t) => { const h = attr(a, "href"), inner = inlineMd(t).trim(); return h ? `[${inner}](${h})` : inner; })
      .replace(/<(strong|b)\b[^>]*>([\s\S]*?)<\/\1>/gi, (_, __, t) => `**${inlineMd(t).trim()}**`)
      .replace(/<(em|i)\b[^>]*>([\s\S]*?)<\/\1>/gi, (_, __, t) => `*${inlineMd(t).trim()}*`)
      .replace(/<code\b[^>]*>([\s\S]*?)<\/code>/gi, (_, t) => `\`${strip(t).trim()}\``)
      .replace(/<br\s*\/?>/gi, "  \n")
      .replace(/<[^>]+>/g, "")
  );
}

function htmlToMarkdown(html, pageUrl) {
  const title = strip((html.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || "").trim();
  const date = ((html.match(/<time\b[^>]*datetime=["']?([^"'\s>]+)/i) || [])[1] || "").trim();
  const main = (html.match(/<main\b[^>]*>([\s\S]*?)(?:<\/main>|<footer\b|$)/i) || [])[1] || html;
  const blocks = [];
  let body = main
    .replace(/<(head|script|style|header|footer|nav|dialog)\b[\s\S]*?<\/\1>/gi, "")
    .replace(/<pre\b[^>]*>\s*<code\b([^>]*)>([\s\S]*?)<\/code>\s*<\/pre>/gi, (_, a, inner) => {
      const i = blocks.push(`\`\`\`${attr(a, "data-lang")}\n${strip(inner).replace(/\n+$/, "")}\n\`\`\``) - 1;
      return `\n@@CB_${i}@@\n`;
    })
    .replace(/<math\b[^>]*>([\s\S]*?)<\/math>/gi, (_, i) => { const t = strip(i).replace(/\s+/g, " ").trim(); return t ? `\n\n$$ ${t} $$\n\n` : ""; })
    .replace(/<table\b[^>]*>([\s\S]*?)<\/table>/gi, (_, tbl) => {
      const rows = [...tbl.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)]
        .map(([, tr]) => [...tr.matchAll(/<(?:th|td)\b[^>]*>([\s\S]*?)<\/(?:th|td)>/gi)].map(([, c]) => inlineMd(c).replace(/\s+/g, " ").trim()))
        .filter((r) => r.length)
        .map((r) => `| ${r.join(" | ")} |`);
      if (rows.length > 1) rows.splice(1, 0, `| ${Array(Math.max(rows[0].split("|").length - 2, 1)).fill("---").join(" | ")} |`);
      return rows.length ? `\n\n${rows.join("\n")}\n\n` : "";
    })
    .replace(/<source\b[^>]*>|<\/?picture\b[^>]*>/gi, "")
    .replace(/<img\b([^>]*)>/gi, (_, a) => { const s = attr(a, "src"); return s ? `\n\n![${(a.match(/\balt=["']([^"']*)["']/i) || [])[1] || ""}](${s})\n\n` : ""; })
    .replace(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi, (_, l, i) => { const t = inlineMd(i).replace(/\s+/g, " ").trim(); return t ? `\n\n${"#".repeat(Number(l))} ${t}\n\n` : ""; })
    .replace(/<blockquote\b[^>]*>([\s\S]*?)<\/blockquote>/gi, (_, i) => `\n\n${inlineMd(i).trim().split(/\n+/).map((l) => `> ${l.trim()}`).join("\n")}\n\n`)
    .replace(/<hr\b[^>]*>/gi, "\n\n---\n\n")
    .replace(/<li\b[^>]*>([\s\S]*?)<\/li>/gi, (_, i) => `\n- ${inlineMd(i).replace(/\s+/g, " ").trim()}`)
    .replace(/<\/(ul|ol)>/gi, "\n\n")
    .replace(/<p\b[^>]*>([\s\S]*?)<\/p>/gi, (_, i) => `\n\n${inlineMd(i).trim()}\n\n`)
    .replace(/<[^>]+>/g, "");

  body = decode(body).replace(/@@CB_(\d+)@@/g, (_, i) => `\n\n${blocks[i]}\n\n`).replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  const meta = date ? `> Date: ${date} | Source: ${pageUrl}` : `> Source: ${pageUrl}`;
  return `${title ? `# ${title}\n\n` : ""}${meta}\n\n${body}\n`;
}

const textResp = (req, body, type, extra = {}) =>
  new Response(req.method === "HEAD" ? null : body, {
    status: 200,
    headers: { "Content-Type": `${type}; charset=utf-8`, Vary: "Accept, User-Agent", "Cache-Control": "public, max-age=300", ...extra },
  });

export async function handleBlogRequest(request, { fetchNext, fetchHtml, fetchAtom }) {
  if (request.method !== "GET" && request.method !== "HEAD") return fetchNext();
  const url = new URL(request.url);
  if (url.pathname.startsWith("/cdn-cgi/") || url.pathname.startsWith("/api/") || ASSET_RE.test(url.pathname)) return fetchNext();

  if (url.pathname === "/random" || url.pathname === "/random/") {
    try {
      const r = await fetchAtom(url);
      const entries = r.ok ? parseAtomEntries(await r.text(), 20) : [];
      const loc = entries.length ? entries[Math.floor(Math.random() * entries.length)].href : "https://lanlance.cn/posts/";
      return new Response(null, { status: 302, headers: { Location: loc, "Cache-Control": "private, no-store" } });
    } catch {
      return Response.redirect("https://lanlance.cn/posts/", 302);
    }
  }

  const isCli = CLI_UA_RE.test(request.headers.get("user-agent") || "");
  const wantsMd = /\btext\/markdown\b/i.test(request.headers.get("accept") || "");
  if (!isCli && !wantsMd) return fetchNext();

  try {
    if (isCli && !wantsMd && (url.pathname === "/" || url.pathname === "" || url.pathname === "/posts" || url.pathname === "/posts/")) {
      const isPosts = url.pathname.startsWith("/posts");
      const r = await fetchAtom(url);
      const entries = r.ok ? parseAtomEntries(await r.text(), isPosts ? 20 : 8) : [];
      return textResp(request, isPosts ? renderTerminalArchive(entries) : renderTerminalCard(entries), "text/plain");
    }
    const res = await (fetchHtml ? fetchHtml(url) : fetchNext());
    if (res.status !== 200 || !(res.headers.get("content-type") || "").includes("text/html")) return res;
    const md = htmlToMarkdown(await res.text(), url.toString());
    return textResp(request, md, "text/markdown", { "x-markdown-tokens": String(Math.ceil(md.length / 4)) });
  } catch {
    return fetchNext();
  }
}

export const onRequest = (ctx) => handleBlogRequest(ctx.request, { fetchNext: () => ctx.next(), fetchAtom: (u) => ctx.env.ASSETS.fetch(new URL("/atom.xml", u)) });
