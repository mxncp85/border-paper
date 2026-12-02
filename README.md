# Border Paper — КПП-7

Un jeu de navigateur en pixel art où vous incarnez un agent du poste-frontière n°7, en URSS, en mars 1984. Contrôlez les papiers des voyageurs, appliquez un règlement qui se durcit chaque jour, nourrissez votre famille… et choisissez votre camp.

**▶ Jouer en ligne : https://border-paper.vercel.app/**

Inspiré par le concept de *Papers, Please* (Lucas Pope). Les graphismes, les personnages et les textes sont originaux.

## Le concept

Chaque voyageur se présente au guichet avec ses documents : passeport, permis d'entrée, certificat de vaccination, visa de travail, laissez-passer diplomatique, carte d'identité intérieure… Vous les comparez au règlement du jour, puis vous décidez :

- **Accepter** : le voyageur entre.
- **Refuser** : il repart.
- **Arrêter** : pour les individus recherchés et les contrebandiers.
- **Fouiller** : pour vérifier les bagages quand le poids ne correspond pas.

Le mode **Inspecter** permet de cliquer sur deux éléments qui se contredisent (un champ de document, une règle, la date du jour, le visage du voyageur…). Si l'incohérence est réelle, elle s'affiche et le voyageur tente de se justifier.

Chaque décision juste rapporte 5 ₽. Chaque jour, deux erreurs sont tolérées ; au-delà, chacune coûte 5 ₽.

## Campagne : 12 jours

| Jour | Nouvelle règle |
|---|---|
| 1 | Citoyens soviétiques uniquement, passeport non expiré |
| 2 | Étrangers admis avec un permis d'entrée (nom, numéro, validité) |
| 3 | Sceaux officiels et villes de délivrance |
| 4 | La photo du passeport doit correspondre au visage |
| 5 | Certificat de vaccination de moins de 3 ans, pour tous |
| 6 | Liste de recherchés à arrêter, motif oral à comparer au permis |
| 7 | Balance : poids mesuré contre poids déclaré |
| 8 | **Fouille** : contrebande trouvée → arrestation (jamais sans fouille) |
| 9 | **Visa de travail** pour les étrangers venus travailler |
| 10 | **Diplomates** : le laissez-passer dispense de permis et de vaccin |
| 11 | **Carte d'identité intérieure** pour les citoyens soviétiques |
| 12 | **Inspection du ministère** : aucune erreur tolérée, 10 ₽ par erreur |

Les règles s'additionnent d'un jour à l'autre. Chaque journée commence par la *Pravda des frontières*, qui annonce les nouvelles directives.

## Choix moraux et factions

Deux camps se disputent votre guérite :

- **Le Comité**, incarné par l'agent Kirill Orlov, attend une loyauté sans faille, quitte à arrêter des innocents.
- **Рассвет (L'Aube)**, un réseau clandestin mené par Pavel, vous demande de fermer les yeux, de laisser passer des gens, de transporter une enveloppe…

Vous croiserez aussi des voyageurs qui tentent de vous corrompre, et des cas qui ne laissent aucune bonne réponse : un père sans carte d'identité dont la femme accouche, une épouse refoulée pour un vaccin expiré de trois jours…

Chaque compromission fait monter la **suspicion** du Comité. Trop de suspicion, et ce sont eux qui viennent vous chercher.

### La famille

Chaque soir, vous payez le loyer (obligatoire), puis choisissez de payer ou non le chauffage, la nourriture et, si besoin, les médicaments. Votre mère et votre sœur Katia peuvent avoir faim, froid, tomber malades… ou être hospitalisées.

### Les fins

La campagne compte **9 fins**, selon votre précision, votre loyauté, vos alliances, vos compromissions et votre argent. Certaines se jouent dans la nuit du dernier jour.

## Mode infini

Un règlement tiré au hasard chaque jour, de plus en plus chargé, avec des journées plus courtes et des dépenses qui augmentent. Tenez le plus longtemps possible : votre record est enregistré.

## Sauvegarde et comptes

- **Sauvegarde automatique** au début de chaque journée, dans le navigateur (`localStorage`). On peut reprendre la campagne et le mode infini depuis le menu.
- **Réinitialiser ma progression** (menu) efface la campagne, la partie infinie et le record, y compris sur le compte en ligne si on est connecté.
- **Comptes utilisateurs** (optionnels) via [Supabase](https://supabase.com) : inscription par email et mot de passe, puis progression synchronisée entre appareils. La sauvegarde la plus récente l'emporte.

### Activer les comptes (Supabase)

1. Créez un projet gratuit sur [supabase.com](https://supabase.com).
2. Dans **SQL Editor**, exécutez le contenu de [`supabase/schema.sql`](supabase/schema.sql). Cela crée la table `saves`, protégée par des règles RLS : chaque joueur ne lit et n'écrit que sa propre sauvegarde.
3. Dans **Project Settings → API**, copiez l'URL du projet et la clé publique `anon`.
4. Collez-les dans [`js/config.js`](js/config.js) :
   ```js
   window.BP_CONFIG = {
     supabaseUrl: "https://xxxx.supabase.co",
     supabaseAnonKey: "eyJ..."
   };
   ```
5. Dans **Authentication → URL Configuration**, ajoutez l'adresse du site (par exemple `https://border-paper.vercel.app`) comme *Site URL*, pour que les emails de confirmation renvoient au jeu.

La clé `anon` est conçue pour être publique : la sécurité repose sur les règles RLS. Pour tester sans email de confirmation, désactivez *Confirm email* dans **Authentication → Providers → Email**.

Sans configuration, le jeu fonctionne normalement avec la sauvegarde locale.

## Commandes

| Touche | Action |
|---|---|
| A | Accepter |
| R | Refuser |
| D | Arrêter |
| F | Fouiller |
| I | Activer / désactiver l'inspection |
| Échap | Annuler la sélection |

## Lancer le jeu

Aucune dépendance et aucune étape de build.

- En local : ouvrez `index.html` dans un navigateur.
- En ligne : vous pouvez aller sur le site https://border-paper.vercel.app/ pour tester le jeu

## Technique

- HTML, CSS et JavaScript, sans framework.
- Pixel art dessiné sur `<canvas>` (portraits, scène enneigée).
- Musique de fond originale (marche lente en ré mineur) et bruitages générés en direct avec la Web Audio API, sans fichier audio. Musique et bruitages se coupent séparément.
- Polices : VT323 et Press Start 2P (Google Fonts).
- Auth et base de données : Supabase (`@supabase/supabase-js` 2.119.0 via CDN).

## Pistes pour la suite

- Un classement en ligne pour le mode infini
- De nouvelles factions et des événements aléatoires
- La traduction en anglais
