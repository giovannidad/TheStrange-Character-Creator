# Guida tecnica

*[English](DEVELOPMENT.md)*

HTML, CSS e JavaScript senza librerie e senza compilazione.

## Struttura

| Percorso | Contenuto |
|---|---|
| `app/index.html`, `app/style.css` | pagina e stile |
| `app/js/app.js` | interfaccia e salvataggio (`localStorage`) |
| `app/js/rules.js` | calcoli, scelte obbligatorie, focus ammessi |
| `app/js/data-cyphers.js` | catalogo dei cypher |
| `app/js/dossier.js` | fascicolo top secret |
| `app/js/generator.js` | generatore casuale |
| `app/js/pdf.js` | PDF con campi modulo (AcroForm) |
| `app/js/data-*.js` | tipi, descrittori, focus, equipaggiamento |
| `app/sw.js`, `app/manifest.webmanifest` | funzionamento offline e installazione |
| `tests/check.mjs` | controlli su dati, regole, generatore e PDF |
| `tests/icons.py` | ridisegna le icone e il logo animato dello splash in `app/index.html` |

## Formato delle abilità

    'Nome|Nome inglese|costo|A o P|sintesi|bonus'

Costo: `1I`, `2+I`, `6I+2M` (M Vigore, S Velocità, I Intelletto). Bonus: ad esempio `M:5,eM:1,arm:1`.

## Controlli

    node tests/check.mjs

## Pubblicazione

A ogni push su `main`, GitHub Actions esegue i controlli e pubblica `app/` su GitHub Pages.
**Prima del push cambia il numero in `app/js/version.js`**, altrimenti i dispositivi continuano a usare la copia vecchia.
L'app cerca gli aggiornamenti all'avvio e li installa da sola.
I file aggiunti all'app vanno anche nell'elenco `FILES` di `app/sw.js`.

## Manuali

La cartella `assets/` è esclusa da git: non pubblicare i manuali né testi copiati da essi.
