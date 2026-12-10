import type { APIRoute, GetStaticPaths } from "astro";
import { resolvePublication, sitemapXml } from "../config/seo";

export const getStaticPaths = (() => {
  const publication = resolvePublication(process.env, import.meta.env.DEV);
  return publication.indexable ? [{ params: { sitemap: "sitemap" } }] : [];
}) satisfies GetStaticPaths;

export const GET: APIRoute = () => {
  const publication = resolvePublication(process.env, import.meta.env.DEV);
  if (!publication.indexable) return new Response(null, { status: 404 });
  return new Response(sitemapXml(publication.origin), {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
};
