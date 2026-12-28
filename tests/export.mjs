// Exporta pelo site da ferramenta e confirma o que vem no .zip. Corre dentro de web-tests/ (ver own.sh).
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { chromium } from "playwright";
import { open } from "./engine/serve.mjs";

const at = process.env.PLAYWRIGHT_BROWSERS_PATH, own = at && process.env.CHROMIUM, site = await open({ folder: "." }, path.resolve(process.argv[2]), p => p), browser = await chromium.launch(own ? { executablePath: own } : {}), page = await (await browser.newContext({ locale: "pt-PT", reducedMotion: "reduce" })).newPage();
await page.addInitScript(() => { delete window.showDirectoryPicker; }); await page.goto(site.url);
for (let i = 0; i < 4; i++) { await page.locator(".tutorial .card").click(); await page.waitForTimeout(500); }
await page.getByRole("button", { name: "Exportar" }).click(); await page.getByLabel("Nome do projeto").fill("os testes");
const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Descarregar .zip" }).click()]), home = mkdtempSync(path.join(tmpdir(), "zip-")), zip = path.join(home, "x.zip");
await download.saveAs(zip); await browser.close(); site.close();
execFileSync("python3", ["-c", "import sys, zipfile; z = zipfile.ZipFile(sys.argv[1]); assert z.testzip() is None; z.extractall(sys.argv[2])", zip, home]);
const files = readdirSync(path.join(home, "os testes"), { recursive: true });
for (const f of ["web-tests/run.mjs", "web-tests/tests.json", "web-tests/README.md", "web-tests/AGENTS.md", "web-tests/engine/grammar.js", ".github/workflows/web-tests.yml"]) assert.ok(files.includes(path.normalize(f)), f);
assert.equal(JSON.parse(readFileSync(path.join(home, "os testes/web-tests/tests.json"), "utf8")).tests.length, 2);
console.log("OK exportar");
