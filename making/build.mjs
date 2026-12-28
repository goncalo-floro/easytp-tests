// Copia para o projeto o que é igual na interface. Uso: node making/build.mjs
import { cpSync, writeFileSync } from "node:fs";
import "../ui/export.js";
cpSync(new URL("../ui/grammar.js", import.meta.url), new URL("../bases/web/web-tests/engine/grammar.js", import.meta.url));
// para quem cria o projeto sem interface: um teste de exemplo
for (const [name, text] of Object.entries(Export.files({ tests: [{ name: "Abrir", do: ["open /", "see h1"] }] }, pt => pt))) writeFileSync(new URL(`../bases/web/${name}`, import.meta.url), text);
