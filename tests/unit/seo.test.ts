import { describe, expect, it } from "vitest";
import {
  homePage,
  notFoundPage,
  publicPages,
  savedGames,
} from "../../src/config/routes";
import {
  pageMetadata,
  resolvePublication,
  robotsText,
  sitemapXml,
} from "../../src/config/seo";

const origin = "https://audit.example.org";
const authorized = {
  EISENA_DEPLOYMENT_ENV: "production",
  EISENA_INDEXING: "enabled",
  EISENA_PUBLIC_ORIGIN: origin,
};

describe("publicação e metadados", () => {
  it("mantém as páginas fora do índice e permite a leitura da diretiva por rastreadores", () => {
    const publication = resolvePublication({}, false);
    expect(pageMetadata(homePage, publication)).toMatchObject({
      robots: "noindex, nofollow",
      canonical: undefined,
      image: undefined,
    });
    expect(robotsText(publication)).toBe("User-agent: *\nDisallow:\n");
  });

  it("exige confirmação explícita mesmo em um build de produção", () => {
    for (const missing of Object.keys(authorized)) {
      const env = { ...authorized, [missing]: undefined };
      expect(resolvePublication(env, false).indexable, missing).toBe(false);
    }
    expect(
      resolvePublication({ ...authorized, EISENA_INDEXING: "true" }, false)
        .indexable,
    ).toBe(false);
  });

  it("ignora a autorização em desenvolvimento, preview e builds de Vercel sem confirmação", () => {
    expect(resolvePublication(authorized, true).indexable).toBe(false);
    const environments = [
      { EISENA_DEPLOYMENT_ENV: "preview" },
      { VERCEL: "1" },
      { VERCEL_URL: "ei-sena.vercel.app" },
      { VERCEL_ENV: "development" },
      { VERCEL_ENV: "preview" },
      { VERCEL_ENV: "production", VERCEL_TARGET_ENV: "preview" },
      { VERCEL_ENV: "production", VERCEL_TARGET_ENV: "staging" },
    ];
    for (const env of environments) {
      expect(
        resolvePublication({ ...authorized, ...env }, false).indexable,
        JSON.stringify(env),
      ).toBe(false);
    }
  });

  it("rejeita origens inválidas e aliases de preview", () => {
    const invalidOrigins = [
      "http://audit.example.org",
      "https://audit.example.org/a",
      "https://audit.example.org?editar=sintetico",
      "https://audit.example.org#quiz",
      "https://user@audit.example.org",
      "https://audit.example.org:443",
      "https://localhost",
      "https://127.0.0.1",
      "https://site.test",
      "https://ei-sena-git-revisao.vercel.app",
      "https://ei-sena.pages.dev",
      " https://audit.example.org",
    ];
    for (const value of invalidOrigins) {
      const publication = resolvePublication(
        { ...authorized, EISENA_PUBLIC_ORIGIN: value },
        false,
      );
      expect(publication.indexable, value).toBe(false);
    }
  });

  it("emite canonicals, imagem e sitemap com uma única origem e barra final", () => {
    const publication = resolvePublication(
      {
        ...authorized,
        EISENA_PUBLIC_ORIGIN: origin + "/",
        VERCEL_ENV: "production",
        VERCEL_TARGET_ENV: "production",
      },
      false,
    );
    expect(publication).toEqual({ indexable: true, origin });
    expect(pageMetadata(homePage, publication).canonical).toBe(origin + "/");
    expect(pageMetadata(savedGames, publication)).toMatchObject({
      robots: "index, follow",
      canonical: origin + "/meus-jogos/",
      image: origin + "/brand/eisena-social.png",
    });
    expect(pageMetadata(notFoundPage, publication)).toMatchObject({
      robots: "noindex, nofollow",
      canonical: undefined,
      image: undefined,
    });
    const urls = [...sitemapXml(origin).matchAll(/<loc>(.*?)<\/loc>/g)].map(
      ([, url]) => url,
    );
    expect(urls).toHaveLength(12);
    expect(new Set(urls)).toEqual(
      new Set(
        publicPages.map((page) => pageMetadata(page, publication).canonical),
      ),
    );
    expect(robotsText(publication)).toBe(
      "User-agent: *\nDisallow:\nSitemap: " + origin + "/sitemap.xml\n",
    );
  });
});
