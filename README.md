# Ricorsore – schede per The Strange

*[English version](README.en.md)*

App web installabile (PWA), in italiano, per creare e usare le schede dei personaggi del gioco di ruolo **The Strange**.

**Apri l'app: https://giovannidad.github.io/TheStrange-Character-Creator/**

> Progetto amatoriale non ufficiale, non affiliato né approvato da Monte Cook Games.
> *The Strange* e i relativi materiali appartengono ai rispettivi titolari.
> Le descrizioni di poteri e abilità sono brevi sintesi: per giocare serve il manuale.

## Funzioni

- Creazione manuale guidata o generatore casuale, con i vincoli di creazione
- Carte per poteri e abilità, con costi, Vantaggio e Impegno
- Più ricorsioni per personaggio, ciascuna con focus ed equipaggiamento propri
- Riserve, danni, recuperi, armi, armature, cypher e avanzamenti
- Esportazione in PDF compilabile, salvataggio e apertura in JSON
- Funziona su computer e telefono, anche offline dopo il primo caricamento

## Documentazione

- [Guida all'uso](docs/GUIDA.md)
- [Guida tecnica](docs/SVILUPPO.md)

## Avvio in locale

```bash
python3 -m http.server 8765 --directory app
```

Poi apri http://localhost:8765
