// O que corre dentro da página: encontrar coisas pelo nome que se vê, e dizer o que está mal.
export function look() {
  if (globalThis.__look) return;
  const clean = t => (t ?? "").replace(/[\s\u00a0]+/g, " ").trim(), low = t => clean(t).toLowerCase();
  const seen = e => { if (!e.isConnected) return false; const r = e.getBoundingClientRect(); return (r.width > 0 && r.height > 0 || getComputedStyle(e).display === "contents") && (e.checkVisibility ? e.checkVisibility({ opacityProperty: true, visibilityProperty: true, contentVisibilityAuto: true }) : getComputedStyle(e).visibility !== "hidden"); };
  const all = (css, root = document) => { const out = [...root.querySelectorAll(css)]; for (const e of root.querySelectorAll("*")) if (e.shadowRoot) out.push(...all(css, e.shadowRoot)); return out; };
  const byId = (ids, e) => clean(ids.split(/\s+/).map(id => e.getRootNode().getElementById?.(id)?.textContent ?? "").join(" "));
  const words = e => clean(e.innerText ?? e.textContent) || clean([...e.querySelectorAll("img[alt], svg title, [aria-label]")].map(x => x.alt || x.getAttribute("aria-label") || x.textContent).join(" "));
  const labels = e => clean([...(e.labels ?? [])].map(l => { const copy = l.cloneNode(true); copy.querySelectorAll("input, select, textarea, option").forEach(x => x.remove()); return copy.textContent; }).join(" "));
  const FIELD = "input:not([type=hidden]):not([type=submit]):not([type=button]):not([type=reset]):not([type=image]), select, textarea, [contenteditable]:not([contenteditable=false]), [role=textbox], [role=combobox], [role=slider]";
  const CLICK = "a[href], button, summary, input[type=submit], input[type=button], input[type=reset], input[type=image], input[type=checkbox], input[type=radio], label, [role=button], [role=link], [role=tab], [role=menuitem], [role=option], [role=switch], [role=checkbox], [role=radio], [onclick]";
  /** Os nomes que uma pessoa daria a isto. */
  const names = e => {
    const list = [e.getAttribute("aria-labelledby") ? byId(e.getAttribute("aria-labelledby"), e) : "", e.getAttribute("aria-label")];
    if (e.matches(FIELD)) list.push(labels(e), e.placeholder, e.getAttribute("title"), e.name);
    else list.push(e.matches("input") ? e.value || e.alt : words(e), e.getAttribute("title"));
    return [...new Set(list.map(clean).filter(Boolean))];
  };
  const letter = c => c !== undefined && /[\p{L}\p{N}]/u.test(c);
  /** Se o texto está lá como palavra inteira: "Nível 1" não é "Nível 10". */
  const holds = (whole, part) => { for (let i = whole.indexOf(part); i >= 0; i = whole.indexOf(part, i + 1)) if (!(letter(part[0]) && letter(whole[i - 1])) && !(letter(part.at(-1)) && letter(whole[i + part.length]))) return true; return false; };
  const alike = (a, b) => { const pairs = t => { const s = new Map(); for (let i = 0; i < t.length - 1; i++) { const p = t.slice(i, i + 2); s.set(p, (s.get(p) ?? 0) + 1); } return s; }, x = pairs(low(a)), y = pairs(low(b)); let same = 0, total = 0; for (const [p, n] of x) { same += Math.min(n, y.get(p) ?? 0); total += n; } for (const n of y.values()) total += n; return total ? 2 * same / total : 0; };
  const roots = scope => scope ? all(scope) : [document];
  const texts = root => { // os elementos mais pequenos que têm texto próprio
    const out = [];
    for (const e of all("*", root)) if (!/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|HEAD|TITLE)$/.test(e.tagName) && [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim())) out.push(e);
    return out;
  };
  /** Procura { text, css, exact, scope }. kind: see, click ou field. Devolve { shown, hidden }. */
  function find(what, kind) {
    const pool = [], push = e => { if (!pool.includes(e)) pool.push(e); };
    for (const root of roots(what.scope)) {
      if (what.css) all(what.css, root).forEach(push);
      else {
        const wanted = low(what.text), rank = [[], [], []];
        if (kind !== "see") for (const e of all(kind === "field" ? FIELD : CLICK, root)) { const mine = names(e).map(low); if (mine.includes(wanted)) rank[0].push(e); else if (!what.exact && mine.some(n => holds(n, wanted))) rank[1].push(e); }
        const best = l => l.filter(seen).length ? l : [];
        let use = best(rank[0]).length ? rank[0] : best(rank[1]).length ? rank[1] : [];
        if (!use.length && kind !== "field") {
          for (const e of all("*", root)) { if (/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|HEAD|TITLE|HTML|OPTION)$/.test(e.tagName)) continue; const t = low(e.matches("input:not([type=password], [type=hidden], [type=checkbox], [type=radio]), textarea") ? e.value : e.matches("select") ? e.selectedOptions[0]?.textContent : e.innerText ?? ""); if (t && (what.exact ? t === wanted : holds(t, wanted))) rank[2].push(e); }
          const got = new Set(rank[2]); use = rank[2].filter(e => ![...e.children].some(c => got.has(c))); // só o mais de dentro
        }
        (use.length ? use : [...rank[0], ...rank[1]]).forEach(push);
      }
    }
    return { shown: pool.filter(seen), hidden: pool.filter(e => !seen(e)) };
  }
  /** O que há na página mais parecido com o que se procurava. */
  function near(what, kind) {
    const list = new Set();
    for (const root of roots(what.scope).length ? roots(what.scope) : [document]) {
      if (what.css) { for (const e of all("[id], [class]", root)) if (seen(e)) { if (e.id) list.add(`#${e.id}`); for (const c of e.classList) list.add(`.${c}`); } }
      else for (const e of kind === "see" ? texts(root) : all(kind === "field" ? FIELD : CLICK, root)) if (seen(e)) for (const t of kind === "see" ? [clean(e.innerText ?? e.textContent)] : names(e).slice(0, 1)) if (t) list.add(t.length > 70 ? t.slice(0, 69) + "…" : t);
    }
    const scored = [...list].map(t => [alike(t, what.text), t]).sort((a, b) => b[0] - a[0]), close = scored.filter(s => s[0] > .3).slice(0, 3);
    return { close: close.length > 0, list: (close.length ? close : [...list].slice(0, 6).map(t => [0, t])).map(s => s[1]) };
  }
  const value = e => e.matches("input[type=checkbox], input[type=radio]") ? String(e.checked) : e.matches("select") ? clean(e.selectedOptions[0]?.textContent) : e.matches("input, textarea") ? e.value : clean(e.innerText ?? e.textContent);
  const tag = e => { const t = e.tagName.toLowerCase(), c = [...e.classList].slice(0, 2).map(x => `.${x}`).join(""), w = clean(e.innerText ?? "").slice(0, 32); return `${e.id ? `#${e.id}` : t + c}${w ? ` “${w}”` : ""}`; };

  // ---------- o que se vê em qualquer página ----------
  const canvas = document.createElement("canvas").getContext("2d", { willReadFrequently: true }), known = new Map(); canvas.canvas.width = canvas.canvas.height = 1;
  const rgba = c => { if (!known.has(c)) { canvas.clearRect(0, 0, 1, 1); canvas.fillStyle = "#000"; canvas.fillStyle = c; canvas.fillRect(0, 0, 1, 1); const d = canvas.getImageData(0, 0, 1, 1).data; known.set(c, [d[0], d[1], d[2], d[3] / 255]); } return known.get(c); };
  const over = (a, b) => { const k = a[3] + b[3] * (1 - a[3]); return k ? [0, 1, 2].map(i => (a[i] * a[3] + b[i] * b[3] * (1 - a[3])) / k).concat(k) : [0, 0, 0, 0]; };
  const light = c => { const [r, g, b] = c.map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
  /** Textos que mal se leem. Só conta quando se sabe de certeza a cor que está por trás. */
  function contrast() {
    const out = [], paper = matchMedia("(prefers-color-scheme: dark)").matches && /dark/.test(getComputedStyle(document.documentElement).colorScheme) ? [18, 18, 18, 1] : [255, 255, 255, 1];
    const busy = all("img, video, canvas, iframe, svg").filter(seen).map(e => [e, e.getBoundingClientRect()]).filter(([, r]) => r.width > 60 && r.height > 40);
    for (const e of texts(document)) {
      if (!seen(e) || e.closest("[aria-hidden=true], :disabled, svg, option")) continue;
      const s = getComputedStyle(e), r = e.getBoundingClientRect(); let back = [0, 0, 0, 0], sure = s.backgroundClip !== "text" && s.webkitTextFillColor === s.color;
      for (let p = e; p && sure; p = p.parentElement ?? p.getRootNode().host) { const c = getComputedStyle(p); if (c.backgroundImage !== "none" || +c.opacity < 1 || c.mixBlendMode !== "normal" || c.filter !== "none") sure = false; back = over(back, rgba(c.backgroundColor)); if (back[3] > .99) break; if (/absolute|fixed|sticky/.test(c.position) || ["::before", "::after"].some(x => getComputedStyle(p, x).position === "absolute" && getComputedStyle(p, x).content !== "none")) sure = false; }
      if (!sure || busy.some(([b, q]) => !b.contains(e) && !e.contains(b) && q.left < r.right && q.right > r.left && q.top < r.bottom && q.bottom > r.top)) continue;
      const under = over(back, paper), ink = over(rgba(s.color), under), a = light(ink), b = light(under), n = (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
      if (n < 3) out.push({ code: "contrast", what: tag(e), n: n.toFixed(1) });
    }
    return out;
  }
  /** O que sai para fora do ecrã num telemóvel. */
  function wide() {
    const room = document.documentElement.clientWidth, full = document.scrollingElement.scrollWidth, slides = e => { for (let p = e; p && p !== document.body && p !== document.documentElement; p = p.parentElement) if (/auto|scroll|hidden|clip/.test(getComputedStyle(p).overflowX)) return p !== e || true; return false; };
    if (full <= room + 1) return [];
    const guilty = all("body *").filter(e => seen(e) && e.getBoundingClientRect().right > room + 1 && !slides(e)).sort((a, b) => b.getBoundingClientRect().right - a.getBoundingClientRect().right);
    const one = guilty.find(e => !guilty.some(o => o !== e && e.contains(o))) ?? guilty[0];
    return [{ code: "wide", what: one ? tag(one) : "body", n: full - room }];
  }
  function read(checks) {
    const out = [], add = (code, what, more = {}) => out.push({ code, what, ...more }), on = c => checks.includes(c);
    if (on("pictures")) for (const i of all("img")) if (i.complete && i.currentSrc && !i.naturalWidth) add("picture", i.getAttribute("src"));
    if (on("names")) {
      if (!clean(document.title)) add("title", ""); if (!document.documentElement.lang) add("lang", "");
      for (const i of all("img:not([alt])")) if (seen(i) && !i.closest("[aria-hidden=true]") && !/^(none|presentation)$/.test(i.getAttribute("role"))) add("alt", i.getAttribute("src")?.slice(0, 80) ?? "img");
      for (const e of all("a[href], button, [role=button]")) if (seen(e) && !names(e).length) add("name", tag(e));
      for (const e of all(FIELD)) if (seen(e) && !names(e).some(n => n !== e.name)) add("label", e.name ? `[name=${e.name}]` : tag(e));
    }
    const lines = texts(document).filter(e => seen(e) && !e.closest("code, pre, kbd, samp, textarea, [translate=no]")).map(e => clean(e.innerText));
    if (on("words")) for (const t of new Set(lines)) { const m = /\{\{.*?\}\}|\[object Object\]|lorem ipsum/i.exec(t) ?? /(?:^|[\s:(])(undefined|NaN)(?=$|[\s.,;:!?)%€$])/.exec(t); if (m) add("left", t.slice(Math.max(0, m.index - 20), m.index + 50)); }
    const links = all("a[href], area[href]").map(a => ({ url: a.href, text: clean(names(a)[0] ?? "").slice(0, 40) })).filter(l => /^https?:/.test(l.url));
    return { found: out, links, ids: [...all("[id]").map(e => e.id), ...all("a[name]").map(e => e.name)], lang: document.documentElement.lang.toLowerCase(), others: all("link[rel=alternate][hreflang]").map(l => l.href), lines: [...new Set(lines)].filter(t => t.length > 24 && t.split(" ").length > 4 && t.length < 400).slice(0, 200) };
  }
  globalThis.__look = { find, near, value, names, tag, seen, read, wide, contrast, clean };
}
