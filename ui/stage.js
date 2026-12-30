"use strict";
// Um site a fingir, feito só com o que os passos dizem. Mostra o que o teste vai fazer, antes de o correr a sério.
const Stage = (() => {
  let run = 0;
  const calm = matchMedia("(prefers-reduced-motion: reduce)"), sleep = ms => new Promise(r => setTimeout(r, calm.matches ? ms / 3 : ms));
  const plain = a => a.replace(/^"(.*)"$/, "$1").replace(/\s+\(\d+\)$/, "").replace(/\s+in\s+[#.[]\S*$/, "");
  function build(test) {
    const page = el("div", { className: "mock-page" }, el("div", { className: "mock-top" }, el("i"), el("i"), el("i"), el("i")), el("div", { className: "mock-hero" }, el("i"), el("i"))), pointer = el("i", { className: "mock-hand" }), address = el("span", {}, "/"), box = el("div", { className: "mock", "aria-hidden": "true" }, el("div", { className: "mock-bar" }, address), page, pointer), things = new Map();
    const thing = (name, kind) => { const key = `${kind} ${name}`; if (!things.has(key)) { const node = kind === "field" ? el("label", { className: "mock-field" }, el("b", {}, name), el("span", {})) : kind === "text" ? el("p", { className: "mock-text" }, name) : el("span", { className: "mock-button" }, name); things.set(key, node); page.append(node); } return things.get(key); };
    let early = true; // o que se confirma antes de mexer em alguma coisa já lá está
    for (const step of test.do) { const { verb, a, b } = split(step), name = plain(a); if (!name) continue; const group = Grammar.VERBS[verb].group; if (["type", "choose", "upload"].includes(verb)) thing(name, "field"); else if (group === "do" && !["press", "hold"].includes(verb)) { thing(name, "button"); if (verb === "drag" && b && !/^-?\d/.test(b)) thing(plain(b), "button"); } else if (["see", "gone"].includes(verb)) { const t = thing(name, "text"); if (!t.dataset.first) { t.dataset.first = verb; if (verb === "see" && !early) t.classList.add("later"); } } if (["click", "press", "choose", "upload", "drag"].includes(verb)) early = false; }
    return { box, page, pointer, address, thing };
  }
  /** Passa pelos passos um a um. stop(i, estado) pinta a estação. */
  async function play(host, test, mark) {
    const mine = ++run, s = build(test); host.replaceChildren(s.box); test.do.forEach((_, i) => mark(i, ""));
    const reach = async node => { node.scrollIntoView({ block: "nearest" }); const r = node.getBoundingClientRect(), o = s.box.getBoundingClientRect(); s.pointer.style.translate = `${r.left - o.left + Math.min(r.width / 2, 60)}px ${r.top - o.top + r.height / 2}px`; await sleep(420); };
    await sleep(350);
    for (const [i, step] of test.do.entries()) {
      if (mine !== run) return; const { verb, a, b } = split(step), name = plain(a); mark(i, "now");
      if (verb === "open" || verb === "address") { s.address.textContent = name; await sleep(400); }
      else if (["type", "choose", "upload"].includes(verb)) { const f = s.thing(name, "field"); await reach(f); const into = f.lastChild; into.textContent = ""; for (const c of b.slice(0, 40)) { if (mine !== run) return; into.textContent += c; await sleep(28); } }
      else if (Grammar.VERBS[verb].group === "do" && !["press", "hold"].includes(verb) && name) { const t = s.thing(name, "button"); await reach(t); if (verb === "drag") { const go = /^(-?\d+) (-?\d+)$/.exec(b.trim()); if (go) t.style.translate = `${Math.max(-90, Math.min(90, +go[1]))}px ${Math.max(-60, Math.min(60, +go[2]))}px`; else if (b) { const to = s.thing(plain(b), "button").getBoundingClientRect(), from = t.getBoundingClientRect(); t.style.translate = `${to.left - from.left}px ${to.top - from.top}px`; } } t.classList.add("hit"); await sleep(260); t.classList.remove("hit"); }
      else if (["see", "count", "list", "on", "off"].includes(verb)) { const t = s.thing(name, "text"); t.classList.remove("later"); if (b) t.textContent = `${name}: ${b}`; t.classList.add("found"); t.scrollIntoView({ block: "nearest" }); await sleep(420); }
      else if (verb === "gone") { s.thing(name, "text").classList.add("later"); await sleep(350); }
      else if (["phone", "computer"].includes(verb)) { s.box.classList.toggle("small", verb === "phone"); await sleep(450); }
      else if (["dark", "light"].includes(verb)) { s.box.classList.toggle("night", verb === "dark"); await sleep(400); }
      else await sleep(300);
      if (mine !== run) return; mark(i, "done");
    }
    s.box.classList.add("over");
  }
  const still = (host, test) => { run++; host.replaceChildren(build(test).box); };
  return { play, still };
})();
