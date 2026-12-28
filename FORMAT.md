# The short file that describes the tests of a website

Write only what people do on the site. Every page is already checked without writing anything: broken links, errors, pictures, phones, contrast in light and dark, text left unfilled or untranslated, and names for people who can't see.

## Example

```json
{
  "speak": "en",
  "tests": [
    { "name": "Order", "do": ["click Order", "type Email = ana@example.com", "choose Country = Portugal", "click Send", "see Thank you"] },
    { "name": "Menu on a phone", "do": ["phone", "click Menu", "click About", "address /about.html"] },
    { "name": "In English", "do": ["language en", "open /", "see Welcome"] }
  ]
}
```

## Steps

Each step is one word and then what it is about: the text people see, the name of a field, or a CSS selector such as `#total` or `.card`. Each step waits by itself for up to 5 seconds, so don't add waits. A test starts at the home page unless it opens another one.

| Step | What it does |
|---|---|
| `open /about.html`, `reload`, `back` | moves around the site |
| `click Play`, `double Play`, `hover Menu` | uses a button, a link or anything with that text |
| `type Email = ana@example.com` | writes in a field |
| `choose Country = Portugal` | picks an option of a list |
| `check I agree`, `uncheck I agree` | a box to tick |
| `press Enter`, `upload Photo = photo.png` | a key, and a file next to the tests |
| `drag Piece -> Box`, `drag Piece by 80 0` | drags onto something, or by a distance |
| `see Level 1` | the text must be there, as whole words |
| `see #total = 12 €`, `see Email = ana@example.com` | something must have exactly that text or value |
| `gone Loading` | the text must not be there any more |
| `count .card = 3` | how many there are |
| `title Shop`, `address /en/` | the title contains it, and the address is that |
| `phone`, `computer`, `dark`, `light`, `language fr` | how the page is seen |
| `frame #game`, then `frame` alone to leave | what is inside a frame |
| `js cart.length === 2` | an expression that must be true |

- **Every test needs at least one step that confirms something:** `see`, `gone`, `count`, `title`, `address` or `js`.
- `click "Save"` asks for the exact text, `click Save (2)` is the second one, and `click Save in #menu` looks only inside that place.
- Use the texts exactly as they appear on the site. If you don't know them, ask, or read the page if you can. Don't guess.

## The rest, all optional

| Field | What it is |
|---|---|
| `speak` | the language of the answers, `pt` or `en` |
| `language` | the language of the browser, such as `pt-PT` |
| `site` | where the site is. Without it, it is found by itself |
| `browsers` | which of `chromium`, `firefox` and `webkit`. All three without it |
| `check` | which checks run on every page: `links`, `errors`, `pictures`, `phone`, `contrast`, `words`, `names`. All without it |
| `pages`, `skip` | pages that no link leads to, and pages to leave out, such as `/old/*` |
| `ignore` | parts of messages to keep quiet about |
| `motion` | `true` keeps animations on. They are off so that tests don't fail by chance |

`site` is one of these: `{ "folder": "public" }`, `{ "build": "npm run build", "folder": "dist" }`, `{ "start": "npm run dev", "url": "http://localhost:5173" }`, or `{ "url": "https://example.com" }` for a site that is already online.

## Good tests

Few and useful: the two or three things that would be bad news if they stopped working, such as ordering, signing in or playing. Give each one a name that says what a person does. Keep each to one thing, so that a failure says what broke.
