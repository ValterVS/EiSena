"use strict";

const shell = document.querySelector("#shell");
const directions = {
  editorial: { label: "Editorial", name: "Editorial contemporâneo", concept: "Horizonte", summary: "Tipografia editorial, verde profundo e uma paisagem geométrica inspirada no primeiro dia do ano." },
  utility: { label: "Utilitário", name: "Utilitário brasileiro", concept: "Mosaico", summary: "Uma mesa de trabalho clara, com navegação direta, módulos compactos e numerais fáceis de comparar." },
  celebration: { label: "Celebração", name: "Celebração contemporânea", concept: "Ritmo", summary: "Um traço contínuo e cores quentes sobre ameixa para dar protagonismo ao quiz e à partilha." },
};
const params = new URLSearchParams(location.search);
const requestedTheme = params.get("tema");
const isArchive = params.get("galeria") === "arquivo";
const isReview = params.get("galeria") === "revisao";
const theme = isArchive ? "editorial" : Object.hasOwn(directions, requestedTheme) ? requestedTheme : "functional";
const isFunctional = theme === "functional";
const isGallery = isArchive || isReview;
const sample = [4, 12, 21, 35, 46, 58];
const questions = [
  ["Que lugar combina com o seu momento?", "À beira do mar", "Em casa", "No meio da natureza", "Na cidade", "Na estrada"],
  ["O que você quer levar para o próximo ano?", "Calma", "Curiosidade", "Coragem", "Paciência", "Leveza"],
  ["Qual som você escolheria para uma manhã?", "Chuva", "Pássaros", "Rádio", "Mar", "Silêncio"],
  ["Que cor você colocaria na janela?", "Verde", "Azul", "Amarelo", "Rosa", "Branco"],
  ["Qual programa melhora o seu dia?", "Caminhar", "Cozinhar", "Ler", "Ouvir música", "Encontrar alguém"],
  ["Que palavra cabe no seu novo começo?", "Tempo", "Afeto", "Paz", "Movimento", "Presença"],
];
const tools = [
  ["Montar jogos", "Selecione dezenas e reúna suas combinações.", "montar"],
  ["Meus jogos", "Revise suas combinações e o total estimado.", "jogos"],
  ["Calculadora", "Simule despesas antes de decidir.", "calculadora"],
  ["Gerador aleatório", "Veja como aparece uma combinação avulsa.", "gerador"],
  ["Organizar bolão", "Explore a divisão estimada de despesas.", "bolao"],
  ["Conferir resultados", "Veja como a origem e a atualização serão exibidas.", "conferencia"],
];
const institution = {
  sobre: ["Sobre", "O EiSena é um projeto independente para organizar combinações e explorar experiências recreativas. Este estudo utiliza apenas exemplos."],
  privacidade: ["Privacidade", "Este protótipo usa a memória da página. Ao recarregar ou trocar de proposta, as respostas e os jogos da sessão são descartados. Só a preferência de tema é salva no navegador."],
  termos: ["Termos", "A experiência é recreativa e demonstrativa. Nenhum valor exibido é preço oficial e nenhum documento comprova aposta."],
  transparencia: ["Transparência e jogo responsável", "As combinações e mensagens do estudo são ilustrativas. O EiSena não recebe pagamentos, registra apostas ou estima ganhos."],
  contato: ["Contato", "Esta tela representa a futura página de contato. O canal público será definido antes da publicação."],
};
let page = "inicio";
let question = 0;
let answers = [];
let selection = new Set();
let games = [];
let editing = null;
let nextGameId = 1;
let pendingDelete = null;
let gamesMessage = "";
let quizCompleted = false;

const href = (view) => "#" + view;
const selectionLabel = () => selection.size + (isFunctional ? " de 6 selecionadas" : " de 6 dezenas selecionadas");
const number = (value) => String(value).padStart(2, "0");
const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const money = (value) => currency.format(value);
const escapeText = (value) => value.replace(/[&<>"']/g, (character) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[character]);

function numbers(values) {
  return '<div class="numbers" role="group" aria-label="Dezenas">' + values.map((value) =>
    '<span class="number">' + number(value) + '</span>').join("") + "</div>";
}

function brand(key = theme, link = href("inicio")) {
  return '<a class="brand" href="' + link + '"><img src="assets/' + key + '.svg" alt="" width="39" height="39">EiSena</a>';
}

function link(view, label, treatment = "") {
  return '<a class="button ' + treatment + '" href="' + href(view) + '">' + label + '</a>';
}

function designBar() {
  const directionLinks = Object.entries(directions).map(([key, direction]) =>
    '<a href="?tema=' + key + '#inicio"' + (!isGallery && theme === key ? ' aria-current="true"' : '') + '>' + direction.label + '</a>').join("");
  return '<div class="study"><div class="wrap"><a href="?galeria=arquivo">← Estudo de identidade</a>' +
    '<nav class="study-links" aria-label="Propostas visuais">' + directionLinks + '</nav></div></div>';
}

function appearanceControl() {
  return '<button type="button" class="appearance-toggle" data-action="appearance" aria-label="Tema verde" aria-pressed="' + appearance.isGreen() +
    '" title="Alternar tema claro ou verde"><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24">' +
    '<circle cx="12" cy="12" r="8" fill="#fff"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/>' +
    '<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></button>' +
    '<span id="appearance-status" class="appearance-status" role="status"></span>';
}

function header() {
  if (isFunctional) {
    const count = games.length;
    return '<header class="header"><div class="wrap">' + brand() + '<nav class="header-actions" aria-label="Ações do cabeçalho">' + appearanceControl() + '<a class="games-link" href="#jogos" aria-label="Meus jogos, ' + count + (count === 1 ? ' jogo' : ' jogos') + '"' +
      (page === "jogos" ? ' aria-current="page"' : '') + '>' + icon("list", 20) +
      'Meus jogos <span class="game-count" aria-hidden="true">' + count + '</span></a></nav></div></header>';
  }
  const links = [["inicio", "Início"], ["montar", "Montar jogos"], ["quiz", "Quiz"], ["jogos", "Meus jogos"]];
  return '<header class="header"><div class="wrap">' + brand() + '<nav class="nav" aria-label="Navegação principal">' +
    links.map(([view, label]) => '<a href="' + href(view) + '"' + (view === page ? ' aria-current="page"' : '') + '>' + label + '</a>').join("") +
    '</nav></div></header>';
}

function footer() {
  const links = [["sobre", "Sobre"], ["privacidade", "Privacidade"], ["termos", "Termos"], ["transparencia", "Transparência"], ["contato", "Contato"]];
  if (isFunctional) {
    return '<footer class="footer"><div class="wrap"><small>Independente da Caixa. Uso recreativo.</small><nav aria-label="Institucional">' +
      links.slice(0, 4).map(([view, label]) => '<a href="' + href(view) + '">' + label + '</a>').join("") + '</nav></div></footer>';
  }
  return '<footer class="footer"><div class="wrap"><div>' + brand() + '<small>Independente da Caixa. Uso recreativo.</small></div>' +
    '<nav aria-label="Institucional">' + links.map(([view, label]) => '<a href="' + href(view) + '">' + label + '</a>').join("") + '</nav></div></footer>';
}

function title(heading, intro = "", label = "") {
  return '<div class="page-title reading">' + (label ? '<p class="eyebrow">' + label + '</p>' : '') +
    '<h1 tabindex="-1">' + heading + '</h1>' + (intro ? '<p class="lede">' + intro + '</p>' : '') + '</div>';
}

function row([name, description, view]) {
  return '<a class="tool-row" href="' + href(view) + '"><strong>' + name + '</strong><span>' + description +
    '</span><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M4 12h16m-6-6 6 6-6 6" stroke="currentColor" stroke-width="1.75"/></svg></a>';
}

const iconPaths = {
  quiz: '<path d="M7 18l-3 3v-5a7 7 0 0 1-2-5c0-4 4-7 10-7s10 3 10 7-4 7-10 7H7Z"/><path d="M10 9a2 2 0 1 1 3 2c-.7.4-1 1-1 1.5M12 15h.01"/>',
  grid: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M9 3v18m6-18v18M3 9h18M3 15h18"/>',
  dice: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 8h.01M16 8h.01M12 12h.01M8 16h.01M16 16h.01" stroke-width="3"/>',
  calculator: '<rect x="5" y="2.5" width="14" height="19" rx="2.5"/><path d="M9 7h6M9 12h.01M15 12h.01M9 17h.01M15 17h.01"/>',
  group: '<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2m2-15a3 3 0 0 1 0 6m0 3a5 5 0 0 1 4 5v1"/>',
  check: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="m8 12 3 3 5-6"/>',
  list: '<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M9 8h6m-6 4h6m-6 4h4"/>',
  arrow: '<path d="M4 12h15m-6-5 5 5-5 5"/>',
};

function icon(name, size = 24) {
  return '<svg aria-hidden="true" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + iconPaths[name] + '</svg>';
}

function functionalHome() {
  const primary = [
    ["Meus números da sorte", "Responda ao quiz e receba uma combinação simbólica.", "pergunta", "quiz"],
    ["Escolher minhas dezenas", "Marque as dezenas e salve sua combinação.", "montar", "grid"],
    ["Combinação aleatória", "Veja como funciona o gerador de combinações.", "gerador", "dice"],
  ];
  const extra = [
    ["Calculadora de gastos", "Simule o custo dos seus jogos.", "calculadora", "calculator"],
    ["Organizador de bolão", "Veja como dividir o custo entre participantes.", "bolao", "group"],
    ["Conferência de resultados", "Resultados oficiais indisponíveis neste protótipo.", "conferencia", "check"],
  ];
  const tool = ([label, description, view, symbol]) =>
    '<a class="tool-link" href="' + href(view) + '"><span class="tool-icon">' + icon(symbol) + '</span><span class="tool-copy">' +
    '<strong>' + label + '</strong><span>' + description + '</span></span><span class="tool-arrow">' + icon("arrow", 21) + '</span></a>';
  return '<div class="home-intro"><h1 tabindex="-1">Ei, faça seu jogo!</h1><p class="lede">Escolha como montar suas combinações.</p></div>' +
    '<nav class="primary-tools" aria-label="Montar combinações">' + primary.map(tool).join("") + '</nav>' +
    '<section class="extra-tools"><h2>Mais ferramentas</h2><nav aria-label="Ferramentas complementares">' + extra.map(tool).join("") + '</nav></section>';
}

function home() {
  if (isFunctional) return functionalHome();
  if (theme === "utility") {
    return '<section class="utility-intro"><h1 tabindex="-1">Suas combinações, em ordem.</h1>' +
      '<p class="lede">Monte jogos, acompanhe o custo demonstrativo e encontre o quiz no mesmo lugar.</p></section>' +
      '<div class="utility-grid"><article class="utility-board"><h2>Montar jogos</h2><p>Escolha dezenas e revise a seleção.</p>' +
      numbers(sample) + '<p class="small">Exemplo de uma combinação</p><div>' + link("montar", "Começar a seleção →") + '</div></article>' +
      '<div class="utility-side"><article><h3>Meus jogos</h3><p class="small">Acesse sua lista e o total estimado.</p>' + link("jogos", "Abrir lista", "secondary") +
      '</article><article><h3>Quiz personalizado</h3><p class="small">Seis perguntas para uma combinação simbólica.</p>' + link("quiz", "Começar quiz", "secondary") +
      '</article></div></div><section class="section"><h2 class="section-title">Outras ferramentas</h2>' + tools.slice(2).map(row).join("") + '</section>';
  }
  if (theme === "celebration") {
    return '<section class="splash dark"><div class="hero"><div><h1 tabindex="-1">Todo começo tem um ritmo.</h1>' +
      '<p class="lede">Responda ao quiz e descubra uma combinação simbólica para o seu próximo capítulo.</p><div class="actions">' +
      link("quiz", "Começar quiz →") + link("resultado", "Ver um exemplo", "secondary") + '</div></div>' +
      '<figure class="hero-art"><img src="assets/ritmo.svg" alt="" width="500" height="430"></figure></div></section>' +
      '<section class="celebration-tools"><h2 class="section-title">Organize suas combinações</h2>' + tools.map(row).join("") + '</section>';
  }
  return '<section class="hero"><div><p class="eyebrow">Edição de Ano-Novo</p><h1 tabindex="-1">Um novo ano, novas combinações.</h1>' +
    '<p class="lede">Monte e organize seus jogos ou faça um quiz para encontrar a combinação simbólica do seu Ano-Novo.</p>' +
    '<div class="actions">' + link("montar", "Montar jogos →") + link("quiz", "Fazer o quiz", "secondary") + '</div></div>' +
    '<figure class="hero-art"><img src="assets/horizonte.svg" alt="" width="600" height="500"></figure></section>' +
    '<section class="section split"><div><h2>Ferramentas</h2><p class="lede">Do primeiro palpite à lista organizada.</p></div><div>' +
    tools.map(row).join("") + '</div></section>';
}

function gallery() {
  const cards = Object.entries(directions).map(([key, item]) => '<article class="panel" data-theme="' + key + '">' +
    brand(key, "?tema=" + key + "#inicio") + '<h2 style="font-size:2rem">' + item.name + '</h2>' +
    '<div class="swatches" aria-hidden="true"><i></i><i></i><i></i></div><p>' + item.summary + '</p>' +
    '<div class="actions"><a class="button" href="?tema=' + key + '#inicio">Abrir proposta</a><a class="button text" href="?tema=' + key +
    '#resultado">Ver resultado</a></div></article>').join("");
  return title("Três direções para o EiSena", "Compare a marca, a página inicial e o quiz. Todos os dados nesta demonstração são fictícios.") +
    '<div class="gallery">' + cards + '</div><section class="section actions">' +
    '<a class="button secondary" href="?tema=editorial#sistema">Design system</a><a class="button secondary" href="?tema=editorial#cartoes">Cartões</a>' +
    '<a class="button secondary" href="?tema=editorial#pdf">Conceito do PDF</a></section>';
}

function revisionGallery() {
  const screens = [
    ["inicio", "Página inicial"], ["montar", "Escolher dezenas"], ["jogos", "Meus jogos"],
    ["pergunta", "Quiz e resposta personalizada"], ["resultado", "Resultado do quiz"], ["calculadora", "Calculadora de gastos"],
    ["cartoes", "Cartões compartilháveis"], ["pdf", "Conceito de PDF"], ["sistema", "Componentes e estados"],
  ];
  return title("Minimalismo funcional contemporâneo", "Abra uma tela do protótipo revisado.") +
    '<nav class="review-links" aria-label="Telas da revisão">' + screens.map(([view, label]) =>
      '<a class="tool-row" href="index.html#' + view + '"><strong>' + label + '</strong>' + icon("arrow", 21) + '</a>').join("") +
    '</nav><p class="archive-link"><a href="?galeria=arquivo">Comparar com a Etapa 01</a></p>';
}

function quizWelcome() {
  if (isFunctional) return quizQuestion();
  return title("Uma combinação para o seu momento", "Seis perguntas rápidas e uma combinação simbólica. Você pode voltar e mudar suas respostas.", "Quiz personalizado") +
    '<div class="split"><section class="panel">' + '<button class="button" data-action="quiz-start">Começar quiz →</button>' + link("resultado", "Ver resultado ilustrativo", "text") +
    '<p class="small">Atividade recreativa. O resultado deste protótipo é fixo.</p></section>' +
    (theme === "utility" ? '' : '<figure class="hero-art"><img src="assets/' + (theme === "editorial" ? "horizonte" : "ritmo") + '.svg" alt=""></figure>') +
    '</div>';
}

function quizQuestion() {
  const [prompt, ...options] = questions[question];
  const saved = answers[question] ?? {};
  const choices = [...options, "Outra resposta"].map((option, index) =>
    '<div class="choice"><label><input type="radio" name="choice" value="' + index + '"' +
    (saved.choice === String(index) ? " checked" : "") + '><span>' + option + '</span></label></div>').join("");
  const progress = '<div class="progress"><span>' + (isFunctional ? "Pergunta " : "As suas escolhas · ") + (question + 1) +
    ' de 6</span><progress value="' + (question + 1) + '" max="6" aria-label="Progresso do quiz"></progress></div>';
  const heading = '<h1 class="quiz-title" tabindex="-1">' + prompt + '</h1>';
  return '<div class="page-title quiz-layout"><div class="quiz-intro">' + progress +
    (theme === "utility" ? heading : '') + '</div><section class="panel">' + (theme !== "utility" ? heading : '') +
    '<form class="quiz-form" id="quiz-form" novalidate><fieldset><legend>Escolha uma resposta</legend>' + choices +
    '<div class="form-row" id="custom-wrap"' + (saved.choice === "5" ? '' : ' hidden') + '><label for="custom">Sua resposta</label>' +
    '<input id="custom" name="custom" type="text" maxlength="80" aria-describedby="custom-help quiz-error" value="' +
    escapeText(saved.custom ?? "") + '"><small id="custom-help">Até 80 caracteres. Evite informações pessoais.</small></div></fieldset>' +
    '<p id="quiz-error" class="notice error" role="alert" hidden></p><div class="actions"><button type="button" class="button text" data-action="quiz-back">← Voltar</button>' +
    '<button class="button" type="submit">' + (question === 5 ? "Ver resultado" : "Continuar") + ' →</button></div></form></section></div>';
}

function result() {
  const caption = { functional: "Meus números da sorte", editorial: "Que haja espaço para recomeçar.", utility: "Escolhas leves para o próximo ano.", celebration: "Que o novo chegue no seu ritmo." }[theme];
  const summary = '<div class="result-hero stack"><p class="eyebrow">Combinação ilustrativa</p><h1 tabindex="-1">' + caption +
    '</h1>' + numbers(sample) + '<p class="measure">' + (isFunctional ? "Uma combinação simbólica para o seu momento. Exemplo fixo, sem valor de previsão." : "Uma lembrança simbólica do quiz. Este exemplo é fixo e não é uma previsão.") + '</p></div>';
  const actions = '<div class="actions"><button class="button" data-action="share">Compartilhar</button>' +
    '<a class="button secondary" href="assets/cartao-' + theme + '.svg" download="eisena-cartao.svg">Baixar cartão de exemplo</a>' +
    '<button class="button text" data-action="quiz-restart">Voltar ao início</button></div>';
  let layout = '<section class="panel result-utility reading stack">' + summary + actions + '</section>';
  if (theme === "editorial") {
    layout = '<section class="split result-editorial"><div class="stack">' + summary + actions +
      '</div><figure class="hero-art"><img src="assets/horizonte.svg" alt="" width="600" height="500"></figure></section>';
  }
  if (theme === "celebration") {
    layout = '<section class="card-showcase dark split"><div class="stack">' + summary + actions +
      '</div><figure class="hero-art"><img src="assets/ritmo.svg" alt="" width="500" height="430"></figure></section>';
  }
  return '<div class="page-title">' + layout + '</div><dialog id="share" class="panel" aria-labelledby="share-title"><h2 id="share-title">Compartilhar</h2>' +
    '<p>Prévia da combinação ilustrativa. Suas respostas não aparecem no cartão.</p>' + numbers(sample) +
    '<div class="actions">' + link("cartoes", "Ver formatos", "secondary") +
    '<form method="dialog"><button class="button">Fechar</button></form></div></dialog>';
}

function builder() {
  const buttons = Array.from({ length: 60 }, (_, index) => {
    const value = index + 1;
    return '<button type="button" data-number="' + value + '" aria-pressed="' + selection.has(value) + '" aria-label="Dezena ' +
      number(value) + '">' + number(value) + '<span aria-hidden="true">' + (selection.has(value) ? "✓" : "") + '</span></button>';
  }).join("");
  const count = '<p id="selection-count" role="status">' + selectionLabel() + '</p>';
  const clearButton = '<button class="button text" data-action="clear">Limpar seleção</button>';
  const gridHeader = isFunctional ? '<div class="selection-tools">' + count + clearButton + '</div>' : '<h2>Escolha as dezenas</h2>' + count;
  return title(editing === null ? (isFunctional ? "Escolher minhas dezenas" : "Monte seu jogo") : "Editar combinação",
    isFunctional ? "Escolha 6 dezenas. Valores apenas ilustrativos." : "Selecione seis dezenas para experimentar a montagem. As dezenas e os preços são demonstrativos.") +
    '<div class="split builder"><section class="panel">' + gridHeader +
    '<p class="notice error" role="alert" id="grid-error" hidden></p><div class="number-grid" role="group" aria-label="Grade de dezenas">' +
    buttons + '</div>' + (isFunctional ? "" : clearButton) + '</section>' +
    '<aside class="panel stack" aria-labelledby="builder-label"><h2 id="builder-label">Sua seleção</h2>' +
    '<div id="selected-numbers">' +
    numbers([...selection].sort((a, b) => a - b)) + '</div><div><h3>Valor demonstrativo</h3><span class="money">R$ 8,00</span></div>' +
    '<p class="notice error" role="alert" id="builder-error" hidden></p><div class="actions"><button class="button" data-action="save-game">' +
    (editing === null ? "Adicionar à lista" : "Salvar alterações") + '</button>' + link("jogos", "Meus jogos", "text") + '</div></aside></div>';
}

function savedGames() {
  const entries = games.map(({ id, values }) => '<article class="game"><h3>Jogo ' + number(id) + '</h3>' + numbers(values) +
    '<p class="small">R$ 8,00 · valor demonstrativo</p><div class="actions"><button class="button secondary" data-edit="' + id +
    '">Editar <span class="small">jogo ' + number(id) + '</span></button><button class="button text" data-delete="' + id +
    '">Excluir <span class="small">jogo ' + number(id) + '</span></button></div></article>').join("");
  const content = entries ? '<h2>' + (isFunctional ? games.length + (games.length === 1 ? " jogo" : " jogos") : "Combinações da sessão") + '</h2>' + entries : '<h2>Sua lista está vazia</h2><p>Adicione uma combinação para ver as dezenas e o total aqui.</p>' +
    link("montar", "Montar o primeiro jogo");
  return title("Meus jogos", isFunctional ? "" : "Confira ou ajuste suas combinações demonstrativas.") + '<div class="split">' +
    '<section class="panel">' + (gamesMessage ? '<p class="notice success" role="status">' + gamesMessage + '</p>' : '') + content + '</section><aside class="panel"><h2>Resumo</h2><p>Total demonstrativo</p><p class="money">' +
    money(games.length * 8) + '</p><div class="form-row"><label for="limit">Limite pessoal (opcional)</label><input id="limit" type="number" min="0" step=".01" inputmode="decimal" placeholder="R$ 0,00"></div>' +
    '<p id="limit-note" class="small" role="status">Use o limite apenas como referência pessoal.</p><div class="actions">' +
    link("pdf", isFunctional ? "Ver prévia do PDF" : "Prévia do PDF", "secondary") + '</div></aside></div><dialog id="remove-game" class="panel" aria-labelledby="delete-title"><h2 id="delete-title">Excluir jogo?</h2>' +
    '<p>Esta combinação será removida da lista demonstrativa.</p><div class="actions">' +
    '<button class="button" data-action="confirm-delete">Excluir jogo</button><form method="dialog"><button class="button secondary" autofocus>Cancelar</button></form></div></dialog>';
}

function calculator() {
  return title("Calculadora de gastos", isFunctional ? "Simule com valores ilustrativos." : "Compare valores fictícios para entender como o resumo será apresentado.") +
    '<div class="split"><form class="panel" id="calculator" novalidate><h2>Simular gasto</h2>' +
    '<div class="form-row"><label for="quantity">Quantidade de jogos</label><input id="quantity" type="number" min="1" max="20" step="1" value="2" aria-describedby="calc-error"></div>' +
    '<div class="form-row"><label for="calc-limit">Limite pessoal (opcional)</label><input id="calc-limit" type="number" min="0" step=".01" inputmode="decimal"></div>' +
    '<p class="notice error" id="calc-error" role="alert" hidden></p><button class="button" type="submit">Simular</button></form>' +
    '<aside class="panel"><h2>Total demonstrativo</h2><p id="calc-total" class="money" role="status">R$ 16,00</p><p>Exemplo: R$ 8,00 por jogo.</p>' +
    '<p class="small" id="calc-message">Os preços oficiais dependem de verificação junto à Caixa.</p></aside></div>';
}

function complementary(view) {
  if (view === "gerador") return title("Gerador aleatório", "Estudo de apresentação da ferramenta. A combinação abaixo é uma amostra fixa.") +
    '<section class="panel reading"><h2>Combinação de exemplo</h2>' + numbers(sample) + link("montar", "Montar jogos", "secondary") + '</section>';
  if (view === "bolao") return title("Organizar bolão", "Exemplo de divisão de despesas entre participantes adultos.") +
    '<section class="panel reading"><h2>Resumo ilustrativo</h2><p>4 participantes · total demonstrativo de R$ 32,00</p>' +
    '<p class="money">R$ 8,00 por pessoa</p><p class="small">Somente organização. O EiSena não recebe valores.</p></section>';
  return title("Conferir resultados", "A conferência depende de resultados oficiais verificáveis.") +
    '<section class="panel reading"><h2>Resultado indisponível</h2><p class="notice warning">Nenhum concurso foi consultado neste protótipo.</p>' +
    '<p>Fonte prevista: Loterias Caixa. Última atualização: indisponível.</p></section>';
}

function cards() {
  return title("Cartões compartilháveis", "Três formatos de exemplo com a mesma combinação simbólica e sem dados pessoais.") +
    '<div class="cards-area">' + [["square", "Quadrado · 1:1"], ["story", "Stories · 9:16"], ["landscape", "Link · 1,91:1"]].map(([ratio, label]) =>
      '<figure><div class="art-card ' + ratio + '">' + (isFunctional
        ? '<div class="art-brand"><img src="assets/functional.svg" alt="" width="28" height="28"><strong>EiSena</strong></div><h3>Que venham bons começos.</h3>'
        : '<strong>EiSena</strong><h3>Que haja espaço para recomeçar.</h3>') + numbers(sample) +
      '</div><figcaption>' + label + '</figcaption></figure>').join("") + '</div>';
}

function paper() {
  return title("Conceito do PDF", "Estudo de impressão A4 com estimativas fictícias.") +
    '<article class="paper"><header>' + brand(isFunctional ? "functional" : "editorial") + '<h2>Resumo de jogos</h2><p>Gerado em 08/12/2026 · dados demonstrativos</p></header>' +
    '<table><thead><tr><th scope="col">Jogo</th><th scope="col">Dezenas</th><th scope="col">Estimativa</th></tr></thead><tbody>' +
    '<tr><th scope="row">01</th><td>04 · 12 · 21 · 35 · 46 · 58</td><td>R$ 8,00</td></tr>' +
    '<tr><th scope="row">02</th><td>06 · 17 · 23 · 39 · 42 · 55</td><td>R$ 8,00</td></tr></tbody></table>' +
    '<p><strong>Total estimado: R$ 16,00</strong></p><footer><p>Este documento não constitui comprovante oficial de aposta.</p>' +
    '<p>Página 1 de 1</p></footer></article>';
}

function system() {
  return title("Design system", "Componentes e estados para avaliar a proposta recomendada.") +
    '<div class="split"><section class="panel"><h2>Marca e ação</h2><div>' + brand() + '</div><div class="brand-dark dark">' + brand() + '</div>' +
    '<div class="swatches" aria-hidden="true"><i></i><i></i><i></i></div><div class="actions">' +
    '<button class="button" data-action="demo-feedback">Primário</button><button class="button secondary" data-action="demo-feedback">Secundário</button>' +
    '<button class="button text" data-action="demo-feedback">Ação textual</button><button class="button" disabled>Desabilitado</button></div>' +
    '<div class="form-row"><label for="demo-field">Resposta personalizada</label><input id="demo-field" type="text" placeholder="Escreva sua resposta"></div>' +
    '<div class="form-row"><label for="demo-error">Exemplo de campo inválido</label><input id="demo-error" type="text" aria-invalid="true" aria-describedby="demo-error-message">' +
    '<small id="demo-error-message" class="error">Escreva uma resposta para continuar.</small></div><div class="choice"><label><input type="radio" name="demo" checked>Alternativa selecionada</label>' +
    '<label><input type="radio" name="demo">Outra alternativa</label></div><p role="status" id="demo-feedback" class="notice success">Sucesso: jogo adicionado.</p></section>' +
    '<section class="panel"><h2>Dados e feedback</h2><div class="progress"><span>2 de 6</span><progress max="6" value="2" aria-label="Progresso de exemplo"></progress></div>' +
    '<div class="number-grid"><button data-demo-number aria-pressed="false">04</button><button data-demo-number aria-pressed="true">12 ✓</button></div>' +
    '<h3>Valor demonstrativo</h3><p class="money">R$ 8,00</p><p class="notice">Estado informativo: valores apenas demonstrativos.</p>' +
    '<p class="notice warning">Atenção: o total passa do limite pessoal.</p><p class="notice">Lista vazia: adicione um jogo para começar.</p>' +
    '<button class="button" disabled aria-busy="true">Exportação em andamento · exemplo</button><div class="ad-concept">Espaço publicitário opcional · estudo sem anúncios</div>' +
    '<div class="actions">' + link("jogos", "Item de jogo e diálogo", "secondary") + link("resultado", "Área de compartilhamento", "secondary") + '</div></section></div>';
}

const views = {
  inicio: home, quiz: quizWelcome, pergunta: quizQuestion, resultado: result, montar: builder, jogos: savedGames,
  calculadora: calculator, gerador: () => complementary("gerador"), bolao: () => complementary("bolao"),
  conferencia: () => complementary("conferencia"), cartoes: cards, pdf: paper, sistema: system,
};

function render(focusHeading = false) {
  const requestedPage = location.hash.slice(1);
  page = Object.hasOwn(views, requestedPage) || Object.hasOwn(institution, requestedPage) ? requestedPage : "inicio";
  if (isFunctional && (page === "pergunta" || page === "quiz") && quizCompleted) {
    quizCompleted = false;
    question = 0;
    answers = [];
  }
  const body = isReview ? revisionGallery() : isArchive ? gallery() : Object.hasOwn(views, page) ? views[page]() : title(...institution[page]);
  document.documentElement.dataset.theme = theme;
  document.querySelector('link[rel="icon"]').href = "assets/" + theme + ".svg";
  shell.innerHTML = (isFunctional ? "" : designBar()) + (isArchive ? "" : header()) +
    '<main class="wrap" id="conteudo" tabindex="-1">' + body + '</main>' + (isGallery ? "" : footer());
  document.title = isFunctional && !isReview ? "EiSena" : "EiSena · " + (isGallery ? "Estudo de identidade" : directions[theme].name);
  if (focusHeading) {
    window.scrollTo(0, 0);
    shell.querySelector("h1").focus({ preventScroll: true });
  }
}

function route(view) {
  if (location.hash === href(view)) render(true);
  else location.hash = view;
}

function feedback(id, message) {
  const target = document.getElementById(id);
  target.hidden = !message;
  target.textContent = message;
}

function rememberAnswer(form) {
  answers[question] = { choice: form.elements.choice.value, custom: form.elements.custom.value };
  return answers[question];
}

function updateSelection() {
  document.querySelector("#selection-count").textContent = selectionLabel();
  document.querySelector("#selected-numbers").innerHTML = numbers([...selection].sort((a, b) => a - b));
}

shell.addEventListener("change", (event) => {
  if (event.target.name === "choice") {
    const answer = rememberAnswer(event.target.form);
    document.getElementById("custom-wrap").hidden = answer.choice !== "5";
    for (const field of event.target.form.querySelectorAll("[aria-invalid]")) field.removeAttribute("aria-invalid");
    feedback("quiz-error", "");
  }
  if (event.target.id === "limit") {
    const { value, validity } = event.target;
    const amount = Number(value);
    const label = value && validity.valid ? (games.length * 8 > amount ? "Total acima do limite informado." : "Total dentro do limite informado.") :
      "Use um valor válido ou deixe o campo em branco.";
    document.getElementById("limit-note").textContent = label;
  }
});

shell.addEventListener("submit", (event) => {
  const form = event.target;
  if (form.id === "quiz-form") {
    event.preventDefault();
    const { choice, custom } = rememberAnswer(form);
    if (!choice || (choice === "5" && !custom.trim())) {
      const field = choice ? form.elements.custom : form.querySelector("input[type=radio]");
      field.setAttribute("aria-invalid", "true");
      feedback("quiz-error", choice ? "Escreva sua resposta para continuar." : "Escolha uma resposta para continuar.");
      field.focus();
      return;
    }
    if (question === 5) {
      quizCompleted = true;
      route("resultado");
    }
    else {
      question += 1;
      render(true);
    }
  }
  if (form.id === "calculator") {
    event.preventDefault();
    const quantity = form.querySelector("#quantity");
    const limit = form.querySelector("#calc-limit");
    if (!quantity.value.trim() || !quantity.validity.valid || !limit.validity.valid) {
      const field = !quantity.value.trim() || !quantity.validity.valid ? quantity : limit;
      field.setAttribute("aria-invalid", "true");
      feedback("calc-error", field === quantity ? "Informe de 1 a 20 jogos para simular." : "Informe um limite válido.");
      field.focus();
      return;
    }
    quantity.removeAttribute("aria-invalid");
    limit.removeAttribute("aria-invalid");
    feedback("calc-error", "");
    const total = Number(quantity.value) * 8;
    document.querySelector("#calc-total").textContent = money(total);
    document.querySelector("#calc-message").textContent = limit.value && total > Number(limit.value) ?
      "O total ilustrativo passa do limite informado." : "Os preços oficiais dependem de verificação junto à Caixa.";
  }
});

shell.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  const { action, number: value, edit, delete: remove, demoNumber } = button.dataset;
  if (action === "appearance") {
    const saved = appearance.toggle();
    button.setAttribute("aria-pressed", String(appearance.isGreen()));
    document.querySelector("#appearance-status").textContent = saved ? "" : "Armazenamento indisponível. Tema claro ativado.";
    return;
  }
  if (value) {
    const selected = selection.has(Number(value));
    if (!selected && selection.size === 6) {
      feedback("grid-error", "Já há seis dezenas. Desmarque uma para trocar.");
      return;
    }
    if (selected) selection.delete(Number(value));
    else selection.add(Number(value));
    button.setAttribute("aria-pressed", String(!selected));
    button.querySelector("span").textContent = selected ? "" : "✓";
    feedback("grid-error", "");
    feedback("builder-error", "");
    updateSelection();
  }
  if (edit) {
    editing = Number(edit);
    selection = new Set(games.find(({ id }) => id === editing).values);
    route("montar");
  }
  if (remove) {
    pendingDelete = Number(remove);
    document.querySelector("#remove-game").showModal();
  }
  if (demoNumber !== undefined) {
    const active = button.getAttribute("aria-pressed") === "true";
    button.setAttribute("aria-pressed", String(!active));
    button.textContent = button.textContent.replace(" ✓", "") + (active ? "" : " ✓");
  }
  switch (action) {
    case "clear":
      selection.clear();
      for (const item of shell.querySelectorAll("[data-number]")) {
        item.setAttribute("aria-pressed", "false");
        item.querySelector("span").textContent = "";
      }
      feedback("grid-error", "");
      feedback("builder-error", "");
      updateSelection();
      break;
    case "save-game": {
      if (selection.size < 6) {
        feedback("builder-error", "Escolha seis dezenas para adicionar um jogo.");
        return;
      }
      const values = [...selection].sort((a, b) => a - b);
      if (editing === null) games.push({ id: nextGameId++, values });
      else games = games.map((game) => game.id === editing ? { ...game, values } : game);
      gamesMessage = editing === null ? "Jogo adicionado à sessão." : "Alterações salvas na sessão.";
      selection.clear();
      editing = null;
      route("jogos");
      break;
    }
    case "confirm-delete":
      games = games.filter(({ id }) => id !== pendingDelete);
      pendingDelete = null;
      gamesMessage = "Jogo removido da sessão.";
      document.querySelector("#remove-game").close();
      render(true);
      break;
    case "quiz-start":
      if (quizCompleted) {
        quizCompleted = false;
        question = 0;
        answers = [];
      }
      route("pergunta");
      break;
    case "quiz-back":
      rememberAnswer(document.querySelector("#quiz-form"));
      if (question === 0) route(isFunctional ? "inicio" : "quiz");
      else {
        question -= 1;
        render(true);
      }
      break;
    case "quiz-restart":
      quizCompleted = false;
      question = 0;
      answers = [];
      route("inicio");
      break;
    case "share":
      document.querySelector("#share").showModal();
      break;
    case "demo-feedback":
      feedback("demo-feedback", "Ação confirmada no protótipo.");
      break;
  }
});

window.addEventListener("hashchange", () => {
  if (location.hash !== "#conteudo") render(true);
});
render();
