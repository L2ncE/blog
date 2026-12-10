import { handleBlogRequest } from "./functions/_middleware.js";

const PASSTHROUGH_HEADER = "x-vercel-blog-raw";

function passthrough() {
  return new Response(null, {
    headers: { "x-middleware-next": "1" },
  });
}

export default async function proxy(request) {
  if (request.headers.get(PASSTHROUGH_HEADER) === "1") {
    return passthrough();
  }

  return handleBlogRequest(request, {
    fetchNext: () => passthrough(),
    fetchHtml: (url) =>
      fetch(url.toString(), {
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; BlogMarkdownRenderer/1.0)",
          "Accept": "text/html",
          [PASSTHROUGH_HEADER]: "1",
        },
      }),
    fetchAtom: (url) => fetch(new URL("/atom.xml", url)),
  });
}
