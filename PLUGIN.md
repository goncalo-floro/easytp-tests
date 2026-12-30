This tool adds tests to a website. It already checks a lot by itself, so you only write the rules of this site, in a short list. Everything you need is on this page: **don't read the site's HTML, the tool's guides, its code or `AGENTS.md`.**

## Steps

1. `TOOL new PROJECT` adds `web-tests/` and a GitHub Actions workflow. `--no-github` leaves the workflow out.
2. In the project, `node web-tests/run.mjs look` says what every page has: texts, buttons, fields, ids. A `?` marks what is hidden. Read a script of the site only if a rule isn't clear from this and from what the person said.
3. Write `web-tests/tests.json` in one go, with the rules (see below), and run `node web-tests/run.mjs all`. The answer is OK, or a line for each problem, with what was seen. A failure can be a mistake on the site: report it, don't change the test to make it pass.
4. When the tests pass, `node web-tests/run.mjs prove` breaks the site on purpose and says which breakages nobody noticed. Add a row or a step for the ones that matter, once. It needs passing tests, so skip it if the site has problems that you were not asked to fix.
5. Later, `node web-tests/run.mjs` runs only what changed. After a push, `node web-tests/run.mjs ci` waits for GitHub and says only what failed.

`any command 2>&1 | node web-tests/run.mjs short` shortens any other log.

## Already checked on every page, without writing anything

Broken links and menus that differ between pages. Errors and missing files. Pictures. Things that stick out on a phone. Contrast in light and dark. Buttons that do nothing or are covered. Menus that open (`aria-expanded`): that they open, can be read, fit and close again, on a phone and on a computer. Text left unfilled, untranslated or in another language, and prices, phones and emails that differ between languages. Names for people who can't see. Contrast and phone width are also checked **where each test ends**, so errors and answers on the screen count too. **Don't write tests for any of these**, not even by hand with `js`.

## tests.json

```json
{
  "speak": "en",
  "site": { "folder": "public" },
  "tests": [
    { "name": "Total: {n} × {book}", "each": [
        { "book": "Maps", "n": 1, "total": 19 }, { "book": "Maps", "n": 2, "total": 30 }, { "book": "Maps", "n": 3, "total": 45 } ],
      "do": ["open /order.html", "choose Book = {book}", "type Quantity = {n}", "see #total = {total} €"] },
    { "name": "Order without a name", "do": ["open /order.html", "type Name = \"  \"", "click Send", "see Write your name", "gone Thank you"] }
  ]
}
```

`each` runs the same steps with other values. Use it for amounts, pages and languages (`"p": "/en/order.html"`). A list of plain texts fills `{}`. `site` is optional; also `{ "build": "npm run build", "folder": "dist" }`, `{ "start": "npm run dev", "url": "http://localhost:5173" }` or `{ "url": "https://…" }`. Optional too: `pages` that no link leads to, `skip`, `ignore` (parts of messages that are fine here), `browsers`, `language`.

Each step waits by itself. A thing is the text people see, the name of a field, or CSS (`#id`, `.class`). `"Exact text"`, `Save (2)` is the second one, `Save in #menu` looks only there.

| Steps | |
|---|---|
| `open /a.html` `reload` `back` | starts at `/` |
| `click X` `double X` `hover X` `check X` `uncheck X` `press Enter` `hold ArrowRight 0.5` (seconds; also `Shift+ArrowUp 1`) | |
| `type Field = text` `choose Field = option` `upload Field = file.png` `drag A -> B` `drag A by 80 0` | |
| `see Text` `gone Text` `see #total = 12 €` `count .card = 3` `list .card h2 = One \| Two` (only these, in this order) `on Send` `off Send` (can or can't be used) `title Shop` `address /en/` | each test needs one |
| `phone` (as the first step, clicks are real touches) `computer` `dark` `light` `language en` `frame #game` (`frame` to leave) | |
| `js expression` | must be true. Only when no other step does it |

## What makes tests good

- **Amounts:** just below a limit, exactly on it, and just above. Every option at least once. Change each field on its own, and check the value on opening.
- **Forms:** empty, only spaces, and right. After it is right, check the exact answer, with the name in it.
- **Searches and filters:** capital letters, the middle of a word, nothing found, and clearing it brings everything back.
- **What shows or hides:** hidden before, there after.
- **Saved things:** still there after `reload`.
