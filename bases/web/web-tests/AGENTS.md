# Testes deste site

`tests.json` é a única coisa que se escreve aqui. **Não leias `engine/` nem `run.mjs`.**

```bash
node web-tests/run.mjs           # só o que mudou. OK, ou uma linha por problema
node web-tests/run.mjs look /    # títulos, botões e campos de uma página: usa isto em vez de abrir o HTML
node web-tests/run.mjs ci        # depois de um push: espera e diz só o que falhou
npm test 2>&1 | node web-tests/run.mjs short   # encurta a saída de outro comando qualquer
```

Uma falha já diz o passo, o que se viu e o mais parecido. Só abre a imagem indicada se isso não chegar. `ÀS VEZES FALHA` quer dizer que passou ao repetir: não pára nada, mas há alguma coisa que demora.

## Escrever um teste

```json
{ "name": "Pedir", "do": ["click Pedir", "type Email = ana@x.pt", "click Enviar", "see Obrigado"] }
```

O mesmo em várias páginas ou línguas escreve-se **uma vez só**, com `each`:

```json
{ "name": "Menu em {}", "each": ["/", "/sobre.html", "/en/"], "do": ["phone", "open {}", "click Menu", "see #nav"] },
{ "name": "Total {q} × {livro}", "each": [{ "livro": "Mapas", "q": 1, "total": 19 }, { "livro": "Mapas", "q": 4, "total": 60 }], "do": ["open /comprar", "choose Livro = {livro}", "type Quantidade = {q}", "see #total = {total} €"] }
```

Cada passo é `palavra coisa`. A coisa é o texto que se vê, o nome de um campo, ou CSS (`#id`, `.classe`). Cada passo espera sozinho até 5 segundos: não ponhas `wait`.

| Passo | |
|---|---|
| `open /sobre.html`, `reload`, `back` | começa em `/` se não disseres nada |
| `click`, `double`, `hover`, `check`, `uncheck` | `click Guardar (2) in #menu`: a segunda, dentro de #menu |
| `type Campo = texto`, `choose Campo = opção`, `upload Campo ou botão = ficheiro.png`, `press Enter` | |
| `drag A -> B`, `drag A by 80 0` | |
| `see Texto`, `gone Texto`, `see #total = 12 €`, `count .card = 3`, `title Loja`, `address /en/` | cada teste precisa de pelo menos um |
| `phone`, `computer`, `dark`, `light`, `language en`, `frame #jogo` (e `frame` para sair) | |
| `js expressão` | tem de dar verdade |

Aspas pedem o texto exato: `click "Ver"`. Sem escrever nada, todas as páginas já são vistas: ligações, erros, imagens, telemóvel, contraste, textos por preencher ou traduzir, nomes. Um falso alarme cala-se com `"ignore": ["parte da mensagem"]`, uma página com `"skip": ["/antigo/*"]`.
