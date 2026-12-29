import { SITE_URL, LIVE_CALCULATORS, LIVE_ARTICLES, CATEGORIES } from "@/lib/site";
import { BLOG_POSTS } from "@/lib/blog";

export const dynamic = "force-static";

export function GET() {
  // Keep the old category feeds reachable, but make discovery independent
  // of a crawler fetching every child sitemap.
  const entries = new Map<string, string | undefined>();
  function add(path: string, modified?: string) {
    entries.set(new URL(path, SITE_URL).href, modified);
  }

  add("/");
  add("/about");
  add("/blog");
  for (const page of [...LIVE_CALCULATORS, ...LIVE_ARTICLES]) {
    if (CATEGORIES[page.category]) add("/" + page.category);
    add("/" + page.slug);
  }
  for (const calc of LIVE_CALCULATORS) {
    if (calc.programmatic?.type === "us-state") {
      for (const state of calc.programmatic.states) {
        add("/" + calc.slug + "/" + state);
      }
    }
  }
  // Only posts have a maintained modification date. A build is not an edit.
  for (const post of BLOG_POSTS) {
    add("/blog/" + post.slug, new Date(post.dateModified).toISOString());
  }

  const rows = Array.from(entries, ([url, modified]) => {
    const loc = url.replaceAll("&", "&amp;");
    const date = modified ? "<lastmod>" + modified + "</lastmod>" : "";
    return "  <url><loc>" + loc + "</loc>" + date + "</url>";
  });
  return new Response(
    [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...rows,
      "</urlset>",
      "",
    ].join("\n"),
    { headers: { "Content-Type": "application/xml; charset=utf-8" } },
  );
}
