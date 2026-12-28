# Testes: guia para quem escreve sem abrir a interface

Junta testes a um site que já existe. Escreves uma lista curta, e as respostas vêm em poucas linhas. **Não é preciso ler o código da ferramenta.**

```bash
node tests.mjs new PASTA                # junta web-tests/ e o GitHub Actions ao projeto
node tests.mjs new tests.json PASTA     # o mesmo, já com a tua lista
cd PASTA && node web-tests/run.mjs      # corre. Sem testes escritos, já confirma as páginas todas
node tests.mjs update PASTA             # versão nova do motor, sem mexer no tests.json
```

Depois lê só o `web-tests/AGENTS.md` do projeto: tem os passos todos numa tabela.

## O caminho mais curto

1. `new PASTA` e `node web-tests/run.mjs`. Corrige o que aparecer.
2. `node web-tests/run.mjs look` diz o que há em todas as páginas. Escreve com isso as regras do site, em `web-tests/tests.json`.
3. Corre outra vez. Só repete o que mudou. Depois `run.mjs prove` estraga o site de propósito e diz o que os testes não notam. Antes de publicar, `run.mjs all`.
4. Depois do push, `run.mjs ci`.

## Sem juntar nada a um projeto

```bash
node tests.mjs ci PASTA                 # espera pelo GitHub Actions do último commit e diz só o que falhou
comando 2>&1 | node tests.mjs short     # encurta qualquer registo: testes, compilações, servidores
```

## tests.json

```json
{
  "speak": "pt",
  "site": { "folder": "public" },
  "tests": [
    { "name": "Pedir", "do": ["click Pedir", "type Email = ana@x.pt", "click Enviar", "see Obrigado"] },
    { "name": "Menu no telemóvel", "do": ["phone", "click Menu", "click Sobre", "address /sobre.html"] }
  ]
}
```

O mesmo teste em várias páginas, línguas ou contas escreve-se uma vez só, com `each`: `{ "name": "Menu em {}", "each": ["/", "/en/"], "do": ["phone", "open {}", "click Menu", "see #nav"] }`. Numa tabela, cada linha é `{ "livro": "Mapas", "total": 60 }` e usa-se `{livro}`.

Tudo é opcional. `site` descobre-se sozinho; também pode ser `{"build": "npm run build", "folder": "dist"}`, `{"start": "npm run dev", "url": "http://localhost:5173"}` ou `{"url": "https://..."}`, e `base` é o caminho no GitHub Pages, como `/projeto/`. `browsers` escolhe entre chromium, firefox e webkit. `check` escolhe as verificações: links, errors, pictures, phone, contrast, words, names, buttons. `pages` junta páginas a que nenhuma ligação leva, `skip` salta páginas, `ignore` cala mensagens. `language` é a língua do browser, e `motion: true` liga as animações, que estão desligadas para os testes não falharem ao acaso.
