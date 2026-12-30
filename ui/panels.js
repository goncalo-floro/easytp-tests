"use strict";
// Os três painéis: os testes, as verificações e onde está o site.
const GROUPS = () => ({ do: L("Fazer", "Do"), see: L("Confirmar", "Check"), go: L("Andar pelo site", "Move around"), how: L("Condições", "Conditions") });
const VERB = () => ({
  open: [L("Abrir a página", "Open the page"), "/sobre.html"], reload: [L("Atualizar a página", "Refresh the page")], back: [L("Voltar atrás", "Go back")],
  click: [L("Carregar em", "Click"), L("Jogar", "Play")], double: [L("Carregar duas vezes em", "Double-click"), L("Jogar", "Play")], hover: [L("Passar o rato por", "Hover"), L("Menu", "Menu")],
  type: [L("Escrever em", "Type in"), L("Email", "Email"), "ana@exemplo.pt"], choose: [L("Escolher em", "Choose in"), L("País", "Country"), L("Portugal", "Portugal")], check: [L("Ligar", "Turn on"), L("Aceito", "I agree")], uncheck: [L("Desligar", "Turn off"), L("Aceito", "I agree")],
  press: [L("Tecla", "Key"), "Enter"], hold: [L("Manter a tecla (segundos)", "Hold the key (seconds)"), "ArrowRight 0.5"], drag: [L("Arrastar", "Drag"), L("Peça", "Piece"), L("Caixa, ou 80 0", "Box, or 80 0")], upload: [L("Dar um ficheiro a", "Give a file to"), L("Foto", "Photo"), "foto.png"],
  see: [L("Tem de se ver", "Must show"), L("Nível 1", "Level 1"), L("valor, se quiseres", "value, if you like")], gone: [L("Já não se pode ver", "Must be gone"), L("A carregar", "Loading")], count: [L("Quantos há de", "How many"), ".card", "3"], list: [L("Mostra só isto, por esta ordem:", "Shows only this, in this order:"), ".card", L("Um | Dois", "One | Two")], on: [L("Dá para usar", "Can be used"), L("Enviar", "Send")], off: [L("Não dá para usar", "Can't be used"), L("Enviar", "Send")], title: [L("O título tem", "The title has"), L("Loja", "Shop")], address: [L("O endereço é", "The address is"), "/sobre.html"],
  phone: [L("Passar a telemóvel", "Switch to phone")], computer: [L("Passar a computador", "Switch to computer")], dark: [L("Modo escuro", "Dark mode")], light: [L("Modo claro", "Light mode")], language: [L("Língua do browser", "Browser language"), "en"],
  frame: [L("Entrar na moldura", "Go inside the frame"), "#jogo"], wait: [L("Esperar (milésimos)", "Wait (milliseconds)"), "500"], js: [L("Isto dá verdade (JavaScript)", "This is true (JavaScript)"), "document.title.length > 3"]
});
const CHECK = () => ({
  links: [L("Ligações partidas", "Broken links"), L("ligação “Preços” para /precos.html, que não existe", "link “Prices” to /prices.html, which doesn't exist")],
  errors: [L("Erros na página", "Page errors"), L("falta o ficheiro /fundo.png (404)", "missing file /background.png (404)")],
  pictures: [L("Imagens que não abrem", "Pictures that don't open"), L("imagem que não abre: images/foto.png", "picture that doesn't open: images/photo.png")],
  phone: [L("Coisas que saem do telemóvel", "Things that stick out on a phone"), L("no telemóvel, table.precos sai 120 px para fora", "on a phone, table.prices sticks out 120 px")],
  contrast: [L("Texto que mal se lê, no claro e no escuro", "Text that is hard to read, light and dark"), L("mal se lê no escuro: p.nota (contraste 1.8)", "hard to read in the dark: p.note (contrast 1.8)")],
  words: [L("Textos por preencher ou traduzir", "Text left unfilled or untranslated"), L("por traduzir em /en/: “Vem conhecer a loja”", "not translated in /en/: “Vem conhecer a loja”")],
  names: [L("Botões e imagens sem nome, para quem não vê", "Buttons and pictures without a name, for people who can't see"), L("imagem sem descrição (alt): logo.png", "picture without a description (alt): logo.png")],
  buttons: [L("Botões que não fazem nada e menus que não fecham", "Buttons that do nothing and menus that don't close"), L("carregar em “Mostrar telefone” não faz nada", "clicking “Show phone” does nothing")]
});
const IDEAS = () => [
  [L("Um botão funciona", "A button works"), [`click ${L("Jogar", "Play")}`, `see ${L("Nível 1", "Level 1")}`]],
  [L("Um formulário envia", "A form is sent"), [`type ${L("Email", "Email")} = ana@exemplo.pt`, `click ${L("Enviar", "Send")}`, `see ${L("Obrigado", "Thank you")}`]],
  [L("O menu no telemóvel", "The menu on a phone"), ["phone", `click ${L("Menu", "Menu")}`, `click ${L("Sobre", "About")}`, "address /sobre.html"]],
  [L("Outra língua", "Another language"), ["language en", "open /", "see Welcome"]],
  [L("Em branco", "Blank"), ["open /", "see "]]
];
const danger = (text, act) => button(text, event => { const b = event.currentTarget; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = L("Apagar mesmo?", "Really delete?"); setTimeout(() => { delete b.dataset.sure; b.textContent = text; }, 3000); return; } act(); }, "danger");
const move = (list, from, to) => { if (to >= 0 && to < list.length) list.splice(to, 0, ...list.splice(from, 1)); };
const saying = (pt, en) => lang === "pt" ? pt : en;

/** Um passo é uma estação: o que se faz, em quê, e o valor. */
function stop(test, i) {
  const verbs = VERB(), now = split(test.do[i]), node = el("li", { className: `stop ${Grammar.VERBS[now.verb].group}` });
  const write = () => { test.do[i] = join(now); const wrong = Grammar.parse(test.do[i]).problem; node.classList.toggle("wrong", Boolean(wrong)); touch(); idle(); };
  const pick = el("select", { "aria-label": L("O que faz o passo {n}", "What step {n} does", { n: i + 1 }), onchange: () => { now.verb = pick.value; write(); refresh(); } }, Object.entries(GROUPS()).map(([g, name]) => el("optgroup", { label: name }, Object.keys(verbs).filter(v => Grammar.VERBS[v].group === g).map(v => el("option", { value: v }, verbs[v][0]))))); pick.value = now.verb;
  const field = (key, hint, label) => el("input", { type: "text", value: now[key], placeholder: hint ?? "", spellcheck: false, autocapitalize: "off", "aria-label": label, className: key, oninput: event => { now[key] = event.target.value; write(); } });
  node.append(el("i", { className: "dot", "aria-hidden": "true" }), pick, ...(hasOne(now.verb) ? [field("a", verbs[now.verb][1], L("Em quê", "On what"))] : []), ...(hasTwo(now.verb) ? [el("span", { className: "sign", "aria-hidden": "true" }, now.verb === "drag" ? "→" : "="), field("b", verbs[now.verb][2], L("Valor", "Value"))] : []),
    el("span", { className: "tools" }, button("↑", () => { move(test.do, i, i - 1); touch(); refresh(); }, "small", { disabled: i === 0, "aria-label": L("Mover para cima", "Move up") }), button("↓", () => { move(test.do, i, i + 1); touch(); refresh(); }, "small", { disabled: i === test.do.length - 1, "aria-label": L("Mover para baixo", "Move down") }), button("×", () => { test.do.splice(i, 1); touch(); refresh(); }, "small", { disabled: test.do.length < 2, "aria-label": L("Tirar este passo", "Remove this step") })));
  if (Grammar.parse(test.do[i]).problem) node.classList.add("wrong");
  return node;
}
let idle = () => {};
function addTest() {
  const dialog = el("dialog", {}, el("form", { method: "dialog" }, el("h2", {}, L("O que queres confirmar?", "What do you want to check?")), el("div", { className: "ideas" }, IDEAS().map(([name, steps]) => button([el("b", {}, name), el("small", {}, steps.map(s => s.trim()).join(" · "))], () => {
    let title = name; for (let n = 2; List().tests.some(t => t.name === title); n++) title = `${name} ${n}`;
    List().tests.push({ name: title, do: steps }); App.test = List().tests.length - 1; dialog.close(); touch(); refresh(); $("panel").querySelector(".name input")?.select();
  }))), el("div", { className: "bar" }, el("button", { value: "" }, L("Cancelar", "Cancel")))));
  dialog.addEventListener("close", () => dialog.remove()); document.body.append(dialog); dialog.showModal();
}
function testsPanel() {
  const list = List(), test = testNow(), lines = el("nav", { className: "lines", "aria-label": L("Testes", "Tests") }, list.tests.map((t, i) => { const b = button([el("i", { "aria-hidden": "true" }, String(i + 1)), el("span", {}, t.name || L("Sem nome", "No name")), el("em", { "aria-hidden": "true" }, t.do.slice(0, 12).map(s => el("b", { className: Grammar.VERBS[split(s).verb].group })))], () => { settle(); App.test = i; refresh(); }, "line", { "aria-current": i === App.test ? "true" : undefined }); b.style.setProperty("--line", colorOf(i)); return b; }), button(L("Juntar um teste", "Add a test"), addTest, "", { id: "add-test" }));
  if (!test) return [lines, el("section", { className: "empty" }, el("h1", {}, L("As páginas já são todas confirmadas", "Every page is already checked")), el("p", {}, L("Mesmo sem testes, vê as ligações, os erros, o telemóvel e o contraste. Junta um teste para o que as pessoas fazem no teu site.", "Even without tests, it looks at links, errors, phones and contrast. Add a test for what people do on your site.")), button(L("Juntar o primeiro", "Add the first one"), addTest, "main"))];
  const stops = el("ol", { className: "stops" }, test.do.map((_, i) => stop(test, i))), host = el("div", { className: "stage-host" });
  const board = el("p", { className: "board", role: "status" }), waiting = () => { board.className = "board"; board.replaceChildren(el("b", {}, String(test.do.length)), el("span", {}, test.do.length === 1 ? L("passo", "step") : L("passos", "steps"))); };
  const mark = (i, state) => { const node = stops.children[i]; if (state === "now") { board.className = "board going"; board.replaceChildren(el("b", {}, `${i + 1}/${test.do.length}`), el("span", {}, `${VERB()[split(test.do[i]).verb][0]} ${split(test.do[i]).a}`.trim())); } if (state === "done" && i === test.do.length - 1) { board.className = "board arrived"; board.replaceChildren(el("b", {}, "✓"), el("span", {}, L("chegou ao fim", "reached the end"))); } if (node) { node.classList.toggle("now", state === "now"); node.classList.toggle("done", state === "done"); } };
  idle = () => { test.do.forEach((_, i) => mark(i, "")); Stage.still(host, shown); waiting(); }; const shown = new Proxy(test, { get: (t, k) => k === "do" ? Grammar.expand(t)[0].do : t[k] }); Stage.still(host, shown); waiting();
  const name = el("input", { type: "text", value: test.name, maxLength: 80, oninput: () => { test.name = name.value; lines.children[App.test].querySelector("span").textContent = name.value || L("Sem nome", "No name"); touch(); } });
  const track = el("section", { className: "track" }, el("label", { className: "name" }, el("span", {}, L("Nome do teste", "Test name")), name), test.each && el("p", { className: "hint", id: "each" }, L("Corre {n} vezes. Em cada uma, o que está entre chavetas muda: {what}", "Runs {n} times. What is in braces changes each time: {what}", { n: test.each.length, what: Grammar.expand(test).slice(0, 4).map(t => t.name).join(", ") + (test.each.length > 4 ? "…" : "") })), stops,
    el("div", { className: "bar add" }, button(L("Juntar um passo", "Add a step"), () => { const last = split(test.do.at(-1)).verb; test.do.push(Grammar.VERBS[last].group === "see" ? "click " : "see "); touch(); refresh(); $("panel").querySelector(".stop:last-child input")?.focus(); }, "", { id: "add-step" }), el("span", { className: "space" }),
      button(L("Duplicar", "Duplicate"), () => { const copy = structuredClone(test); copy.name = `${test.name} (${L("cópia", "copy")})`; list.tests.splice(App.test + 1, 0, copy); App.test++; touch(); refresh(); }, "plain"), danger(L("Apagar", "Delete"), () => { list.tests.splice(App.test, 1); touch(); refresh(); })));
  track.style.setProperty("--line", colorOf(App.test));
  return [lines, track, el("aside", { className: "stage" }, el("div", { className: "bar" }, el("h2", {}, L("O que vai fazer", "What it will do")), el("span", { className: "space" }), button(L("Experimentar", "Try it"), () => Stage.play(host, shown, mark), "main", { id: "play" })), board, host, el("p", { className: "hint" }, L("É um site a fingir. O teste a sério corre no teu, depois de exportares.", "This is a pretend site. The real test runs on yours, after you export.")))];
}
function checksPanel() {
  const list = List(), on = () => list.check ?? Grammar.CHECKS, words = el("textarea", { rows: 3, value: (list.ignore ?? []).join("\n"), placeholder: L("uma por linha", "one per line"), oninput: () => { list.ignore = words.value.split("\n").map(t => t.trim()).filter(Boolean); if (!list.ignore.length) delete list.ignore; touch(); } });
  return [el("section", { className: "wide" }, el("h1", {}, L("Em todas as páginas, sem escreveres nada", "On every page, without writing anything")), el("p", { className: "lead" }, L("Anda pelo site todo a partir do início. A amarelo está o que diz quando encontra um problema.", "It walks the whole site from the start. In yellow is what it says when it finds a problem.")),
    el("div", { className: "checks" }, Object.entries(CHECK()).map(([id, [name, sample]]) => { const input = el("input", { type: "checkbox", checked: on().includes(id), onchange: () => { const now = Grammar.CHECKS.filter(c => c === id ? input.checked : on().includes(c)); if (now.length === Grammar.CHECKS.length) delete list.check; else list.check = now; touch(); } }); return el("label", { className: "check" }, input, el("span", {}, el("b", {}, name), el("small", {}, sample))); })),
    el("label", { className: "field" }, el("span", {}, L("Não ligar a mensagens que tenham", "Ignore messages that contain")), words))];
}
function sitePanel() {
  const list = List(), site = list.site, kind = !site ? "auto" : site.start ? "start" : site.url ? "url" : site.build ? "build" : "folder";
  const KINDS = { auto: [L("Descobrir sozinho", "Find out by itself"), L("Serve para quase todos: usa o npm run build, se houver, ou a pasta do index.html.", "Works for almost all: uses npm run build, if there is one, or the folder with index.html.")], folder: [L("Uma pasta", "A folder"), L("O site já está pronto numa pasta do projeto.", "The site is ready in a folder of the project.")], build: [L("Uma pasta feita por um comando", "A folder made by a command"), L("Como o npm run build.", "Like npm run build.")], start: [L("Um programa que fica a correr", "A program that keeps running"), L("Como o npm run dev, ou um servidor.", "Like npm run dev, or a server.")], url: [L("Um endereço na internet", "An address online"), L("Um site que já está publicado.", "A site that is already online.")] };
  const FIRST = { auto: undefined, folder: { folder: "public" }, build: { build: "npm run build", folder: "dist" }, start: { start: "npm run dev", url: "http://localhost:5173" }, url: { url: "https://" } }, NAME = { folder: L("Pasta", "Folder"), build: L("Comando", "Command"), start: L("Comando", "Command"), url: L("Endereço", "Address") };
  const field = key => el("label", { className: "field" }, el("span", {}, NAME[key]), el("input", { type: "text", value: site[key], spellcheck: false, oninput: event => { site[key] = event.target.value.trim(); touch(); } }));
  const browsers = list.browsers ?? Grammar.BROWSERS, BROWSER = { chromium: "Chrome, Edge", firefox: "Firefox", webkit: "Safari" }, language = el("input", { type: "text", value: list.language ?? "", placeholder: "pt-PT", spellcheck: false, oninput: () => { const v = language.value.trim(); if (v) list.language = v; else delete list.language; touch(); } });
  return [el("section", { className: "wide place" }, el("div", { className: "stack" }, el("h1", {}, L("Onde está o site?", "Where is the site?")), el("div", { className: "kinds" }, Object.entries(KINDS).map(([id, [name, text]]) => el("label", { className: "kind" }, el("input", { type: "radio", name: "kind", checked: id === kind, onchange: () => { if (FIRST[id]) list.site = { ...FIRST[id] }; else delete list.site; touch(); refresh(); } }), el("b", {}, name), el("small", {}, text)))),
    site && el("div", { className: "two" }, Object.keys(FIRST[kind]).map(field))),
    el("div", { className: "stack" }, el("h2", {}, L("Em que browsers", "In which browsers")), el("div", { className: "bar" }, Grammar.BROWSERS.map(id => { const input = el("input", { type: "checkbox", checked: browsers.includes(id), onchange: () => { const now = Grammar.BROWSERS.filter(b => b === id ? input.checked : (list.browsers ?? Grammar.BROWSERS).includes(b)); if (!now.length) { input.checked = true; return; } if (now.length === 3) delete list.browsers; else list.browsers = now; touch(); } }); return el("label", { className: "chip" }, input, BROWSER[id]); })),
    el("label", { className: "field short" }, el("span", {}, L("Língua do browser", "Browser language")), language)))];
}
const PANELS = { tests: testsPanel, checks: checksPanel, site: sitePanel };
