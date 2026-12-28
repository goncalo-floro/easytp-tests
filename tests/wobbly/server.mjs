import { createServer } from "node:http";
let asked = 0;
createServer((q, a) => {
  if (q.url === "/flaky") return a.end(++asked === 1 ? "ainda não" : "pronto");
  a.setHeader("content-type", "text/html; charset=utf-8"); a.end(`<!DOCTYPE html><html lang="pt"><title>x</title><h1>x</h1><button onclick="fetch('/flaky').then(r => r.text()).then(t => p.textContent = t)">Ver</button><p id="p"></p></html>`);
}).listen(4871);
