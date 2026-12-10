import type { APIRoute } from "astro";
import { resolvePublication, robotsText } from "../config/seo";

export const GET: APIRoute = () =>
  new Response(
    robotsText(resolvePublication(process.env, import.meta.env.DEV)),
    {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    },
  );
