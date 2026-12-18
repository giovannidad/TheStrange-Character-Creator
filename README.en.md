# Ricorsore – character sheets for The Strange

*[Versione italiana](README.md)*

Installable web app (PWA) to create and play **The Strange** RPG characters. **The interface is in Italian.**

**Open the app: https://giovannidad.github.io/TheStrange-Character-Creator/**

> Unofficial fan project, not affiliated with or endorsed by Monte Cook Games.
> *The Strange* and related material belong to their respective owners.
> Power and ability descriptions are short summaries: you need the rulebook to play.

## Features

- Guided manual creation or random generator, both enforcing the creation constraints
- Cards for powers and abilities, with costs, Edge and Effort
- Several recursions per character, each with its own focus and equipment
- Pools, damage track, recovery rolls, weapons, armor, cyphers and advancement
- Fillable PDF export, JSON save and load
- Works on desktop and mobile, also offline after the first load

## Documentation

- [User guide](docs/USER-GUIDE.md)
- [Developer guide](docs/DEVELOPMENT.md)

## Run locally

```bash
python3 -m http.server 8765 --directory app
```

Then open http://localhost:8765
