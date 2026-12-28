"use strict";
// O que toda a interface usa: textos em várias línguas, estado, desfazer e campos.
const $ = id => document.getElementById(id);
const el = (tag, props = {}, ...children) => {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props ?? {})) if (value !== undefined && value !== false) key in node && key !== "list" ? node[key] = value : node.setAttribute(key, value);
  node.append(...children.flat(3).filter(c => c !== null && c !== undefined && c !== false && c !== ""));
  return node;
};
let lang = "pt";
/** Um texto da interface. As outras línguas estão em lang.js. */
const L = (pt, en, vars) => textIn(lang, pt, en, vars);
const button = (text, onclick, className = "", props = {}) => el("button", { type: "button", onclick, className, ...props }, text);

/** list é o tests.json que se está a fazer. */
const App = { list: null, tab: "tests", test: 0, past: [], future: [], last: "" };
const List = () => App.list;
const testNow = () => List().tests[App.test = Math.max(0, Math.min(App.test, List().tests.length - 1))];

const snapshot = () => JSON.stringify({ list: List() });
let settling = 0, saving = 0;
/** Chama-se depois de qualquer mudança. Mudanças seguidas, como escrever, contam como uma. */
function touch() { clearTimeout(settling); settling = setTimeout(settle, 400); buttons(); }
function settle() {
  clearTimeout(settling);
  const now = snapshot(); if (now === App.last) return;
  App.past.push(App.last); App.past.splice(0, App.past.length - 100); App.future = []; App.last = now; buttons(); save();
}
function restore(text) { Object.assign(App, JSON.parse(text)); App.last = text; refresh(); save(); }
function undo() { settle(); if (App.past.length) { App.future.push(App.last); restore(App.past.pop()); } }
function redo() { settle(); if (App.future.length) { App.past.push(App.last); restore(App.future.pop()); } }
const draftOf = () => JSON.stringify({ list: List(), seen: Tutorial.seen });
function save() { clearTimeout(saving); saving = setTimeout(() => easytp.save(draftOf()), 800); }
const buttons = () => { $("undo").disabled = !App.past.length && snapshot() === App.last; $("redo").disabled = !App.future.length; };
const notice = (text, time = 6000) => { $("notice").textContent = text; clearTimeout(notice.timer); notice.timer = setTimeout(() => { $("notice").textContent = ""; }, time); };
const COLORS = ["#e4573d", "#2673c8", "#d99a12", "#1f9d6b", "#8e5bc0", "#d0568f", "#008592"];
const colorOf = i => COLORS[i % COLORS.length];

// ---------- um passo, em campos ----------
/** "type Email = ana" → { verb: "type", a: "Email", b: "ana" } */
function split(step) {
  const p = Grammar.parse(step), [, verb = "see", rest = ""] = /^(\S+)\s*([\s\S]*)$/.exec(step) ?? [];
  if (!Object.hasOwn(Grammar.VERBS, verb)) return { verb: "see", a: step, b: "" };
  if (verb === "drag") { if (p.by) return { verb, a: rest.replace(/\s+by\s+-?\d+\s+-?\d+$/, ""), b: p.by.join(" ") }; const [a, b = ""] = rest.split(" -> "); return { verb, a, b }; }
  if (hasTwo(verb) && p.value !== undefined && p.target) { let quoted = false; for (let i = 0; i < rest.length; i++) { if (rest[i] === '"') quoted = !quoted; if (!quoted && rest.startsWith(" = ", i)) return { verb, a: rest.slice(0, i).trim(), b: rest.slice(i + 3) }; } return { verb, a: rest.replace(/\s*=\s*$/, ""), b: "" }; }
  return { verb, a: rest.replace(/\s=\s*$/, ""), b: "" };
}
const hasTwo = verb => { const { needs, may } = Grammar.VERBS[verb]; return needs.length > 1 || may === "value"; };
const hasOne = verb => Grammar.VERBS[verb].needs.length > 0 || Boolean(Grammar.VERBS[verb].may);
function join({ verb, a = "", b = "" }) {
  a = a.trim(); if (!hasOne(verb)) return verb;
  if (hasTwo(verb) && a.includes(" = ") && !a.startsWith('"')) a = `"${a}"`;
  if (verb === "drag") return /^-?\d+ -?\d+$/.test(b.trim()) ? `drag ${a} by ${b.trim()}` : `drag ${a} -> ${b.trim()}`;
  return `${verb} ${a}${hasTwo(verb) && (b || verb !== "see") ? ` = ${b}` : ""}`.trim();
}
