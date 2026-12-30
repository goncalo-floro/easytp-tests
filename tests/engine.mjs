// Confirma o motor em dois sites: um bom e um com erros de propósito. Uso: node tests/engine.mjs
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { appendFileSync, cpSync, existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { brief } from "../bases/web/web-tests/engine/brief.mjs";
import "../ui/grammar.js";

const ROOT = fileURLToPath(new URL("..", import.meta.url)), home = mkdtempSync(path.join(tmpdir(), "tests-")), env = { ...process.env, LANG: "pt_PT.UTF-8", LC_ALL: "", GITHUB_ACTIONS: "" };
const node = (...a) => { const r = spawnSync("node", a, { encoding: "utf8", env }); return { code: r.status, text: r.stdout + r.stderr }; };
function site(name, list, as = name) { const at = path.join(home, as); cpSync(path.join(ROOT, "tests", name), at, { recursive: true }); writeFileSync(path.join(home, "list.json"), JSON.stringify({ speak: "pt", language: "pt-PT", ...list })); const made = node(path.join(ROOT, "tests.mjs"), "new", path.join(home, "list.json"), at); assert.equal(made.code, 0, made.text); return { at, run: (...a) => node(path.join(at, "web-tests", "run.mjs"), ...a) }; }
const ok = text => console.log(`OK ${text}`);

// a gramática e o encurtador de registos, sem browser
assert.equal(Grammar.problems({ tests: [{ name: "a", do: ["click x"] }] })[0].code, "blind");
assert.deepEqual(Grammar.problems({ check: ["lnks"], tests: [{ name: "a", do: ["clik x", "see y", "type z"] }] }).map(p => p.code), ["choice", "verb", "value"]);
const log = ["Installing dependencies", ...Array.from({ length: 900 }, (_, i) => `2026-12-28T13:00:00.0000000Z   progress ${i}`), 'Traceback (most recent call last):', '  File "/usr/lib/python3/site-packages/x.py", line 4, in go', '  File "/app/tests/ui.py", line 77, in edit', "    assert a == b", "AssertionError: (1, 2)", "##[error]Process completed with exit code 1."].join("\n"), little = brief(log);
assert.match(little, /ui\.py", line 77/); assert.match(little, /AssertionError: \(1, 2\)/); assert.doesNotMatch(little, /site-packages|progress/); assert.ok(little.length < 400, little);
ok("gramática e registos");

assert.deepEqual(Grammar.problems({ tests: [{ name: "a", do: ["hold", "see x"] }, { name: "b", do: ["hold ArrowRight 0.5", "see x"] }] }).length, 1);
{ const keys = site("good", { tests: [
  { name: "Tecla premida", do: ["open /", "js window.t = 0, addEventListener('keydown', () => window.a ??= Date.now()), addEventListener('keyup', () => window.t = Date.now() - window.a), true", "hold ArrowRight 0.4", "js window.t > 300 && window.t < 1500"] },
  { name: "Dedo", do: ["phone", "open /", "js addEventListener('pointerdown', e => window.kind = e.pointerType, true), true", "click Enviar", "js window.kind === 'touch'"] }
] }, "keys"), r = keys.run("--browser", "chromium"); assert.equal(r.code, 0, r.text); ok("tecla premida e dedo"); }

const good = site("good", { tests: [
  { name: "Enviar", do: ["type Email = ana@x.pt", "choose País = França", "check Quero novidades", "click Enviar", "see #ok = Obrigado, ana@x.pt (fr) com novidades", "see Email = ana@x.pt"] },
  { name: "Menu", do: ["click Sobre in #menu", "address /sobre", "title sobre a loja", "see 1998", "back", "see h1 = Loja de chá", "address /index.html"] },
  { name: "Lista", do: ["count .tea = 2", "list .tea = Verde | Preto", "on Enviar", "gone Já está aberto", "click Abrir", "see Já está aberto", "gone A carregar"] },
  { name: "Bola", do: ["drag #ball by 80 0", "js ball.dataset.x === '80'"] },
  { name: "Resto", do: ["phone", "dark", "frame Mapa", "click Longe", "see Perto", "frame", "upload Foto = tests.json", "see tests.json", "click Apagar", "see sim", "language fr-FR", "see #lang = fr-FR", "press Tab", "type Email = rita@x.pt", "see rita@x.pt", "upload Escolher = tests.json", "see #ok = tests.json", "computer", "reload", "see Loja de chá"] }] });
let r = good.run(); assert.equal(r.code, 0, r.text); assert.match(r.text, /OK: 5\/5 testes, 2 páginas/);
r = good.run(); assert.match(r.text, /5 sem mudanças/, r.text);
appendFileSync(path.join(good.at, "sobre.html"), "<p>novo</p>"); r = good.run(); assert.match(r.text, /4 sem mudanças/, r.text);
assert.match(good.run("look", "/").text, /click: .*Enviar[\s\S]*type: Email \| País \(Portugal, França\)/);
assert.match(good.run("look").text, /em quase todas|^\/\n/m);
ok("site bom, e só repete o que mudou");
{ const weak = site("good", { tests: [{ name: "Abre", do: ["open /", "see h1"] }] }, "weak"); r = weak.run("prove"); assert.equal(r.code, 0, r.text); assert.match(r.text, /NINGUÉM NOTOU app\.js: .+ {2}→ {2}.+/); const n = r.text.match(/(\d+) de (\d+) estragos notados/); assert.ok(+n[1] < +n[2], r.text); const strong = good.run("prove").text.match(/(\d+) de (\d+) estragos notados/); assert.ok(+strong[1] / +strong[2] > +n[1] / +n[2], strong[0]); }
ok("prove: diz que estragos os testes não notam");
{ const many = { tests: [{ name: "Ir a {}", each: ["/", "/sobre.html"], do: ["open {}", "see chá"] }, { name: "Conta", each: [{ a: "x", b: 2 }, { a: "y", b: 3 }], do: ["type {a} = 1", "count .{a} = {b}"] }] };
  assert.deepEqual(many.tests.flatMap(Grammar.expand).map(t => [t.name, t.do[1]]), [["Ir a /", "see chá"], ["Ir a /sobre.html", "see chá"], ["Conta (x)", "count .x = 2"], ["Conta (y)", "count .y = 3"]]); assert.deepEqual(Grammar.problems(many), []);
  for (const [test, code] of [[{ each: [] }, "each"], [{ each: [{ b: 1 }] }, "hole"], [{ each: ["1", "1"], name: "n {}", do: ["see {}"] }, "twice"], [{ each: [{ a: 1 }], do: ["count .x = {a}b", "see a"] }, "number"]]) assert.ok(Grammar.problems({ tests: [{ name: "n", do: ["see {a}"], ...test }] }).some(p => p.code === code), code);
  assert.ok(Grammar.problems({ tests: [{ name: "a", do: ["see a"] }, { name: "a", do: ["see a"] }] }).filter(p => p.code === "twice").length === 1); }
ok("each: um teste vale por muitos");

const bad = site("bad", { pages: ["/menu.html", "/en/menu.html"], tests: [{ name: "Jogar", do: ["click Jogar", "see Nível 1"] }, { name: "Comprar", do: ["click Comprar", "see Obrigado"] }, { name: "Partir", do: ["click Partir", "see Nível 10"] }, { name: "Morada", do: ["type Morada = x", "see x"] }, { name: "Lista", do: ["open /menu.html", "list p = Um | Dois"] }, { name: "Desligado", do: ["open /menu.html", "off #vivo"] }, { name: "Aviso", do: ["open /menu.html", "click #vivo", "see Falta o nome"] }] });
r = bad.run(); assert.equal(r.code, 1);
for (const want of [/FALHOU Jogar, passo 2: see Nível 1\n {2}não encontro “Nível 1”\. Parecido: “Nível 2”/, /“Comprar” está tapado por <div id="cover">/, /FALHOU Partir, erro na página\n {2}\S*.*nada/, /não encontro “Morada”/, /falta o ficheiro \/falta\.png \(404\)/, /imagem sem descrição/, /sem nome para quem não vê: a, button/, /campo sem nome: \[name=x\]/, /\{\{nome\}\}/, /NaN/, /mal se lê: p\.pale/, /mal se lê no escuro: p\.night/, /no telemóvel, div\.table .* sai \d+ px/, /“Preços” para \/nada\.html, que não existe/, /\/#fim: não há esse sítio/, /por traduzir em \/en\//, /FALHOU Lista, passo 2: .*\n {2}mostra 12 € \| Os menus/, /FALHOU Desligado.*\n {2}#vivo dá para usar/, /PÁGINA \/menu\.html: mal se lê: #late “Falta o nome”/, /carregar em #morto “Mostrar telefone” não faz nada/, /carregar outra vez em #ba “Preso” não fecha/, /#bb “Mudo” abre, mas o aria-expanded não muda/, /carregar em #bd “Invisível” não abre nada/, /mal se lê: a “Entrada pálida”/, /diferente de \/en\/menu\.html: €12 \/ €13/, /231000000 \/ 231000001/, /por traduzir em \/en\/menu\.html: “Mostrar morada”/, /noutra língua que não pt: “This is a line/, /#tapado “Comprar”: está por baixo de #cover/]) assert.match(r.text, want);
assert.doesNotMatch(r.text, /carregar em #vivo/); assert.ok(r.text.length < 6500, `${r.text.length} letras`); assert.ok(existsSync(path.join(bad.at, "web-tests/.results/shots/jogar-chromium.jpg")));
ok("site com erros: apanha os 29, em menos de 6500 letras");

// um botão que só falha na primeira vez: o servidor tem de responder enquanto o teste corre, por isso é outro programa
const wobbly = site("wobbly", { check: [], site: { start: "node server.mjs", url: "http://localhost:4871" }, tests: [{ name: "Ver", do: ["click Ver", "see pronto"] }] });
r = wobbly.run(); assert.equal(r.code, 0, r.text); assert.match(r.text, /ÀS VEZES FALHA \(1 em 2\) Ver, passo 2: see pronto/);
ok("o que só falha às vezes não pára nada, mas diz");

r = node(path.join(ROOT, "tests.mjs"), "new", good.at); assert.equal(r.code, 1); assert.match(r.text, /já tem testes/);
const mine = readFileSync(path.join(good.at, "web-tests/tests.json"), "utf8"); assert.equal(node(path.join(ROOT, "tests.mjs"), "update", good.at).code, 0); assert.equal(readFileSync(path.join(good.at, "web-tests/tests.json"), "utf8"), mine);
r = node(path.join(ROOT, "tests.mjs"), "help", "guide"); assert.match(r.text, /tests\.json/);
ok("comando");
