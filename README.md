# RouteCourse

Générez des **boucles de course** autour de chez vous, visualisez-les sur **OpenStreetMap**, puis exportez un fichier **GPX** prêt pour **Garmin**.

![Stack](https://img.shields.io/badge/Vite-TypeScript-646CFF?logo=vite&logoColor=white)
![Map](https://img.shields.io/badge/OpenStreetMap-Leaflet-7EBC6F?logo=openstreetmap&logoColor=white)
![Export](https://img.shields.io/badge/Export-GPX%20Garmin-E85D04)

## Fonctionnalités

- Point de départ au clic ou via géolocalisation
- Distance cible de 0,5 à 50 km (presets 5 / 8 / 10 / 12 / 15 / 21 km)
- Allure réglable (défaut **6:00 / km**) pour une durée estimée réaliste
- Boucle calculée sur le réseau piéton OSM via [OSRM](https://project-osrm.org/) (profil `foot`)
- Variantes aléatoires (« Autre variante »)
- Export **GPX 1.1** compatible Garmin Connect (Course)
- 100 % front-end, déployable sur GitHub Pages

## Démarrage rapide

```bash
npm install
npm run dev
```

Ouvrez l’URL affichée par Vite, cliquez sur la carte pour poser le départ, choisissez une distance, générez, puis exportez le GPX.

```bash
npm run build    # sortie dans dist/
npm run preview  # prévisualiser le build
```

## Utilisation

1. Cliquez sur la carte (ou **Ma position**) pour fixer le départ.
2. Réglez la distance souhaitée.
3. Ajustez votre **allure** (curseur ou presets) pour estimer la durée.
4. Cliquez sur **Générer la boucle**.
5. Affinez avec **Autre variante** si besoin.
6. **Exporter GPX (Garmin)** télécharge le fichier.

## Import Garmin (efficace)

Guide détaillé : [docs/GARMIN.md](./docs/GARMIN.md).

Garmin accepte surtout **GPX**, **TCX** et **FIT**. RouteCourse exporte du **GPX** (le format le plus universel pour une course / parcours).

### Méthode recommandée — Garmin Connect (web)

1. Allez sur [connect.garmin.com](https://connect.garmin.com)
2. **Training & Planning → Courses** (ou Entraînement → Parcours)
3. **Import** / Importer un parcours
4. Déposez le fichier `.gpx`
5. Choisissez le type **Course à pied** / Running
6. Enregistrez, puis **Send to Device**
7. Synchronisez la montre (Bluetooth app ou Garmin Express)

> Important : importez via **Courses**, pas via **Activities → Import Data**.  
> Activities = historique d’activité déjà réalisée.  
> Courses = parcours navigable à suivre.

### Alternative — USB direct

1. Branchez la Garmin en USB
2. Copiez le `.gpx` dans le dossier `GARMIN/NewFiles/` (ou `NewFiles` à la racine selon le modèle)
3. Débranchez et laissez l’appareil traiter le fichier
4. Le parcours apparaît sous Navigation → Courses

### Mobile

- **iOS** : partager le GPX → **Copy to Connect** / ouvrir avec Garmin Connect → enregistrer comme Course
- **Android** : ouvrir le GPX avec Garmin Connect → type Course → enregistrer

Sur la montre : démarrez une activité course → **Navigation** / **Courses** → sélectionnez le parcours.

## Technique

| Couche | Choix |
|--------|--------|
| UI | Vite + TypeScript (vanilla) |
| Carte | Leaflet + tuiles OpenStreetMap |
| Routage | OSRM public `router.project-osrm.org` (profil foot) |
| Export | GPX 1.1 (`trk` / track) |

### Algorithme de boucle

1. Placement de points intermédiaires autour du départ (cercle géodésique)
2. Routage OSRM `start → p1 → … → start`
3. Ajustement itératif du rayon pour approcher la distance cible (±8 % par défaut)
4. Plusieurs tentatives avec des azimuts différents pour garder la meilleure variante

### Serveur OSRM perso (optionnel)

Le serveur public OSRM est limité (démo). Pour un usage intensif, hébergez votre instance et définissez :

```env
VITE_OSRM_URL=https://votre-osrm.example.com
```

## Structure

```
src/
  lib/geo.ts      # distances, destinations
  lib/osrm.ts     # client OSRM
  lib/loop.ts     # génération de boucles
  lib/gpx.ts      # export Garmin
  ui/map.ts       # carte Leaflet
  ui/app.ts       # interface
  main.ts
  style.css
```

## Déploiement GitHub Pages

Un workflow est fourni dans `.github/workflows/deploy.yml`.

1. Settings → Pages → Source : **GitHub Actions**
2. Poussez sur `main`
3. L’app sera servie sous `https://<user>.github.io/<repo>/`

Si le dépôt n’est pas à la racine du domaine Pages, le `base` Vite est déjà configuré via le nom du dépôt dans `vite.config.ts`.

## Contribuer

Les contributions sont les bienvenues. Lisez [CONTRIBUTING.md](./CONTRIBUTING.md) pour la ligne directrice du projet (PRs ciblées, build vert, respect de l’export Garmin).

Merci à toutes celles et ceux qui améliorent RouteCourse — issues, idées, doc ou code : chaque coup de main compte.

## Licence & données

- Code : [MIT](./LICENSE)
- Données cartographiques : © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors
- Respectez la [politique d’usage](https://operations.osmfoundation.org/policies/tiles/) des tuiles OSM et celle du serveur OSRM que vous utilisez
