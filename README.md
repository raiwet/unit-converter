# Unit Converter

Everyday units (length, weight, volume, temperature, speed, area and time) and the ones used on a well site (depth, volume, pressure and temperature). Type in any box and the others update.

Live at **[raiwet.ca/unit-converter](https://raiwet.ca/unit-converter/)**, served by GitHub Pages from `docs/`.

## Before relying on it

- **Check which gallon, barrel or ton a report means.** The barrel is the oil barrel (42 US gallons), and an imperial gallon is about 20% bigger than a US one.
- **Pressures convert as they are.** It doesn't change gauge pressure into absolute, or the other way.
- **A year is 365.25 days.**
- **It shows up to seven digits.** That says nothing about how good the number you typed is.
- **Sizes are the exact legal ones,** except where a comment in `units.js` says otherwise.

## Files

| File | What it is |
| --- | --- |
| `docs/index.html` | The page |
| `docs/assets/css/style.css` | This tool's own styles |
| `docs/assets/js/units.js` | The units and the converting. To add a unit, add a line here |
| `docs/assets/js/app.js` | The page itself |
| `docs/assets/svg/icon.svg`, `docs/assets/png/icon.png` | Its icon (the PNG is for home screens) |

## Tests

The tests check that it opens without errors, can be installed, works offline, opens its Guide, and does its job. They run on GitHub after every push.

To run them on your own computer (needs Node):

```
cd tests
git clone https://github.com/raiwet/raiwet.github.io .site
npm ci
npx playwright install chromium
npx playwright test
```

## Shared files

It also loads files shared by all the tools from the main site (raiwet.github.io), by
dated release. This one uses **2026-12-23**:

- `/projects/assets/css/2026-12-23/`: `tool.css` (the base look), `popup.css` (the Guide pop-up) and `scroll.css` (scroll bars)
- `/projects/assets/js/2026-12-23/`: `look.js`, `remember.js`, `guide.js`, `popup.js`, `install.js` and `store.js`

To move it to a newer release, change `2026-12-23` in `docs/index.html` and `docs/sw.js`, and check
the tool still looks and works right. Details are in the main site's `docs/projects/assets/README.md`.

Nothing you type is saved.
