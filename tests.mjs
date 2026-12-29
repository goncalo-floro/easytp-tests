#!/usr/bin/env node
// Junta testes a um site, sem abrir a interface. Uso: node tests.mjs help
import { cpSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import "./ui/grammar.js";
import "./ui/export.js";
import { brief } from "./bases/web/web-tests/engine/brief.mjs";
import { ci } from "./bases/web/web-tests/engine/ci.mjs";

const ROOT = path.dirname(fileURLToPath(import.meta.url)), BASE = path.join(ROOT, "bases", "web"), TOOL = JSON.parse(readFileSync(path.join(ROOT, "tool.json"), "utf8"));
const portuguese = /^pt/i.test(process.env.LC_ALL || process.env.LANG || Intl.DateTimeFormat().resolvedOptions().locale), say = (pt, en) => portuguese ? pt : en, stop = text => { console.error(text); process.exit(1); };
function load(file) {
  let list; try { list = JSON.parse(readFileSync(file, "utf8").replace(/^\uFEFF/, "")); } catch (e) { stop(`${file}: ${e.message}`); }
  const wrong = Grammar.problems(list); if (wrong.length) stop(wrong.map(p => Grammar.explain(p, say)).join("\n"));
  return list;
}
const put = (from, to) => cpSync(from, to, { recursive: true, filter: f => !/[\\/](node_modules|\.results)([\\/]|$)/.test(f.slice(BASE.length)) });
const EXAMPLE = { speak: portuguese ? "pt" : "en", tests: [{ name: say("Abrir", "Open"), do: ["open /", say("see h1", "see h1")] }] };

const { values, positionals: [command = "help", file, where] } = parseArgs({ allowPositionals: true, options: { help: { type: "boolean", short: "h" }, "no-github": { type: "boolean" }, base: { type: "string" }, name: { type: "string" } } });
if (values.help || command === "help") console.log(readFileSync(path.join(ROOT, "GUIDE.md"), "utf8"));
else if (command === "example") console.log(Export.text(EXAMPLE).trimEnd());
else if (command === "check") { const list = load(file ?? "tests.json"); console.log(`OK: ${list.tests?.length ?? 0} ${say("testes", "tests")}`); }
else if (command === "new") {
  const own = file && /\.json$/i.test(file), list = own ? load(file) : EXAMPLE, target = path.resolve((own ? where : file) ?? "."), folder = path.join(target, "web-tests");
  if (existsSync(target) && !statSync(target).isDirectory()) stop(say(`${target} não é uma pasta`, `${target} isn't a folder`));
  if (existsSync(path.join(folder, "run.mjs"))) stop(say(`${target} já tem testes. Muda o web-tests/tests.json, ou usa update para ter a versão nova`, `${target} already has tests. Change web-tests/tests.json, or use update to get the new version`));
  mkdirSync(target, { recursive: true }); put(path.join(BASE, "web-tests"), folder); if (!values["no-github"]) put(path.join(BASE, ".github"), path.join(target, ".github"));
  for (const [name, text] of Object.entries(Export.files(list, say))) writeFileSync(path.join(target, name), text);
  writeFileSync(path.join(folder, ".easytp.json"), JSON.stringify({ tool: TOOL.id, version: TOOL.version, base: "web" }, null, 2) + "\n");
  console.log(folder);
} else if (command === "update") {
  const target = path.resolve(file ?? "."), folder = existsSync(path.join(target, "run.mjs")) ? target : path.join(target, "web-tests");
  if (!existsSync(path.join(folder, "run.mjs"))) stop(say(`Não há testes em ${target}. Usa new`, `There are no tests in ${target}. Use new`));
  cpSync(path.join(BASE, "web-tests"), folder, { recursive: true, filter: f => !/[\\/](node_modules|\.results|tests\.json)([\\/]|$)/.test(f.slice(BASE.length)) }); writeFileSync(path.join(folder, ".easytp.json"), JSON.stringify({ tool: TOOL.id, version: TOOL.version, base: "web" }, null, 2) + "\n"); console.log(`${folder}: ${TOOL.version}`); // o tests.json é da pessoa
} else if (command === "short") console.log(brief(readFileSync(file ?? 0, "utf8")));
else if (command === "ci") { const r = await ci(path.resolve(file ?? "."), say).catch(e => stop(e.message)); console.log(r.text); process.exitCode = r.ok ? 0 : 1; }
else stop(say(`Não conheço “${command}”. Há new, update, check, example, ci, short e help.`, `Unknown “${command}”. There are new, update, check, example, ci, short and help.`));
