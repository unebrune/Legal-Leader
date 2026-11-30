# Espace admin LegalLeader — installation

Adresse : **https://www.legal-leader.fr/admin**

## 1. Supabase (une seule fois)

1. Ouvrir le projet Supabase du site → **SQL Editor** → **New query**.
2. Coller le contenu de `supabase/admin.sql` → **Run**.
3. Nouvelle requête : coller `supabase/seed-articles.sql` → **Run** (importe les 3 articles actuels).
4. **Authentication → Users → Add user → Create new user** : email + mot de passe de la cliente, cocher « Auto Confirm User ».
5. Dans SQL Editor, autoriser cet email (remplacer l'adresse) :
   ```sql
   insert into public.admins (email) values ('contact@legal-leader.fr');
   ```

## 2. Vercel

**Settings → Environment Variables** : vérifier que ces 2 variables existent (Supabase → Project Settings → API) :

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Si tu les ajoutes maintenant : **Deployments → … → Redeploy**.

## 3. Ce que la cliente peut faire

- **Tableau de bord** : nouvelles demandes, demandes en cours, articles publiés.
- **Demandes** : toutes les demandes du formulaire de contact, statut (Nouvelle / En cours / Traitée / Archivée), notes internes, réponse email ou WhatsApp en un clic.
- **Actualités** : créer, modifier, masquer, supprimer un article ; envoyer l'image depuis son ordinateur ; aperçu avant publication.
- **Textes du site** : Accueil, À propos, Services, Actualités, Contact, bloc « Prochaine étape ». Bouton « Texte d'origine » pour annuler.

Les modifications apparaissent sur le site immédiatement après « Enregistrer ».

## Sécurité

- `/admin` exige une connexion ; seules les adresses de la table `admins` y accèdent.
- Les règles Supabase (RLS) empêchent toute modification par un visiteur, même en contournant le site.
- `/admin` est exclu de Google (robots.txt + noindex).

## Sans Supabase configuré

Le site continue de fonctionner normalement avec les textes et articles actuels : rien ne casse si l'étape 1 n'est pas encore faite.
