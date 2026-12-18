# FRAGMENT — Moteur Solo et édition des missions

Le client Vite présente les plateaux et conserve la copie de travail de l’onglet. Express associe chaque partie à une édition et valide la réponse finale. Les modules de circuit, d’optique, de programme et de simulation partagent les mêmes règles de calcul entre le plateau et le serveur. Le serveur vérifie toujours l’état soumis.

| Point d’entrée | Données |
|---|---|
| `GET /api/missions` | Identifiant, famille, nombre d’éditions, capacité Solo et métadonnées traduites du catalogue. |
| `GET /api/missions/:id/solo?edition=N&translations=1` | Identifiant d’édition, version de contenu, textes des trois langues et configuration publique du plateau. |
| `POST /api/missions/:id/answer` | Numéro d’édition, version de contenu et réponse. Les plateaux qui recomposent plusieurs éléments transmettent aussi leur proposition structurée. |
| Réponse correcte | Explication en anglais, français et japonais. |

Les réponses attendues, relations privées et explications restent dans les modules du serveur. Les données publiques incluent les pièces que le joueur doit manipuler. Le build distribué sert `dist/` et Vite exclut les modules serveur de la zone de fichiers servie en développement.

## Parties et compatibilité

Le Verrou ouvre un briefing avant le chargement. Les autres missions ouvrent leur plateau directement. La partie passe du chargement au jeu, puis à la vérification. Un essai incorrect permet de reprendre. Une résolution ouvre les résultats, l’explication, les indices et le rejeu. En cas d’erreur de chargement, le joueur peut réessayer. Une réponse réseau tardive ne peut pas remplacer une autre partie active.

La copie de travail dans l’historique de l’onglet contient l’identifiant du jeu, l’édition, la version et l’état du plateau. Recharger, changer de langue ou changer de thème conserve cet état. Rejouer sélectionne l’édition suivante et revient à la première à la fin du cycle. Quitter le plateau arrête les ressources audio. Les actions de l’invité n’ajoutent ni XP ni historique de compte.

Les six premiers identifiants et leurs réponses historiques restent valides via l’API. Les éditions publiées sont ajoutées à la suite des précédentes. La version courante est `1`. Le serveur rejette une version inconnue envoyée avec une réponse. Pour faire évoluer une énigme déjà publiée, ajouter une édition conserve le scénario et sa solution sous leur identifiant d’origine.

## Ajouter une édition

1. Donner à l’édition des règles vérifiables, des données de départ et un ordre initial qui demande une intervention du joueur.
2. Écrire les consignes, indices et explications en anglais, en français et en japonais. Garder les identifiants et les artefacts sources stables entre les langues.
3. Publier seulement les éléments nécessaires au plateau. Enregistrer la validation dans le module du serveur et vérifier la couverture, l’ordre, la connectivité ou le budget selon la règle du jeu.
4. Énumérer les petites configurations quand c’est possible. Tester au moins un état incomplet, une solution valide et les équivalences admises.
5. Vérifier le parcours en clair et en sombre, au clavier et sur mobile. Tester une erreur, la correction, le résultat, le rejeu et la reprise après rechargement.

## Difficulté et modes

Exploration introduit l’interaction avec quelques contraintes. Réflexion demande de croiser plusieurs règles. Stratège demande de résoudre des contraintes interdépendantes ou plusieurs étapes. Légende combine plusieurs mécaniques et des choix plus complexes. Les éditions de ce lot couvrent surtout les deux premiers profils. La durée et la difficulté perçue restent à mesurer avec des étudiants.

Le mode intégré est le Solo invité. L’architecture de sessions, de droits et de partage des indices en coopération dépend de l’intégration Supabase. [Catalogue publié](./MISSION_CATALOG.md) · [Rapport de test](./TEST_REPORT.md)
