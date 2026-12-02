# CARNET — Art & Peinture (React + TypeScript + Tailwind CSS + Supabase)

> *« L'art de Madagascar, chez vous. »*  
> Site vitrine & catalogue artisanal pour la maison **CARNET — Art & Peinture**, doté d'une architecture de sécurité renforcée : chemins d'administration obscurcis, création de compte administrateur avec vérification d'email réel et code de confirmation par email, validation obligatoire par un **Super Administrateur**, et réinitialisation de mot de passe par code email.

---

## Chemins d'accès privés sécurisés (Anti-scan)

Pour des raisons de sécurité, les chemins prévisibles (`/admin`, `/login`, `/superadmin`, `/wp-admin`) sont volontairement **désactivés** et renvoient une **Erreur 404**.

Les accès privés utilisent des chemins obscurcis (personnalisables dans `.env` via `VITE_ADMIN_SECRET_SLUG` et `VITE_SUPER_ADMIN_SECRET_SLUG`) :

| Espace | Chemin par défaut | Rôle |
|---|---|---|
| **Connexion Admin** | `/atelier-prive-k9m4/connexion` | Connexion des administrateurs approuvés |
| **Création de compte Admin** | `/atelier-prive-k9m4/creation-compte` | Demande de compte + code email + mise en attente Super Admin |
| **Mot de passe oublié** | `/atelier-prive-k9m4/reinitialisation-mot-de-passe` | Réinitialisation sécurisée par code reçu par email |
| **Tableau de bord Admin** | `/atelier-prive-k9m4/tableau-de-bord` | Statistiques & accès rapides |
| **Gestion des créations & prix** | `/atelier-prive-k9m4/creations` | Liste, ajout, modification des produits et prix manuels |
| **Configuration & QR Code** | `/atelier-prive-k9m4/configuration` | WhatsApp, banque, QR Code bancaire, réseaux sociaux |
| **Connexion Super Admin** | `/direction-carnet-x7v2/connexion` | Portail dédié au Super Administrateur |
| **Page Super Admin (Habilitations)** | `/direction-carnet-x7v2/habilitations` | Approbation / refus / suspension / promotion des comptes admin |

---

## Fonctionnement de la sécurité Admin & Super Admin

1. **Exigence d'un email valide et réellement existant** :
   - Vérification stricte de syntaxe, blocage des domaines jetables/temporaires (`yopmail`, `mailinator`, `tempmail`, etc.), détection des fautes de frappe courantes (`gmial.com`...) et interrogation DNS MX/A en direct pour vérifier que le domaine possède de vrais serveurs d'emails.
2. **Code de confirmation à 6 chiffres par email** :
   - **Création de compte** : un code à 6 chiffres est envoyé à l'adresse email saisie. Tant que ce code n'est pas validé, l'email n'est pas considéré comme vérifié.
   - **Réinitialisation de mot de passe** : exige qu'un compte administrateur vérifié existe avec cet email, envoie un code à 6 chiffres par email, puis met à jour le mot de passe uniquement si le code est exact.
3. **Approbation obligatoire par le Super Administrateur** :
   - Une fois le code email validé lors de l'inscription, le compte passe en statut **`pending` (*En attente d'approbation*)**.
   - Tant que le **Super Administrateur** ne l'a pas approuvé depuis `/direction-carnet-x7v2/habilitations`, la connexion est bloquée côté interface **et** côté base de données PostgreSQL via **Row Level Security (`public.is_approved_admin()`)**.
   - **Amorçage initial automatique** : sur une base Supabase vierge, le **tout premier compte** qui valide son code email devient automatiquement `super_admin` (`approved`). Tous les comptes créés ensuite sont placés en attente de son approbation.

---

## Panier de vente

- Bouton **« Ajouter au panier »** sur chaque carte du catalogue et sur la fiche produit ; icône panier avec compteur dans la barre de navigation.
- Page **`/panier`** : modification des quantités, suppression, total en Ariary (calculé depuis le prix saisi par l'admin, ex. « 480 000 Ar »), articles « prix sur demande » signalés et exclus du total.
- **Commander sur WhatsApp** : message récapitulatif prérempli (articles, quantités, total), puis paiement par virement / QR Code avec le montant total affiché.
- Le panier est conservé dans le navigateur (`localStorage`) ; aucune commande n'est stockée en base.

---

## Démarrage rapide en local

```bash
cd carnet-react-supabase
./lancer.sh
# (ou sous Windows : double-cliquez sur lancer.bat, ou tapez : npm install && npm run dev)
```

En mode aperçu local (tant que `.env` n'est pas relié à Supabase), deux comptes de démonstration sont prêts pour tester immédiatement tous les parcours :
- **Super Administrateur** (`/direction-carnet-x7v2/connexion`) : `superadmin@carnet-madagascar.com` / `CarnetSuper2026!`
- **Administrateur approuvé** (`/atelier-prive-k9m4/connexion`) : `admin@carnet-madagascar.com` / `CarnetAdmin2026!`
- Une demande en attente (`atelier.tana@carnet-madagascar.com`) est également pré-chargée pour tester l'approbation en un clic sur `/direction-carnet-x7v2/habilitations`.

---

## Relier votre projet à Supabase (PostgreSQL + Auth OTP + Storage)

### 1. Exécuter le schéma SQL
1. Créez un projet sur [https://supabase.com](https://supabase.com).
2. Allez dans **SQL Editor → New query**, collez l'intégralité de **`supabase/schema.sql`** et cliquez sur **Run**.

### 2. Activer l'affichage du code à 6 chiffres dans les emails Supabase
Par défaut, Supabase génère déjà un code à 6 chiffres (`{{ .Token }}`). Pour qu'il apparaisse clairement dans l'email reçu par vos administrateurs :
1. Dans Supabase, ouvrez **Authentication → Email Templates**.
2. Dans l'onglet **Confirm signup**, remplacez le corps du message par :
   ```html
   <h2>CARNET — Code de confirmation administrateur</h2>
   <p>Voici votre code de confirmation à 6 chiffres :</p>
   <p style="font-size: 28px; font-weight: bold; letter-spacing: 6px;">{{ .Token }}</p>
   <p>Après validation de ce code, votre demande sera soumise à l'approbation du Super Administrateur.</p>
   ```
3. Dans l'onglet **Reset Password**, remplacez le corps du message par :
   ```html
   <h2>CARNET — Réinitialisation de mot de passe</h2>
   <p>Voici votre code de sécurité à 6 chiffres pour choisir un nouveau mot de passe :</p>
   <p style="font-size: 28px; font-weight: bold; letter-spacing: 6px;">{{ .Token }}</p>
   ```
4. Cliquez sur **Save**.

### 3. Configurer votre fichier `.env`
Copiez `.env.example` en `.env` et renseignez vos clés publiques Supabase ainsi que vos slugs secrets personnalisés :
```env
VITE_SUPABASE_URL="https://votre-projet-id.supabase.co"
VITE_SUPABASE_ANON_KEY="votre-cle-publique-anon"
VITE_ADMIN_SECRET_SLUG="atelier-prive-k9m4"
VITE_SUPER_ADMIN_SECRET_SLUG="direction-carnet-x7v2"
```
Relancez `npm run dev` : créez votre premier compte sur `/atelier-prive-k9m4/creation-compte`, saisissez le code reçu par email, et vous serez immédiatement **Super Administrateur** !


---

## Nouveautés de cette version

- **Accueil** : boutons « Connexion Admin » (barre de navigation, bandeau en bas de page, pied de page).
- **Emails** : un email inexistant (domaine introuvable, jetable, faute de frappe) est refusé avec « Ce compte mail n'existe pas » ; un email déjà inscrit affiche « Cet email est déjà utilisé ».
- **Codes de confirmation dans la vraie boîte mail** :
  - avec **Supabase** : envoyés automatiquement par Supabase Auth (voir les modèles d'email plus haut) ;
  - en **mode aperçu local** : renseignez `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID`, `VITE_EMAILJS_PUBLIC_KEY` dans `.env` (compte gratuit sur emailjs.com, modèle avec `{{to_email}}`, `{{subject_line}}`, `{{message}}`, `{{code}}`). Sans cela, le code est affiché à l'écran (démo uniquement).
- **Produits** : catégorie en **champ libre** (créée automatiquement) ; bouton **« Vendu »** dans la création et la modification (badge « Vendu », panier et paiement désactivés, vente ajoutée aux transactions).
- **Super Admin** : pages **Historique d'activité** (qui a ajouté / modifié / supprimé / vendu un produit, gestion des comptes, connexions, paramètres) et **Transactions** (ventes, chiffre d'affaires net, annulations) ; **création de comptes** admin / super admin.
- **Méthodes de connexion** (admin et super admin) : mot de passe, **code reçu par email**, et **Google** (nécessite Supabase : activez le fournisseur Google dans *Authentication → Providers*).
- **Déconnexion** : une alerte de confirmation s'affiche avant de quitter.

> Base Supabase existante : relancez `supabase/schema.sql` (section 7, idempotente) pour ajouter `is_sold`, `activity_logs` et `transactions`.


## Mise à jour : espaces séparés, approbation, euros, descriptions

- **Espaces séparés** : l'espace Admin (catalogue) et l'espace Super Admin (comptes, descriptions, historique, transactions) ont chacun leur menu et leur mise en page. Aucun lien ni bouton ne mène au Super Admin : la connexion se fait uniquement via le **lien privé** `/direction-carnet-x7v2/connexion` (modifiable dans `.env`). Un compte Super Admin ne peut pas se connecter par la page Admin, et inversement.
- **Approbation obligatoire** : après la confirmation de l'email par code, tout compte (créé par lui-même ou par un Super Admin) reste « en attente » jusqu'à l'approbation du Super Admin.
- **Prix en euros (€)** : saisie `65` ou `65,50`, affichée « 65 € ». Les anciens prix en Ariary sont convertis automatiquement (1 € ≈ 5 000 Ar) ; pour Supabase, relancez la section 8 de `supabase/schema.sql`.
- **Descriptions** : le Super Admin modifie la description de chaque produit depuis l'onglet « Descriptions » (action enregistrée dans l'historique).


## Mise à jour : interface client, mode Admin/Super Admin, description du site, codes par email

- **Interface client** : bouton « Interface client » dans la barre du haut et le menu de l'admin et du super admin. Sur le site client, un bouton flottant **« Retour à l'administration »** n'apparaît que si une session admin est active.
- **Bascule** : le Super Admin utilise « Passer en mode Admin » (menu Super Admin) et « Revenir en mode Super Admin » (menu Admin, visible seulement pour lui).
- **Description du site** : le Super Admin modifie l'accroche et la description (accueil, pied de page, description du site) depuis l'onglet « Description du site ». La description des produits reste gérée par l'admin dans la fiche produit. Relancez la section 9 de `supabase/schema.sql` (Supabase).
- **Coordonnées bancaires supprimées** : seul le QR Code de paiement est affiché et configurable.
- **Email avec un CODE, pas un lien** : collez les modèles du dossier `supabase/email-templates/` dans Supabase (*Authentication → Email Templates*) : **Confirm signup**, **Magic Link** (connexion par code) et **Reset Password**. Ils utilisent `{{ .Token }}` et ne contiennent aucun `{{ .ConfirmationURL }}`. Pour EmailJS, utilisez `emailjs-template.html`.
