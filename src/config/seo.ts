import { publicPages, type PageMetadata } from "./routes";

export const siteMetadata = {
  name: "EiSena",
  language: "pt-BR",
  locale: "pt_BR",
  image: {
    path: "/brand/eisena-social.png",
    alt: "EiSena. Combinações de dezenas para recreação e organização pessoal.",
    width: 1200,
    height: 630,
  },
} as const;

type Publication = { indexable: true; origin: string } | { indexable: false };

const publicHost =
  /^https:\/\/(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}\/?$/i;
const nonPublicSuffix =
  /\.(?:example|invalid|localhost|local|internal|test|onion|vercel\.app|netlify\.app|pages\.dev)$/i;

export function resolvePublication(
  env: Readonly<Record<string, string | undefined>>,
  development: boolean,
): Publication {
  const origin = env.EISENA_PUBLIC_ORIGIN;
  const onVercel =
    env.VERCEL !== undefined ||
    env.VERCEL_URL !== undefined ||
    env.VERCEL_GIT_COMMIT_REF !== undefined ||
    env.VERCEL_ENV !== undefined ||
    env.VERCEL_TARGET_ENV !== undefined;
  if (
    development ||
    env.EISENA_DEPLOYMENT_ENV !== "production" ||
    env.EISENA_INDEXING !== "enabled" ||
    (onVercel && env.VERCEL_ENV !== "production") ||
    (env.VERCEL_TARGET_ENV !== undefined &&
      env.VERCEL_TARGET_ENV !== "production") ||
    !origin ||
    origin !== origin.trim() ||
    !publicHost.test(origin)
  ) {
    return { indexable: false };
  }
  const url = URL.parse(origin);
  if (!url || url.hostname.length > 253 || nonPublicSuffix.test(url.hostname))
    return { indexable: false };
  return { indexable: true, origin: url.origin };
}

function publicUrl(origin: string, slug: string) {
  return slug ? `${origin}/${slug}/` : `${origin}/`;
}

export function pageMetadata(page: PageMetadata, publication: Publication) {
  const enabled =
    publication.indexable && publicPages.some(({ slug }) => slug === page.slug);
  return {
    title: `${page.title} · ${siteMetadata.name}`,
    description: page.description,
    robots: enabled ? "index, follow" : "noindex, nofollow",
    canonical: enabled ? publicUrl(publication.origin, page.slug) : undefined,
    image: enabled ? publication.origin + siteMetadata.image.path : undefined,
  };
}

export function robotsText(publication: Publication) {
  const base = "User-agent: *\nDisallow:\n";
  return publication.indexable
    ? `${base}Sitemap: ${publication.origin}/sitemap.xml\n`
    : base;
}

export function sitemapXml(origin: string) {
  const entries = publicPages.map(
    ({ slug }) => `  <url><loc>${publicUrl(origin, slug)}</loc></url>`,
  );
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    "</urlset>",
    "",
  ].join("\n");
}
