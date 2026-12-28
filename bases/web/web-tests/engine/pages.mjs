// O que se confirma em qualquer página, sem escrever testes: anda pelo site todo a partir do início.
import { context } from "./steps.mjs";

const strip = u => u.split("#")[0], MOST = 60;
/** Visita uma página. Devolve o que está mal e para onde aponta. */
async function visit(browser, at, { url, options, checks }) {
  const ctx = await context(browser, options), page = await ctx.newPage(), found = [], urls = new Set(), add = (code, what, more = {}) => { if (!found.some(f => f.code === code && f.what === what)) found.push({ code, what, ...more }); };
  const errors = checks.includes("errors");
  page.on("dialog", d => d.accept().catch(() => {}));
  if (errors) page.on("pageerror", e => add("error", String(e.message ?? e).split("\n")[0].slice(0, 160)));
  page.on("console", m => { if (errors && m.type() === "error" && !/Failed to load resource|status of \d+/.test(m.text())) add("console", m.text().split("\n")[0].slice(0, 160)); });
  const lost = new Set(); // imagens de outros sites: só contam se responderam que não há
  page.on("response", r => { const u = r.url(); if (!u.startsWith(url) && r.status() >= 400) lost.add(u); if (!u.startsWith(url) || r.request().method() !== "GET") return; urls.add(strip(u.slice(url.length))); if (errors && r.status() >= 400 && r.request().resourceType() !== "document" && !/favicon\.ico$/.test(u)) add("file", u.slice(url.length - 1), { n: r.status() }); });
  try {
    const answer = await page.goto(url + at.slice(1), { waitUntil: "load", timeout: 30000 });
    if (answer && answer.status() >= 400) return { found: [{ code: "gone", what: at, n: answer.status() }], links: [], ids: [], lines: [], others: [], urls: [...urls] };
    await page.waitForLoadState("networkidle", { timeout: 3000 }).catch(() => {});
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight && y < 20000; y += innerHeight) { scrollTo(0, y); await new Promise(r => setTimeout(r, 25)); } scrollTo(0, 0); }); // as imagens que só carregam quando se chega lá
    await page.waitForFunction(() => [...document.images].every(i => i.complete || i.loading === "lazy"), null, { timeout: 4000 }).catch(() => {});
    const got = await page.evaluate(c => __look.read(c), checks); got.found.filter(f => f.code !== "picture" || !/^https?:/.test(f.what) || f.what.startsWith(url) || lost.has(f.what)).forEach(f => add(f.code, f.what, f));
    if (checks.includes("contrast")) for (const mode of ["light", "dark"]) { await page.emulateMedia({ colorScheme: mode }); await page.waitForTimeout(60); for (const f of await page.evaluate(() => __look.contrast())) add(f.code, f.what, { ...f, mode }); }
    if (checks.includes("phone")) { await page.emulateMedia({ colorScheme: "light" }); await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(80); (await page.evaluate(() => __look.wide())).forEach(f => add(f.code, f.what, f)); }
    const home = u => u.startsWith(url) ? `~${u.slice(url.length)}` : `${u}/` === url ? "~" : u;
    return { ...got, found: found.filter(f => f.code !== "picture" || !found.some(o => o.code === "file" && o.what.endsWith(f.what.replace(/^[./]+/, "")))), links: got.links.map(l => ({ ...l, url: home(l.url) })), others: got.others.map(home), urls: [...urls] };
  } catch (e) { return { found: [...found, { code: "error", what: e.message.split("\n")[0].slice(0, 160) }], links: [], ids: [], lines: [], others: [], urls: [...urls] }; }
  finally { await ctx.close().catch(() => {}); }
}
/** Todas as páginas. remember(at) dá o resultado guardado, se nada mudou; keep(at, resultado) guarda-o. */
export async function crawl(browser, o) {
  const { url, list, checks, remember, keep, workers, status } = o, pages = new Map(), queue = [], skip = (list.skip ?? []).map(s => new RegExp(`^${s.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*")}$`)), started = new Set();
  const want = at => { at = at.split("?")[0].replace(/\/index\.html$/, "/"); if (started.has(at) || started.size >= MOST || skip.some(s => s.test(at))) return; started.add(at); queue.push(at); };
  const local = u => u.startsWith("~") ? `/${strip(u.slice(1))}`.replace(/\/index\.html(?=$|\?)/, "/") : null, // ~ é o endereço do site, que muda de cada vez
     page = at => /(\/|\.html?|\/[^./]*)$/.test(at.split("?")[0]);
  want("/"); (list.pages ?? []).forEach(p => want(p.startsWith("/") ? p : `/${p}`));
  let busy = 0, old = 0;
  await new Promise((done, fail) => { const next = () => { if (!queue.length && !busy) return done(); while (queue.length && busy < workers) { const at = queue.shift(); busy++; (async () => {
    let got = await remember(at); if (got) old++; else { got = await visit(browser, at, o); await keep(at, got); }
    pages.set(at, got); for (const l of [...got.links.map(l => l.url), ...got.others]) { const to = local(l); if (to && page(to)) want(to); }
  })().then(() => { busy--; next(); }, fail); } }; next(); });
  const problems = [];
  for (const [at, got] of pages) for (const f of got.found) problems.push({ ...f, at });
  if (checks.includes("links")) for (const [at, got] of pages) for (const l of got.links) {
    const to = local(l.url); if (!to) continue;
    const id = decodeURIComponent(l.url.split("#")[1] ?? ""), there = pages.get(to.split("?")[0]);
    if (there ? there.found.some(f => f.code === "gone") : (await status(to.slice(1))) >= 400) problems.push({ code: "link", what: to, text: l.text, at });
    else if (id && id !== "top" && there && !/[=/!:]/.test(id) && !there.ids.includes(id)) problems.push({ code: "anchor", what: `${to}#${id}`, text: l.text, at });
  }
  if (checks.includes("words")) for (const [at, got] of pages) for (const other of got.others) { // a mesma frase em duas línguas
    const to = local(other), there = to && pages.get(to); if (!there || !there.lang || there.lang.split("-")[0] === got.lang.split("-")[0] || at > to) continue;
    for (const t of got.lines.filter(t => there.lines.includes(t)).slice(0, 5)) problems.push({ code: "same", what: t.slice(0, 80), at, to });
  }
  const missing = problems.filter(p => p.code !== "gone" || !problems.some(q => q.code === "link" && q.what === p.at)); // já se disse na ligação
  return { count: [...pages.values()].filter(p => !p.found.some(f => f.code === "gone")).length, old, full: started.size >= MOST, problems: missing };
}
