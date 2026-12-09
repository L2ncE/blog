import { handleBlogRequest } from "../../functions/_middleware.js";

export default async (request, context) => {
  return handleBlogRequest(request, {
    fetchNext: () => context.next(),
    fetchHtml: () => context.next(),
    fetchAtom: (url) => fetch(new URL("/atom.xml", url)),
  });
};
