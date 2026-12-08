import { log } from "node:console";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import process from "node:process";
import { quizCatalog } from "../src/content/quiz/catalog.ts";
import { validateQuizCatalog } from "../src/content/quiz/validate.ts";

const root = new URL("../", import.meta.url);
const markdownFile = new URL("docs/content/quiz-catalog.md", root);
const reviewFolder = new URL(".quiz-review/", root);
const { version, locale, categories, questions, customAnswer } = quizCatalog;
const errors = validateQuizCatalog(quizCatalog);
if (errors.length) throw new Error(errors.join("\n"));

const groups = categories.map((category) => ({
  ...category,
  questions: questions.filter((question) => question.category === category.id),
}));
const optionCount = questions.reduce(
  (total, question) => total + question.options.length,
  0,
);
const summary = `Versão ${version} · ${questions.length} perguntas · ${categories.length} categorias · ${optionCount} alternativas predefinidas`;
const escapeHtml = (text) =>
  text.replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ],
  );
const escapeMarkdown = (text) =>
  text.replace(/[&<>]/g, escapeHtml).replace(/[\\`*_~[\]]/g, "\\$&");

const markdown =
  [
    "<!-- Gerado por npm run quiz:review. Edite src/content/quiz/. -->",
    "# Catálogo do quiz EiSena",
    summary,
    "Conteúdo recreativo em revisão. As escolhas não alteram probabilidades de premiação.",
    `Cada pergunta aceita **${escapeMarkdown(customAnswer.label)}**. Até ${customAnswer.maxCodePoints} caracteres. ${escapeMarkdown(customAnswer.privacyHint)}`,
    ...groups.flatMap(({ label, questions }) => [
      `## ${escapeMarkdown(label)}`,
      ...questions.flatMap((question) => [
        `### ${question.id}`,
        `**${escapeMarkdown(question.prompt)}**`,
        `${question.options.length} alternativas predefinidas · Resposta personalizada: sim.`,
        question.options
          .map(
            (option) => `- \`${option.id}\` · ${escapeMarkdown(option.label)}`,
          )
          .join("\n"),
      ]),
    ]),
  ].join("\n\n") + "\n";

if (process.argv.includes("--check")) {
  if (
    !existsSync(markdownFile) ||
    readFileSync(markdownFile, "utf8").replace(/\r\n/g, "\n") !== markdown
  ) {
    throw new Error(
      "O catálogo Markdown está desatualizado. Rode npm run quiz:review.",
    );
  }
  log("Catálogo Markdown sincronizado com a fonte TypeScript.");
} else {
  mkdirSync(new URL(".", markdownFile), { recursive: true });
  writeFileSync(markdownFile, markdown);
  mkdirSync(reviewFolder, { recursive: true });
  const brand = readFileSync(new URL("public/brand/trevo.svg", root)).toString(
    "base64",
  );
  const font = readFileSync(
    new URL("public/fonts/dmsans.woff2", root),
  ).toString("base64");
  const styles = readFileSync(
    new URL("./quiz-review.css", import.meta.url),
    "utf8",
  );
  const answers = groups
    .map(
      (group) => `
    <section aria-labelledby="${group.id}">
      <h2 id="${group.id}">${escapeHtml(group.label)}</h2>
      <div class="questions">
        ${group.questions
          .map(
            (question) => `
          <article id="${question.id}">
            <p class="meta"><code>${question.id}</code> · ${question.options.length} alternativas</p>
            <h3>${escapeHtml(question.prompt)}</h3>
            <ul class="options">
              ${question.options.map(({ id, label }) => `<li><code>${id}</code><span>${escapeHtml(label)}</span></li>`).join("")}
            </ul>
            <p class="custom">${escapeHtml(customAnswer.label)} <span>Disponível</span></p>
          </article>`,
          )
          .join("")}
      </div>
      <p><a href="#categorias">Voltar às categorias</a></p>
    </section>`,
    )
    .join("");
  const html = `<!doctype html>
<html lang="${locale}">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Catálogo do quiz · EiSena</title>
<style>
@font-face { font-family: "DM Sans"; src: url(data:font/woff2;base64,${font}) format("woff2"); font-weight: 100 1000; font-display: swap; }
${styles}
</style>
<a class="skip" href="#conteudo">Ir para o conteúdo</a>
<header>
  <p class="brand"><img src="data:image/svg+xml;base64,${brand}" alt="" width="32" height="32">EiSena</p>
</header>
<main id="conteudo" tabindex="-1">
  <h1>Catálogo do quiz</h1>
  <p>${summary}</p>
  <p>Revisão interna. As escolhas são recreativas e não alteram probabilidades de premiação.</p>
  <p><strong>${escapeHtml(customAnswer.label)}</strong> está disponível em todas as perguntas. Até ${customAnswer.maxCodePoints} caracteres. ${escapeHtml(customAnswer.privacyHint)}</p>
  <nav aria-labelledby="categorias">
    <h2 id="categorias">Categorias</h2>
    <ul>${groups.map((group) => `<li><a href="#${group.id}">${escapeHtml(group.label)} <span>${group.questions.length}</span></a></li>`).join("")}</ul>
  </nav>
  ${answers}
</main>
</html>
`;
  writeFileSync(new URL("quiz-catalog.html", reviewFolder), html);
  log(summary);
  log("Markdown: docs/content/quiz-catalog.md");
  log("Galeria: .quiz-review/quiz-catalog.html");
}
