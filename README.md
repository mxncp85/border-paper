# Border Paper — КПП-7

Un jeu de navigateur en pixel art où vous incarnez un agent du poste-frontière n°7, en URSS, en mars 1984. Contrôlez les papiers des voyageurs, appliquez un règlement qui se durcit chaque jour, et ne laissez rien passer.

Inspiré par le concept de *Papers, Please* (Lucas Pope). Les graphismes, les personnages et les textes sont originaux.

## Le concept

Chaque voyageur se présente au guichet avec ses documents : passeport, permis d'entrée, certificat de vaccination… Vous les comparez au règlement du jour, puis vous tamponnez :

- **Accepter** : le voyageur entre.
- **Refuser** : il repart.
- **Arrêter** (à partir du jour 6) : pour les individus recherchés.

Le mode **Inspecter** permet de cliquer sur deux éléments qui se contredisent (un champ de document, une règle, la date du jour, le visage du voyageur…). Si l'incohérence est réelle, elle s'affiche et le voyageur tente de se justifier.

Chaque décision juste rapporte 5 ₽. Chaque jour, deux erreurs sont tolérées ; au-delà, chacune coûte 5 ₽. Le soir, il faut payer loyer, chauffage et nourriture. Si l'épargne passe sous zéro, la partie est perdue.

## Les 7 jours

| Jour | Nouvelle règle |
|---|---|
| 1 | Citoyens soviétiques uniquement, passeport non expiré |
| 2 | Étrangers admis avec un permis d'entrée (nom, numéro et validité conformes) |
| 3 | Sceaux officiels et villes de délivrance à vérifier |
| 4 | La photo du passeport doit correspondre au visage |
| 5 | Certificat de vaccination de moins de 3 ans, pour tous |
| 6 | Liste de recherchés à arrêter, motif oral à comparer au permis |
| 7 | Balance : le poids mesuré doit correspondre au poids déclaré |

Les règles s'additionnent d'un jour à l'autre. Chaque journée commence par un journal, la *Pravda des frontières*, qui annonce les nouvelles directives. La partie se termine sur l'une des quatre fins possibles, selon votre précision et votre épargne.

## Les personnages

Les voyageurs sont générés aléatoirement : visage en pixel art, nom selon le pays, documents, et parfois une incohérence glissée dans les papiers. Leurs répliques mélangent le sérieux et l'humour. Quelques personnages sont écrits à la main : un touriste finlandais venu « tester la vodka scientifiquement », un faussaire au tampon taillé dans une pomme de terre, une passagère dont le passeport porte la photo de son chat, ou une femme qui vient rejoindre son mari avec un vaccin expiré de quelques jours.

## Commandes

| Touche | Action |
|---|---|
| A | Accepter |
| R | Refuser |
| D | Arrêter (jour 6+) |
| I | Activer / désactiver l'inspection |
| Échap | Annuler la sélection |

## Lancer le jeu

Aucune dépendance et aucune étape de build : tout tient dans `index.html`.

- En local : ouvrez `index.html` dans un navigateur.
- En ligne : le dépôt se déploie tel quel comme site statique (Vercel, Netlify, GitHub Pages…).

## Technique

- HTML, CSS et JavaScript, sans framework.
- Pixel art dessiné sur `<canvas>` (portraits, scène enneigée).
- Sons générés avec la Web Audio API.
- Polices : VT323 et Press Start 2P (Google Fonts).

## Pistes pour la suite

- De nouveaux jours et de nouvelles règles (fouille, visas de travail, diplomates…)
- Un mode infini avec des règles combinées au hasard
- Des choix moraux et des factions, avec plusieurs fins
- La sauvegarde de la progression
