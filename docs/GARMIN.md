# Importer un parcours RouteCourse sur Garmin

RouteCourse exporte un fichier **GPX 1.1** (track). C’est le format le plus fiable pour créer un **Course** navigable sur Garmin.

## Formats acceptés par Garmin

| Format | Usage |
|--------|--------|
| **GPX** | Idéal pour les parcours tiers (recommandé) |
| TCX | Parcours / activités Training Center |
| FIT | Format natif Garmin |

## Méthode 1 — Garmin Connect Web (recommandée)

1. Ouvrez [connect.garmin.com](https://connect.garmin.com) et connectez-vous.
2. Menu **Training & Planning** → **Courses**.
3. Cliquez **Import** (en bas de la liste).
4. Déposez le fichier `.gpx` téléchargé depuis RouteCourse.
5. Définissez le type d’activité : **Running** / Course à pied.
6. Donnez un nom court (les montres n’affichent souvent que ~15 caractères).
7. Enregistrez, ouvrez le course → **Send to Device**.
8. Synchronisez (app mobile ou Garmin Express).

### Piège fréquent

N’utilisez **pas** `Activities → Import Data`.  
Cela crée une *activité passée*, pas un parcours à suivre.

| Chemin | Résultat |
|--------|----------|
| Training → Courses → Import | Parcours navigable |
| Activities → Import Data | Fausse activité dans l’historique |

## Méthode 2 — Application mobile

### iPhone

1. Téléchargez le GPX (Fichiers / iCloud).
2. Partager → **Copy to Connect** (ou Ouvrir avec Garmin Connect).
3. Choisir le type **Course** / Running → Enregistrer.
4. Sync Bluetooth vers la montre.

### Android

1. Ouvrir le fichier `.gpx` avec **Garmin Connect**.
2. Choisir Course + type Running → Enregistrer.
3. Sync vers la montre.

## Méthode 3 — USB

1. Brancher la montre / Edge en USB.
2. Copier le `.gpx` dans `GARMIN/NewFiles/` (selon le modèle : dossier `NewFiles`).
3. Éjecter proprement.
4. Le parcours apparaît sous **Navigation → Courses**.

## Sur la montre

1. Démarrer une activité **Course**.
2. Menu → **Navigation** ou **Courses**.
3. Sélectionner le parcours RouteCourse.
4. Suivre le fil d’Ariane / la carte selon le modèle.

## Conseils

- Importez toujours comme **Course**, jamais comme Activity.
- Type d’activité = **Running** pour que le parcours apparaisse dans le bon profil.
- Si l’import échoue, rouvrez le GPX dans un visualiseur puis réessayez (fichier parfois tronqué par le navigateur).
- Le serveur OSRM public est une démo : pour un usage intensif, hébergez votre propre instance OSRM.
