# Contribuer à RouteCourse

Merci de t’intéresser au projet. RouteCourse vise à rester simple, utile et ouvert : boucles de course sur OpenStreetMap, export GPX pour Garmin, code lisible.

## Ligne directrice

- Une fonctionnalité claire par contribution
- Respecter le style existant (TypeScript vanilla, Leaflet, OSRM, UI sobre)
- Documenter les changements visibles (README / `docs/` si besoin)
- Ne pas casser l’export GPX Garmin sans le signaler
- Préférer des PRs petites et testables (`npm run build`)

## Démarrer

```bash
npm install
npm run dev
```

Avant d’ouvrir une PR :

```bash
npm run build
```

## Comment contribuer

1. Fork le dépôt
2. Crée une branche (`feat/...`, `fix/...`, `docs/...`)
3. Commit avec un message clair
4. Ouvre une Pull Request décrivant le *pourquoi*

Idées bienvenues : UX mobile, meilleure précision des boucles, serveurs OSRM, i18n, tests, accessibilité.

## Merci

Un grand merci à toutes celles et ceux qui signalent un bug, améliorent la doc, proposent une idée ou envoient une PR. Chaque contribution compte — le projet avance grâce à vous.
