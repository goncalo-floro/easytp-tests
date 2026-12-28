"use strict";
// O que se escreve no projeto a partir da lista: o tests.json e o README.
globalThis.Export = (() => {
  /** Escreve a lista com um teste por linha, para ser curta de ler e de mudar. */
  function text(list) {
    const { tests = [], ...rest } = list, head = Object.entries(rest).filter(([, v]) => v !== undefined && !(Array.isArray(v) && !v.length)).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`);
    return `{\n${[...head, tests.length ? `  "tests": [\n${tests.map(t => `    ${JSON.stringify(t)}`).join(",\n")}\n  ]` : `  "tests": []`].join(",\n")}\n}\n`;
  }
  const readme = say => say(`# Testes do site

Põe a pasta \`web-tests\` e a pasta \`.github\` dentro da pasta do teu projeto.

- **Sem fazer nada:** a cada push, o GitHub abre o site no Chrome, no Firefox e no motor do Safari, e diz na página **Actions** o que falhou, com imagens.
- **No teu computador:** com o [Node](https://nodejs.org) instalado, \`node web-tests/run.mjs\`. Na primeira vez instala o que precisa.
- **Com uma IA:** diz-lhe para ler o \`web-tests/AGENTS.md\`. Escreve os testes em poucas linhas, e gasta pouco a ler as respostas.

Os testes estão em \`web-tests/tests.json\`. Também podes abrir esse ficheiro outra vez na ferramenta.

## Onde está o site

Descobre-se sozinho: \`npm run build\`, se existir, ou a pasta que tem o \`index.html\`. Se não der, diz em \`tests.json\`:

| \`"site"\` | |
|---|---|
| \`{ "folder": "public" }\` | uma pasta |
| \`{ "build": "npm run build", "folder": "dist" }\` | uma pasta que se faz com um comando |
| \`{ "start": "npm run dev", "url": "http://localhost:5173" }\` | um programa que fica a correr |
| \`{ "url": "https://exemplo.pt" }\` | um site que já está na internet |
`, `# Site tests

Put the \`web-tests\` folder and the \`.github\` folder inside your project's folder.

- **Without doing anything:** on every push, GitHub opens the site in Chrome, Firefox and Safari's engine, and says on the **Actions** page what failed, with pictures.
- **On your computer:** with [Node](https://nodejs.org) installed, \`node web-tests/run.mjs\`. The first time, it installs what it needs.
- **With an AI:** tell it to read \`web-tests/AGENTS.md\`. It writes tests in a few lines, and spends little reading the answers.

The tests are in \`web-tests/tests.json\`. You can also open that file again in the tool.

## Where the site is

It finds out by itself: \`npm run build\`, if there is one, or the folder with the \`index.html\`. If it can't, say it in \`tests.json\`:

| \`"site"\` | |
|---|---|
| \`{ "folder": "public" }\` | a folder |
| \`{ "build": "npm run build", "folder": "dist" }\` | a folder made by a command |
| \`{ "start": "npm run dev", "url": "http://localhost:5173" }\` | a program that keeps running |
| \`{ "url": "https://example.com" }\` | a site that is already online |
`);
  const files = (list, say) => ({ "web-tests/tests.json": text(list), "web-tests/README.md": readme(say) });
  return { text, files };
})();
