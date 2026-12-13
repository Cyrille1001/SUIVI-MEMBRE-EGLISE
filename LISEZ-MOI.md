# ADD – Suivi des membres de l'Église (Âmes de Dieu)

Application web (HTML / CSS / JavaScript + Supabase). Ouvrir `index.html` via un petit serveur local
(extension « Live Server » de VS Code, ou `python -m http.server` dans ce dossier).
Connexion Internet requise pour les données (base Supabase). La bibliothèque Supabase (version 2.118.0) est embarquée dans `js/vendor/`.
Sans réseau, l'application affiche un bandeau et un écran « Pas de connexion Internet » avec un bouton Réessayer,
et se recharge toute seule au retour de la connexion.

## Mise en route (une seule fois)
1. Créer le projet Supabase du client (nouveau compte au nom du client).
2. Supabase > SQL Editor : exécuter `sql/schema.sql`, puis `sql/02_roles.sql` (droits des rôles appliqués côté base), puis `sql/03_caisse.sql` (caisse), puis `sql/04_actions.sql` (action à mener : visite ou appel), puis `sql/05_departements.sql` (départements).
   Application déjà en service : exécuter seulement les scripts pas encore exécutés (`03`, `04`, `05`).
3. Authentication > Providers > Email : **désactiver « Confirm email »**.
4. Project Settings > API : copier l'URL et la clé `anon` dans `js/config.js`.
5. Authentication > Users > Add user : `admin@add-app.com` + mot de passe (« Auto confirm user » coché).
   Ce premier compte devient administrateur ; connexion avec le nom `admin`.
6. Les autres comptes se créent dans l'application : Administration > Utilisateurs.
7. Pour reprendre une liste existante : Membres > Importer des membres (fichier CSV enregistré depuis Excel).
8. Photos : le bouton « Prendre une photo » ouvre la caméra intégrée à l'application (photo légère, sans quitter la page ; il faut autoriser l'accès à la caméra et utiliser https). Si elle n'est pas disponible, l'appareil photo du téléphone s'ouvre à la place. « Galerie » accepte toute photo (5 Mo maximum, réduite automatiquement avant envoi).
9. Paramètres > Sauvegarde : télécharge toutes les données dans un fichier (à faire régulièrement).

## Structure
- `index.html` : connexion (seul fichier à la racine avec les dossiers)
- `pages/` : une page entière par entrée du menu (tableau de bord, membres, fiche membre, cultes et cellules,
  synthèse, statistiques, cellules, visites, à visiter, candidats, suivi des baptêmes, baptisés,
  anniversaires, événements, rapports, caisse, paramètres, utilisateurs)
- `js/vendor/` : bibliothèque Supabase (ne pas modifier)
- `js/common.js` : socle partagé (client Supabase, icônes, menu, transitions, calculs de présence)
- `js/<page>.js` : le code de chaque page · `css/style.css` : design · `sql/schema.sql` : base de données

- `img/` : logo et photos de l'église

## Installation comme application (ordinateur et téléphone)
- Android / Chrome / Edge : le bouton « Installer l'application » apparaît sur la page de connexion quand le navigateur le permet.
- iPhone (Safari) : le même bouton affiche le mode d'emploi (Partager > Sur l'écran d'accueil).
- Mises à jour : à chaque changement de fichiers, augmenter le numéro de `VERSION` dans `sw.js` pour que les appareils rechargent la nouvelle version.

## Droits
- « Importer des membres » : réservé à l'administrateur. « Utilisateurs » : administrateur seulement.
- « Caisse » : réservée aux responsables et à l'administrateur (les serviteurs ne la voient pas). Suppression d'une ligne : administrateur seulement.

## Caisse (quêtes, offrandes, dépenses)
- Aucun paiement en ligne : l'argent est encaissé physiquement, on saisit seulement le montant (date, catégorie, occasion, montant, note).
- Totaux de la période (mois, mois précédent, année, depuis le début), solde général, répartition par catégorie, export Excel (CSV) et impression.
- Chaque ligne garde le nom de la personne qui l'a saisie (et de celle qui l'a modifiée).
- Catégories et occasions : listes `CAT` et `OCCASIONS` en haut de `js/caisse.js`. Devise : ligne `devise` de la table `parametres` (FCFA par défaut).
- Le solde en caisse apparaît aussi sur le tableau de bord, et une section « Caisse » figure dans les rapports mensuel et annuel, pour les responsables et l'administrateur seulement. Si `sql/03_caisse.sql` n'est pas installé, ces deux pages restent comme avant.

## Départements
- Menu « Départements » (après « Cellules ») : ADN, Chantre, Portier (service d'accueil), Évangélisation, Gestion de culte, Caissier(e), Cellule d'appel. Tableau : Département, Responsable, Membres, Actions. Actions : Ajouter (cocher un ou plusieurs membres, avec recherche), Voir les membres (avec « Retirer »), Modifier (nom, responsable), Supprimer (responsables).
- À l'enregistrement d'un membre, on choisit un département (facultatif, un seul par membre). La liste des membres se filtre par département et l'export Excel l'inclut.
