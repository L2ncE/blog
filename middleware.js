import { handleBlogRequest } from "./functions/_middleware.js";

const INTERNAL_BYPASS_HEADER = "x-blog-md-bypass";

// Only intercept HTML / terminal / random routes; let static assets bypass middleware entirely.
export const config = {
  matcher: [
    "/",
    "/random",
    "/random/",
    "/posts",
    "/posts/:path*",
    "/books",
    "/books/:path*",
    "/annual",
    "/annual/:path*",
    "/categories",
    "/categories/:path*",
    "/tags",
    "/tags/:path*",
    "/friends",
    "/friends/",
    "/about",
    "/about/",
  ],
};

// EdgeOne Pages Middleware adapter; shares core logic with Cloudflare Pages (functions/_middleware.js).
export async function middleware(context) {
  const { request, next } = context;

  // Prevent recursion when fetching origin HTML for Markdown conversion.
  if (request.headers.get(INTERNAL_BYPASS_HEADER) === "1") {
    return next();
  }

  return handleBlogRequest(request, {
    fetchNext: () => next(),
    fetchHtml: (url) =>
      fetch(url.toString(), {
        headers: {
          "Accept": "text/html",
          "User-Agent": "Mozilla/5.0",
          [INTERNAL_BYPASS_HEADER]: "1",
        },
      }),
    fetchAtom: (url) => fetch(new URL("/atom.xml", url).toString()),
  });
}
