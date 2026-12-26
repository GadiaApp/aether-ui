# Aether

Bibliothèque d'interface de Gadia. Commandes et publication : voir `README.md`.

## Ce qui va ici

- **Seulement des composants réutilisables.** Un composant de Gadia qui peut être générique se fait ici, même si une seule page en a besoin aujourd'hui.
- Il reçoit ses données et dit ce que la personne a fait. Il n'appelle jamais l'API et ne connaît aucune règle de l'école : l'application vérifie et donne le texte d'une erreur.
- Avant d'en créer un, chercher s'il en existe un proche dans `projects/aether-ui/src/lib` et l'étendre.

## Chaque composant a

- une place dans la démonstration (`projects/showcase`), vérifiée en clair, en sombre et dans les deux densités ;
- un essai de son comportement ;
- des couleurs et des tailles prises dans les jetons, et jamais la couleur seule pour dire quelque chose.
