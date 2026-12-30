# Testes

Uma ferramenta para o [Easy Templates](https://github.com/goncalo-floro/easy_templates) que testa o teu site sozinha. Dizes o que tem de funcionar numa lista curta, e ela diz em poucas linhas o que falhou. Serve para pessoas, e para uma IA gastar menos.

### [▶ Abrir os Testes](https://goncalo-floro.github.io/easytp-tests/) · [Instalar no Claude](https://claude.ai/customize/plugins/id/9c4d181d-244e-4f7d-9ed6-ecfb9067162c%40anthropic-plugin-directory?via=directory)

![Cada teste é uma linha, e cada passo uma estação](demo/interface.png)

## O que traz

- **Testes sem programar:** "carregar em Jogar, tem de se ver Nível 1". Vês os passos num site a fingir antes de os levares.
- **Todas as páginas confirmadas, sem escreveres nada:** ligações partidas, erros, imagens, telemóvel, contraste no claro e no escuro, textos por preencher, por traduzir ou noutra língua, botões que não fazem nada, menus que não abrem ou não fecham.
- **Respostas curtas:** o passo que falhou, o que se viu, o mais parecido, e um recorte da imagem.
- **Diz se os teus testes são fracos:** `prove` estraga o site de propósito, uma coisa de cada vez, e mostra os estragos em que nenhum teste reparou.
- **Só o que mudou:** o resto não se repete.
- **Falhou a sério, ou só às vezes?** Repete sozinho e diz qual é.
- **GitHub já ligado:** a cada push, no Chrome, no Firefox e no motor do Safari.

Uma falha lê-se assim:

```
FALHOU Jogar, passo 2: see Nível 1
  não encontro “Nível 1”. Parecido: “Nível 2”
  imagem: web-tests/.results/shots/jogar-chromium.jpg
PÁGINA /precos.html: no telemóvel, table.precos sai 120 px para fora
NÃO ESTÁ BEM: 4/5 testes, 6 páginas, chromium, 8 s
```

## Usar

```bash
easytp install tests
easytp tests                     # abre a interface
easytp help tests                     # os comandos todos
```

Ou sem a app, na pasta do teu projeto:

```bash
npx github:goncalo-floro/easytp-tests new .
node web-tests/run.mjs
```

## Para uma IA

O [GUIDE.md](GUIDE.md) chega para juntar e escrever testes. Medido em letras, no mesmo trabalho:

| | Da forma habitual | Com isto |
|---|---|---|
| Perceber uma falha no GitHub | 2851 | 992 |
| Saber o que há numa página | 2062 | 503 |
| Escrever dois testes | 894 | 258 |

Ler o guia do projeto custa umas 1900 letras, uma vez.

<details>
<summary>Para quem mexe na ferramenta</summary>

`ui/grammar.js` tem os passos que há, e é copiado para o projeto por `node making/build.mjs`. `node tests/engine.mjs` confirma o motor num site bom e num com erros de propósito, e `sh tests/own.sh` testa a interface com a própria ferramenta. `node making/lang.mjs` confirma as traduções.

</details>
