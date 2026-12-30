"use strict";
// Junta tudo: abas, começar, abrir e exportar.
const TABS = () => ({ tests: L("Testes", "Tests"), checks: L("Verificações", "Checks"), site: L("O teu site", "Your site") });
function refresh() {
  settle();
  for (const tab of document.querySelectorAll("[role=tab]")) { const on = tab.id === `tab-${App.tab}`; tab.setAttribute("aria-selected", String(on)); tab.tabIndex = on ? 0 : -1; }
  const panel = $("panel"), y = panel.scrollTop; panel.className = App.tab; panel.setAttribute("aria-labelledby", `tab-${App.tab}`); idle = () => {};
  panel.replaceChildren(...PANELS[App.tab]().filter(Boolean)); panel.scrollTop = y; buttons(); train();
}
/** O comboio está sempre na estação da aba aberta. */
function train() { const tab = $(`tab-${App.tab}`), t = $("train"); if (!tab) return; const x = tab.getBoundingClientRect(), h = tab.closest("header").getBoundingClientRect(), to = Math.round(x.left - h.left + x.width / 2); t.classList.toggle("back", to < (train.last ?? to)); train.last = to; t.style.translate = `calc(${to}px - 50%) 0`; }
function go(tab) { App.tab = tab; $("panel").scrollTop = 0; refresh(); if (go.ready) Tutorial.visit(); }
const fresh = () => ({ speak: lang === "pt" ? "pt" : "en", ...(lang === "pt" && { language: "pt-PT" }), tests: IDEAS().slice(0, 2).map(([name, steps]) => ({ name, do: [...steps] })) });
function open(list) { App.past = App.list ? [App.last] : []; Object.assign(App, { list, tab: "tests", test: 0, future: [] }); list.tests ??= []; App.last = snapshot(); refresh(); save(); }

function showProblems(problems) {
  return new Promise(resolve => {
    const copy = button(L("Copiar para a IA corrigir", "Copy for the AI to fix"), () => { list.select(); navigator.clipboard?.writeText(list.value).catch(() => {}); document.execCommand("copy"); copy.textContent = L("Copiado", "Copied"); });
    const list = el("textarea", { readOnly: true, rows: Math.min(8, problems.reduce((n, p) => n + Math.ceil(p.length / 46), 0)), value: problems.join("\n"), "aria-label": L("O que está mal", "What is wrong") }), dialog = el("dialog", {}, el("form", { method: "dialog" }, el("h2", {}, L("Este ficheiro não funciona aqui", "This file doesn't work here")), el("p", {}, L("Os teus testes continuam como estavam.", "Your tests are just as you left them.")), list, el("div", { className: "bar" }, el("button", { value: "", className: "main", autofocus: true }, L("Voltar aos meus testes", "Back to my tests")), copy)));
    dialog.addEventListener("close", () => { dialog.remove(); resolve(false); }); document.body.append(dialog); dialog.showModal();
  });
}
/** Abre um tests.json, de um projeto ou escrito por uma IA (ver GUIDE.md). */
function openText(text) {
  let list; try { list = JSON.parse(text.slice(Math.max(0, text.search(/[{[]/)), text.lastIndexOf("}") + 1 || undefined)); } catch (e) { return showProblems([`${L("Isto não é um JSON certo", "This isn't valid JSON")}: ${e.message}`]); }
  const wrong = Grammar.problems(list); if (wrong.length) return showProblems(wrong.map(p => Grammar.explain(p, saying)));
  open(list); return true;
}
async function pick() { const [file] = await easytp.pick([".json"]); if (file) await openText(await (await fetch(easytp.url(file.file))).text()); }
function openFile() {
  const box = el("textarea", { rows: 4, spellcheck: false, placeholder: "{ … }", "aria-label": L("O texto dos testes", "The tests' text") }), dialog = el("dialog", {}, el("form", { method: "dialog" }, el("h2", {}, L("Abrir ou recomeçar", "Open or start over")), el("p", {}, L("Abre o tests.json de um projeto, ou cola o que uma IA escreveu. Desfazer volta ao que tens agora.", "Open a project's tests.json, or paste what an AI wrote. Undo brings back what you have now.")), box,
    el("div", { className: "bar" }, el("button", { value: "paste", className: "main" }, L("Abrir o texto colado", "Open the pasted text")), el("button", { value: "open" }, L("Abrir um ficheiro", "Open a file")), el("button", { value: "new" }, L("Começar de novo", "Start over")), el("button", { value: "" }, L("Cancelar", "Cancel")))));
  dialog.addEventListener("close", () => { dialog.remove(); if (dialog.returnValue === "new") open(fresh()); if (dialog.returnValue === "open") pick(); if (dialog.returnValue === "paste") openText(box.value); });
  document.body.append(dialog); dialog.showModal();
}
async function create() {
  settle(); const [first] = Grammar.problems(List());
  if (first) { const at = /^tests\[(\d+)\]/.exec(first.where); if (at) { App.test = +at[1]; App.tab = "tests"; } else if (/^(site|language|browsers)/.test(first.where)) App.tab = "site"; refresh(); return notice(Grammar.explain(first, saying).replace(/^tests\[(\d+)\](?:\.do\[(\d+)\])?(?:\.\w+)?/, (_, t, s) => `${List().tests[t].name || Number(t) + 1}${s ? `, ${L("passo", "step")} ${+s + 1}` : ""}`), 12000); }
  clearTimeout(saving); easytp.save(draftOf());
  await easytp.create({ base: "web", options: {}, files: Export.files(List(), saying), name: L("os meus testes", "my tests") });
}
const at = selector => () => document.querySelector(selector);
const tutorialSteps = () => ({
  tests: [
    [at(".lines"), L("Cada teste é uma linha", "Each test is a line"), L("Um teste é uma coisa que as pessoas fazem no teu site.", "A test is one thing people do on your site.")],
    [at(".stops"), L("Cada passo é uma estação", "Each step is a stop"), L("Escreve o texto do botão tal como se vê. O último passo diz o que tem de aparecer.", "Write the button's text just as it shows. The last step says what must appear.")],
    [at("#play"), L("Experimenta", "Try it"), L("Vês os passos num site a fingir, para confirmares que é isso que queres.", "See the steps on a pretend site, to make sure it's what you want.")],
    [at("#create"), L("Leva-os para o teu projeto", "Take them to your project"), L("O GitHub passa a correr os testes sozinho a cada push.", "GitHub then runs the tests by itself on every push.")]
  ],
  checks: [[at(".checks"), L("Isto já vem feito", "This comes ready"), L("Desliga só o que não te interessa.", "Turn off only what you don't care about.")]],
  site: [[at(".kinds"), L("Quase nunca é preciso mexer", "You rarely need to touch this"), L("Descobre sozinho onde está o site. Muda só se não o encontrar.", "It finds the site by itself. Change this only if it can't.")]]
});

easytp.ready.then(({ lang: wanted, draft }) => {
  lang = ["pt", ...LANGS].includes(wanted) ? wanted : "en"; document.documentElement.lang = lang === "pt" ? "pt-PT" : lang;
  const ids = Object.keys(TABS());
  $("tabs").replaceChildren(...ids.map(id => button(TABS()[id], () => go(id), "", { role: "tab", id: `tab-${id}`, "aria-controls": "panel", onkeydown: event => { const by = { ArrowRight: 1, ArrowLeft: -1 }[event.key]; if (by) { const next = ids[(ids.indexOf(id) + by + ids.length) % ids.length]; go(next); $(`tab-${next}`).focus(); } } })));
  for (const [id, text] of Object.entries({ undo: L("Desfazer", "Undo"), redo: L("Refazer", "Redo"), file: L("Abrir ou recomeçar", "Open or start over"), help: L("Tutorial", "Tutorial"), create: L("Exportar", "Export") })) $(id).append(text);
  $("undo").onclick = undo; $("redo").onclick = redo; $("file").onclick = openFile; $("create").onclick = create;
  addEventListener("keydown", event => { if ((event.ctrlKey || event.metaKey) && ["z", "y"].includes(event.key.toLowerCase())) { event.preventDefault(); event.key.toLowerCase() === "y" || event.shiftKey ? redo() : undo(); } });
  let saved = null; try { const d = draft && JSON.parse(draft); if (d?.list && Array.isArray(d.list.tests)) saved = d; } catch { /* um rascunho estragado não impede de começar */ }
  App.list = saved?.list ?? fresh(); App.last = snapshot(); document.body.classList.add("ready"); refresh();
  Tutorial.setup({ button: $("help"), lang, key: "tests-tutorial", page: () => App.tab, steps: tutorialSteps, seen: saved?.seen, save: () => { if (App.list) save(); }, blocked: () => false, changed: on => { if (!on) notice(L("Tutorial desligado. Liga-o outra vez quando quiseres.", "Tutorial off. Turn it on again whenever you like.")); } });
  new ResizeObserver(train).observe(document.querySelector("header")); document.fonts?.ready.then(train); setTimeout(() => $("train").classList.add("moves"), 100);
  go.ready = true; Tutorial.visit();
});
