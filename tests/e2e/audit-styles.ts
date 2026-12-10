import { randomUUID } from "node:crypto";
import type { Page } from "@playwright/test";

export async function addAuditStyles(page: Page, css: string) {
  const url = new URL(`/__eisena-audit.css?id=${randomUUID()}`, page.url())
    .href;
  await page.route(
    url,
    (route) =>
      route.fulfill({
        contentType: "text/css",
        headers: { "cache-control": "no-store" },
        body: css,
      }),
    { times: 1 },
  );
  await page.addStyleTag({ url });
}
