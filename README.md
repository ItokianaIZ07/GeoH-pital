# Projet SIG - Recherche d'hôpitaux proches

Ce projet est une application Flask de type SIG (Système d'Information Géographique) qui permet de rechercher l'hôpital le plus proche d'une position GPS et de lister les hôpitaux situés dans un rayon donné.

## Structure du projet

- `app.py` : point d'entrée de l'application Flask.
- `core/controller/hopital.py` : contrôleur qui gère la logique métier pour la recherche d'hôpitaux.
- `core/model/hopital.py` : modèle qui exécute les requêtes SQL sur la base de données PostgreSQL/PostGIS.
- `core/db/Database.py` : gestion de la connexion à la base de données.
- `templates/index.html` : page web principale affichée par Flask.
- `static/` : fichiers statiques (CSS et JavaScript) pour l'interface utilisateur.

## Fonctionnalités

- Affichage de l'interface web via la route `/`.
- Recherche de l'hôpital le plus proche selon des coordonnées GPS transmises en JSON.
- Recherche des hôpitaux situés dans un rayon autour des coordonnées fournies.
- Utilisation de PostGIS pour calculer la distance géographique et filtrer les hôpitaux.

## Dépendances

- `Flask`
- `psycopg`

Ces dépendances sont listées dans `requirements.txt`.

## Configuration de la base de données

La connexion utilise les paramètres suivants dans `core/db/Database.py` :

- hôte : `localhost`
- base de données : `hopital_sig`
- utilisateur : `postgres`
- mot de passe : `postgres`

> Adaptez ces valeurs si votre base de données est configurée différemment.

## Exécution

1. Installer les dépendances :

```bash
pip install -r requirements.txt
```

2. Lancer l'application depuis le dossier `src` :

```bash
python app.py
```

3. Ouvrir un navigateur et accéder à :

```
http://127.0.0.1:5000/
```

## API

- `POST /getHospital` : reçoit un JSON avec `longitude` et `latitude`.
- Réponse JSON :
  - `nearest_hospital` : l'hôpital le plus proche.
  - `hospitals_around` : liste des hôpitaux dans un rayon de 5 km.

### Exemple de requête JSON

```json
{
  "longitude": 47.515,
  "latitude": -18.906
}
```

## Notes

- La table utilisée doit être nommée `hopital` et contenir une colonne `geom` de type géométrie.
- Le projet suppose que PostGIS est activé dans la base de données.
