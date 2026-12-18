# Developer guide

*[Italiano](SVILUPPO.md)*

Plain HTML, CSS and JavaScript: no libraries, no build step.

## Layout

| Path | Content |
|---|---|
| `app/index.html`, `app/style.css` | page and styles |
| `app/js/app.js` | interface and storage (`localStorage`) |
| `app/js/rules.js` | calculations, required choices, allowed foci |
| `app/js/data-cyphers.js` | cypher catalogue |
| `app/js/dossier.js` | top secret dossier |
| `app/js/generator.js` | random generator |
| `app/js/pdf.js` | PDF with form fields (AcroForm) |
| `app/js/data-*.js` | types, descriptors, foci, equipment |
| `app/sw.js`, `app/manifest.webmanifest` | offline support and installation |
| `tests/check.mjs` | checks on data, rules, generator and PDF |
| `tests/icons.py` | redraws the icons and the animated splash logo in `app/index.html` |

## Ability format

    'Italian name|English name|cost|A or P|summary|bonus'

`A` action, `P` enabler. Cost: `1I`, `2+I`, `6I+2M` (M Might, S Speed, I Intellect). Bonus: e.g. `M:5,eM:1,arm:1`.

## Checks

    node tests/check.mjs

## Deployment

On every push to `main`, GitHub Actions runs the checks and publishes `app/` to GitHub Pages.
**Change the number in `app/js/version.js` before pushing**, or devices keep using the old copy.
The app looks for updates at startup and installs them by itself.
New app files must also be added to the `FILES` list in `app/sw.js`.

## Rulebooks

The `assets/` folder is excluded from git: do not publish the rulebooks or text copied from them.
