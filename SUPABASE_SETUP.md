# ROBYO23 — Configuration Supabase (Étape 1)

Ce guide permet de déployer et tester le schéma de base de données **ROBYO23** avant de passer à l'étape 2 (pages boutique).

## 1. Créer le projet Supabase
1. Créez un projet sur [supabase.com](https://supabase.com).
2. Récupérez vos clés dans **Project Settings → API** :
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` → `SUPABASE_SERVICE_ROLE_KEY` (secrète, serveur uniquement)
3. Copiez `.env.example` vers `.env.local` et renseignez vos clés.

## 2. Exécuter le schéma SQL
Ouvrez **SQL Editor** dans Supabase et exécutez dans l'ordre :
1. [`supabase/migrations/0001_initial_schema.sql`](supabase/migrations/0001_initial_schema.sql)
   - Crée les tables (`profiles`, `store_settings`, `categories`, `products`, `product_images`, `product_variants`, `favorites`, `orders`, `order_items`)
   - Active **Row Level Security (RLS)** sur toutes les tables
   - Crée le déclencheur automatique de profil utilisateur (`customer` par défaut) et la protection anti-élévation de rôle
   - Crée les fonctions RPC serveur : `create_cod_order` (calcul prix/livraison/total côté serveur + décrémentation stock atomique) et `admin_update_order_status` (restauration stock en cas d'annulation)
   - Configure le bucket Storage public `product-images` (écriture réservée aux admins, max 5 Mo, JPG/PNG/WebP/AVIF)
2. [`supabase/seed.sql`](supabase/seed.sql)
   - Insère les paramètres boutique (livraison 35 DH, offerte dès 499 DH)
   - Insère 6 catégories principales (`Femme`, `Homme`, `Enfant`, `Chaussures`, `Sacs`, `Soldes`) + 17 sous-catégories
   - Insère **18 produits PLACEHOLDER** clairement marqués (`is_placeholder = true`, description préfixée `[PLACEHOLDER]`, images `placehold.co`) avec variantes (tailles, couleurs, stock) et remises
3. [`supabase/verify_step1.sql`](supabase/verify_step1.sql)
   - Vérifie que RLS est actif partout
   - Vérifie les comptages de données, le calcul `sale_price_dh`, les policies et le bucket Storage
   - Exécute un test transactionnel (`ROLLBACK`) de `create_cod_order` (calcul serveur + frais de port + stock)

## 3. Promouvoir votre premier compte administrateur
Après avoir créé un compte utilisateur dans **Authentication → Users** (ou via l'inscription sur le site à l'étape 2) :

```sql
update public.profiles
set role = 'admin'
where id = (
  select id from auth.users where email = 'votre-email@exemple.ma'
);
```

## 4. Résumé des règles de sécurité (RLS)
| Table | Lecture publique | Client connecté | Admin |
| --- | --- | --- | --- |
| `categories`, `products`, `product_images`, `product_variants` | Actifs uniquement | Actifs uniquement | Lecture / Écriture complète |
| `store_settings` | Oui | Oui | Lecture / Écriture |
| `profiles` | Non | Son propre profil (rôle verrouillé) | Tous les profils |
| `favorites` | Non | Ses propres favoris (CRUD) | Ses propres favoris |
| `orders`, `order_items` | Non | **Ses propres commandes uniquement** | Lecture + mise à jour statut (via `/admin`) |
| Bucket `product-images` | Lecture | Lecture | Upload / Modification / Suppression |

> **Création de commande** : aucune insertion directe depuis le navigateur n'est autorisée sur `orders` / `order_items`. Toutes les commandes passent côté serveur par la fonction `create_cod_order` (réservée à `service_role`).
