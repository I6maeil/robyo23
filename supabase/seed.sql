-- =============================================================================
-- ROBYO23 — Seed Data (EXEMPLES / PLACEHOLDER)
-- Toutes les fiches produits et images ci-dessous sont des PLACEHOLDERS
-- clairement marqués (is_placeholder = true) à remplacer via /admin.
-- Ce script est idempotent (peut être relancé sans doublons).
-- =============================================================================

-- 1. Paramètres boutique
insert into public.store_settings (
  id,
  store_name,
  announcement_text,
  shipping_fee_dh,
  free_shipping_threshold_dh,
  contact_phone,
  contact_email
)
values (
  1,
  'ROBYO23',
  'Livraison partout au Maroc • Paiement à la livraison • Offerte dès 499 DH',
  35.00,
  499.00,
  '+212 6 00 00 00 00',
  'bonjour@robyo23.ma'
)
on conflict (id) do nothing;

-- 2. Catégories principales (menu principal)
insert into public.categories (name, slug, description, image_url, sort_order, is_promo)
values
  ('Femme', 'femme', 'Mode femme du quotidien et pièces élégantes pour toutes les saisons.', 'https://placehold.co/800x1000/B85A3A/FAF6F0?text=ROBYO23%0AFEMME', 1, false),
  ('Homme', 'homme', 'Essentiels homme : coupes modernes, matières confortables.', 'https://placehold.co/800x1000/1B2A4A/FAF6F0?text=ROBYO23%0AHOMME', 2, false),
  ('Enfant', 'enfant', 'Tenues pratiques et résistantes pour fille, garçon et bébé.', 'https://placehold.co/800x1000/5A6B4C/FAF6F0?text=ROBYO23%0AENFANT', 3, false),
  ('Chaussures', 'chaussures', 'Baskets, sandales et bottines pour toute la famille.', 'https://placehold.co/800x1000/6E4C3B/FAF6F0?text=ROBYO23%0ACHAUSSURES', 4, false),
  ('Sacs', 'sacs', 'Sacs à main, cabas et sacs à dos pensés pour la vie active.', 'https://placehold.co/800x1000/8A6D4B/FAF6F0?text=ROBYO23%0ASACS', 5, false),
  ('Soldes', 'soldes', 'Sélection de promotions jusqu''à -40% sur la collection famille.', 'https://placehold.co/800x1000/9E2A2B/FAF6F0?text=ROBYO23%0ASOLDES', 6, true)
on conflict (slug) do nothing;

-- 3. Sous-catégories
do $$
declare
  v_femme uuid;
  v_homme uuid;
  v_enfant uuid;
  v_chaussures uuid;
  v_sacs uuid;
begin
  select id into v_femme from public.categories where slug = 'femme';
  select id into v_homme from public.categories where slug = 'homme';
  select id into v_enfant from public.categories where slug = 'enfant';
  select id into v_chaussures from public.categories where slug = 'chaussures';
  select id into v_sacs from public.categories where slug = 'sacs';

  insert into public.categories (name, slug, description, parent_id, sort_order)
  values
    ('Robes & Combinaisons', 'femme-robes', 'Robes fluides, midi et longues.', v_femme, 1),
    ('Hauts & Chemises', 'femme-hauts', 'Blouses, chemises et t-shirts.', v_femme, 2),
    ('Pantalons & Jeans', 'femme-pantalons', 'Coupes droites, larges et taille haute.', v_femme, 3),
    ('Vestes & Maille', 'femme-vestes', 'Blazers, trenchs et pulls doux.', v_femme, 4),

    ('T-shirts & Polos', 'homme-tshirts', 'Basiques en coton peigné.', v_homme, 1),
    ('Chemises', 'homme-chemises', 'Lin, popeline et oxford.', v_homme, 2),
    ('Pantalons & Jeans', 'homme-pantalons', 'Chinos et jeans stretch.', v_homme, 3),
    ('Vestes & Pulls', 'homme-vestes', 'Surchemises, sweats et vestes légères.', v_homme, 4),

    ('Fille', 'enfant-fille', 'Collections fille de 3 à 14 ans.', v_enfant, 1),
    ('Garçon', 'enfant-garcon', 'Collections garçon de 3 à 14 ans.', v_enfant, 2),
    ('Bébé', 'enfant-bebe', 'Douceur et confort de 3 à 24 mois.', v_enfant, 3),

    ('Baskets', 'chaussures-baskets', 'Sneakers du quotidien.', v_chaussures, 1),
    ('Sandales', 'chaussures-sandales', 'Sandales d''été et mules.', v_chaussures, 2),
    ('Bottines & Mocassins', 'chaussures-bottines', 'Modèles ville et mi-saison.', v_chaussures, 3),

    ('Sacs à main', 'sacs-a-main', 'Bandoulières et pochettes.', v_sacs, 1),
    ('Cabas', 'sacs-cabas', 'Grands formats pratiques.', v_sacs, 2),
    ('Sacs à dos', 'sacs-a-dos', 'Pour la ville, les cours et les voyages.', v_sacs, 3)
  on conflict (slug) do nothing;
end;
$$;

-- 4. Produits PLACEHOLDER (18 articles famille : vêtements, chaussures, sacs)
do $$
declare
  c_femme_robes uuid := (select id from public.categories where slug = 'femme-robes');
  c_femme_hauts uuid := (select id from public.categories where slug = 'femme-hauts');
  c_femme_pantalons uuid := (select id from public.categories where slug = 'femme-pantalons');
  c_femme_vestes uuid := (select id from public.categories where slug = 'femme-vestes');
  c_homme_tshirts uuid := (select id from public.categories where slug = 'homme-tshirts');
  c_homme_chemises uuid := (select id from public.categories where slug = 'homme-chemises');
  c_homme_pantalons uuid := (select id from public.categories where slug = 'homme-pantalons');
  c_homme_vestes uuid := (select id from public.categories where slug = 'homme-vestes');
  c_enfant_fille uuid := (select id from public.categories where slug = 'enfant-fille');
  c_enfant_garcon uuid := (select id from public.categories where slug = 'enfant-garcon');
  c_enfant_bebe uuid := (select id from public.categories where slug = 'enfant-bebe');
  c_baskets uuid := (select id from public.categories where slug = 'chaussures-baskets');
  c_sandales uuid := (select id from public.categories where slug = 'chaussures-sandales');
  c_bottines uuid := (select id from public.categories where slug = 'chaussures-bottines');
  c_sac_main uuid := (select id from public.categories where slug = 'sacs-a-main');
  c_sac_cabas uuid := (select id from public.categories where slug = 'sacs-cabas');
  c_sac_dos uuid := (select id from public.categories where slug = 'sacs-a-dos');

  v_pid uuid;

  -- Helper inline inserts are kept explicit for full readability
begin
  -- FEMME 1
  insert into public.products (category_id, name, slug, description, material, base_price_dh, discount_percent, is_new_arrival, is_featured, is_placeholder)
  values (c_femme_robes, 'Robe midi ceinturée en lin mélangé', 'robe-midi-ceinturee-lin-femme', '[PLACEHOLDER] Robe midi fluide avec ceinture à nouer, col chemise et manches 3/4. Idéale pour la mi-saison.', '55% lin, 45% viscose', 349.00, 0, true, true, true)
  on conflict (slug) do nothing returning id into v_pid;
  if v_pid is not null then
    insert into public.product_images (product_id, color_name, url, alt_text, sort_order, is_primary) values
      (v_pid, 'Terracotta', 'https://placehold.co/800x1000/B85A3A/FAF6F0?text=PLACEHOLDER%0ARobe+Midi+Terracotta', 'Robe midi terracotta [PLACEHOLDER]', 1, true),
      (v_pid, 'Écru', 'https://placehold.co/800x1000/EDE6DA/1C1C1C?text=PLACEHOLDER%0ARobe+Midi+Ecru', 'Robe midi écru [PLACEHOLDER]', 2, false);
    insert into public.product_variants (product_id, sku, size, color_name, color_hex, stock) values
      (v_pid, 'RB23-FM01-S-TER', 'S', 'Terracotta', '#B85A3A', 12),
      (v_pid, 'RB23-FM01-M-TER', 'M', 'Terracotta', '#B85A3A', 15),
      (v_pid, 'RB23-FM01-L-TER', 'L', 'Terracotta', '#B85A3A', 9),
      (v_pid, 'RB23-FM01-S-ECR', 'S', 'Écru', '#EDE6DA', 8),
      (v_pid, 'RB23-FM01-M-ECR', 'M', 'Écru', '#EDE6DA', 11),
      (v_pid, 'RB23-FM01-L-ECR', 'L', 'Écru', '#EDE6DA', 6);
  end if;

  -- FEMME 2 (Promo)
  insert into public.products (category_id, name, slug, description, material, base_price_dh, discount_percent, is_new_arrival, is_featured, is_placeholder)
  values (c_femme_hauts, 'Chemise satinée col lavallière', 'chemise-satinee-col-lavalliere', '[PLACEHOLDER] Chemise fluide à effet satiné avec détail noué au col. Coupe droite élégante.', '100% polyester recyclé', 229.00, 20, false, true, true)
  on conflict (slug) do nothing returning id into v_pid;
  if v_pid is not null then
    insert into public.product_images (product_id, color_name, url, alt_text, sort_order, is_primary) values
      (v_pid, 'Bleu marine', 'https://placehold.co/800x1000/1B2A4A/FAF6F0?text=PLACEHOLDER%0AChemise+Marine', 'Chemise bleu marine [PLACEHOLDER]', 1, true),
      (v_pid, 'Ivoire', 'https://placehold.co/800x1000/F6F2EA/1C1C1C?text=PLACEHOLDER%0AChemise+Ivoire', 'Chemise ivoire [PLACEHOLDER]', 2, false);
    insert into public.product_variants (product_id, sku, size, color_name, color_hex, stock) values
      (v_pid, 'RB23-FM02-XS-MAR', 'XS', 'Bleu marine', '#1B2A4A', 5),
      (v_pid, 'RB23-FM02-S-MAR', 'S', 'Bleu marine', '#1B2A4A', 10),
      (v_pid, 'RB23-FM02-M-MAR', 'M', 'Bleu marine', '#1B2A4A', 14),
      (v_pid, 'RB23-FM02-L-MAR', 'L', 'Bleu marine', '#1B2A4A', 7),
      (v_pid, 'RB23-FM02-M-IVO', 'M', 'Ivoire', '#F6F2EA', 9);
  end if;

  -- FEMME 3
  insert into public.products (category_id, name, slug, description, material, base_price_dh, discount_percent, is_new_arrival, is_featured, is_placeholder)
  values (c_femme_pantalons, 'Pantalon large taille haute plissé', 'pantalon-large-taille-haute-plisse', '[PLACEHOLDER] Pantalon à pinces fluide, poches latérales et tombé impeccable.', '78% polyester, 18% viscose, 4% élasthanne', 279.00, 0, true, false, true)
  on conflict (slug) do nothing returning id into v_pid;
  if v_pid is not null then
    insert into public.product_images (product_id, color_name, url, alt_text, sort_order, is_primary) values
      (v_pid, 'Noir', 'https://placehold.co/800x1000/1F1F1F/FAF6F0?text=PLACEHOLDER%0APantalon+Noir', 'Pantalon large noir [PLACEHOLDER]', 1, true),
      (v_pid, 'Sable', 'https://placehold.co/800x1000/CBB99F/1C1C1C?text=PLACEHOLDER%0APantalon+Sable', 'Pantalon large sable [PLACEHOLDER]', 2, false);
    insert into public.product_variants (product_id, sku, size, color_name, color_hex, stock) values
      (v_pid, 'RB23-FM03-S-NOI', 'S', 'Noir', '#1F1F1F', 10),
      (v_pid, 'RB23-FM03-M-NOI', 'M', 'Noir', '#1F1F1F', 16),
      (v_pid, 'RB23-FM03-L-NOI', 'L', 'Noir', '#1F1F1F', 8),
      (v_pid, 'RB23-FM03-M-SAB', 'M', 'Sable', '#CBB99F', 12);
  end if;

  -- FEMME 4 (Promo)
  insert into public.products (category_id, name, slug, description, material, base_price_dh, discount_percent, is_new_arrival, is_featured, is_placeholder)
  values (c_femme_vestes, 'Blazer structuré coupe droite', 'blazer-structure-coupe-droite', '[PLACEHOLDER] Blazer intemporel doublé, fermeture deux boutons et poches passepoilées.', '65% polyester, 35% viscose', 499.00, 30, false, true, true)
  on conflict (slug) do nothing returning id into v_pid;
  if v_pid is not null then
    insert into public.product_images (product_id, color_name, url, alt_text, sort_order, is_primary) values
      (v_pid, 'Olive', 'https://placehold.co/800x1000/5A6B4C/FAF6F0?text=PLACEHOLDER%0ABlazer+Olive', 'Blazer olive [PLACEHOLDER]', 1, true);
    insert into public.product_variants (product_id, sku, size, color_name, color_hex, stock) values
      (v_pid, 'RB23-FM04-S-OLI', 'S', 'Olive', '#5A6B4C', 6),
      (v_pid, 'RB23-FM04-M-OLI', 'M', 'Olive', '#5A6B4C', 10),
      (v_pid, 'RB23-FM04-L-OLI', 'L', 'Olive', '#5A6B4C', 4);
  end if;

  -- HOMME 1
  insert into public.products (category_id, name, slug, description, material, base_price_dh, discount_percent, is_new_arrival, is_featured, is_placeholder)
  values (c_homme_tshirts, 'Polo en maille piquée coton bio', 'polo-maille-piquee-coton-bio', '[PLACEHOLDER] Polo essentiel à col boutonné, coupe regular confortable et respirante.', '100% coton biologique', 169.00, 0, true, false, true)
  on conflict (slug) do nothing returning id into v_pid;
  if v_pid is not null then
    insert into public.product_images (product_id, color_name, url, alt_text, sort_order, is_primary) values
      (v_pid, 'Bleu marine', 'https://placehold.co/800x1000/1B2A4A/FAF6F0?text=PLACEHOLDER%0APolo+Marine', 'Polo bleu marine [PLACEHOLDER]', 1, true),
      (v_pid, 'Blanc', 'https://placehold.co/800x1000/F5F5F2/1C1C1C?text=PLACEHOLDER%0APolo+Blanc', 'Polo blanc [PLACEHOLDER]', 2, false);
    insert into public.product_variants (product_id, sku, size, color_name, color_hex, stock) values
      (v_pid, 'RB23-HM01-M-MAR', 'M', 'Bleu marine', '#1B2A4A', 20),
      (v_pid, 'RB23-HM01-L-MAR', 'L', 'Bleu marine', '#1B2A4A', 18),
      (v_pid, 'RB23-HM01-XL-MAR', 'XL', 'Bleu marine', '#1B2A4A', 10),
      (v_pid, 'RB23-HM01-M-BLA', 'M', 'Blanc', '#F5F5F2', 14),
      (v_pid, 'RB23-HM01-L-BLA', 'L', 'Blanc', '#F5F5F2', 12);
  end if;

  -- HOMME 2
  insert into public.products (category_id, name, slug, description, material, base_price_dh, discount_percent, is_new_arrival, is_featured, is_placeholder)
  values (c_homme_chemises, 'Chemise casual col mao en lin', 'chemise-casual-col-mao-lin', '[PLACEHOLDER] Chemise légère à col officier, parfaite pour un look habillé ou décontracté.', '100% lin', 259.00, 0, true, true, true)
  on conflict (slug) do nothing returning id into v_pid;
  if v_pid is not null then
    insert into public.product_images (product_id, color_name, url, alt_text, sort_order, is_primary) values
      (v_pid, 'Écru', 'https://placehold.co/800x1000/EAE2D3/1C1C1C?text=PLACEHOLDER%0AChemise+Lin+Ecru', 'Chemise lin écru [PLACEHOLDER]', 1, true),
      (v_pid, 'Bleu ciel', 'https://placehold.co/800x1000/8DA9C4/1C1C1C?text=PLACEHOLDER%0AChemise+Bleu+Ciel', 'Chemise bleu ciel [PLACEHOLDER]', 2, false);
    insert into public.product_variants (product_id, sku, size, color_name, color_hex, stock) values
      (v_pid, 'RB23-HM02-S-ECR', 'S', 'Écru', '#EAE2D3', 8),
      (v_pid, 'RB23-HM02-M-ECR', 'M', 'Écru', '#EAE2D3', 14),
      (v_pid, 'RB23-HM02-L-ECR', 'L', 'Écru', '#EAE2D3', 12),
      (v_pid, 'RB23-HM02-XL-ECR', 'XL', 'Écru', '#EAE2D3', 6),
      (v_pid, 'RB23-HM02-L-CIE', 'L', 'Bleu ciel', '#8DA9C4', 9);
  end if;

  -- HOMME 3 (Promo)
  insert into public.products (category_id, name, slug, description, material, base_price_dh, discount_percent, is_new_arrival, is_featured, is_placeholder)
  values (c_homme_pantalons, 'Chino stretch coupe slim', 'chino-stretch-coupe-slim', '[PLACEHOLDER] Pantalon chino en gabardine douce avec une touche d''élasthanne.', '98% coton, 2% élasthanne', 289.00, 25, false, false, true)
  on conflict (slug) do nothing returning id into v_pid;
  if v_pid is not null then
    insert into public.product_images (product_id, color_name, url, alt_text, sort_order, is_primary) values
      (v_pid, 'Kaki', 'https://placehold.co/800x1000/6B6E52/FAF6F0?text=PLACEHOLDER%0AChino+Kaki', 'Chino kaki [PLACEHOLDER]', 1, true),
      (v_pid, 'Camel', 'https://placehold.co/800x1000/B08968/FAF6F0?text=PLACEHOLDER%0AChino+Camel', 'Chino camel [PLACEHOLDER]', 2, false);
    insert into public.product_variants (product_id, sku, size, color_name, color_hex, stock) values
      (v_pid, 'RB23-HM03-38-KAK', '38', 'Kaki', '#6B6E52', 7),
      (v_pid, 'RB23-HM03-40-KAK', '40', 'Kaki', '#6B6E52', 13),
      (v_pid, 'RB23-HM03-42-KAK', '42', 'Kaki', '#6B6E52', 11),
      (v_pid, 'RB23-HM03-44-KAK', '44', 'Kaki', '#6B6E52', 5),
      (v_pid, 'RB23-HM03-42-CAM', '42', 'Camel', '#B08968', 8);
  end if;

  -- HOMME 4
  insert into public.products (category_id, name, slug, description, material, base_price_dh, discount_percent, is_new_arrival, is_featured, is_placeholder)
  values (c_homme_vestes, 'Surchemise en sergé épais', 'surchemise-serge-epais', '[PLACEHOLDER] Surchemise polyvalente à deux poches poitrine boutonnées.', '100% coton sergé', 399.00, 0, true, false, true)
  on conflict (slug) do nothing returning id into v_pid;
  if v_pid is not null then
    insert into public.product_images (product_id, color_name, url, alt_text, sort_order, is_primary) values
      (v_pid, 'Charbon', 'https://placehold.co/800x1000/33353A/FAF6F0?text=PLACEHOLDER%0ASurchemise+Charbon', 'Surchemise charbon [PLACEHOLDER]', 1, true);
    insert into public.product_variants (product_id, sku, size, color_name, color_hex, stock) values
      (v_pid, 'RB23-HM04-M-CHA', 'M', 'Charbon', '#33353A', 10),
      (v_pid, 'RB23-HM04-L-CHA', 'L', 'Charbon', '#33353A', 12),
      (v_pid, 'RB23-HM04-XL-CHA', 'XL', 'Charbon', '#33353A', 7);
  end if;

  -- ENFANT 1 (Fille)
  insert into public.products (category_id, name, slug, description, material, base_price_dh, discount_percent, is_new_arrival, is_featured, is_placeholder)
  values (c_enfant_fille, 'Robe patineuse brodée fille', 'robe-patineuse-brodee-fille', '[PLACEHOLDER] Robe légère à volants et broderies florales, doublure 100% coton.', '100% coton', 189.00, 0, true, true, true)
  on conflict (slug) do nothing returning id into v_pid;
  if v_pid is not null then
    insert into public.product_images (product_id, color_name, url, alt_text, sort_order, is_primary) values
      (v_pid, 'Rose argile', 'https://placehold.co/800x1000/C98C82/FAF6F0?text=PLACEHOLDER%0ARobe+Fille+Rose', 'Robe fille rose argile [PLACEHOLDER]', 1, true);
    insert into public.product_variants (product_id, sku, size, color_name, color_hex, stock) values
      (v_pid, 'RB23-EN01-4A-ROS', '4 ans', 'Rose argile', '#C98C82', 9),
      (v_pid, 'RB23-EN01-6A-ROS', '6 ans', 'Rose argile', '#C98C82', 11),
      (v_pid, 'RB23-EN01-8A-ROS', '8 ans', 'Rose argile', '#C98C82', 10),
      (v_pid, 'RB23-EN01-10A-ROS', '10 ans', 'Rose argile', '#C98C82', 6);
  end if;

  -- ENFANT 2 (Garçon, Promo)
  insert into public.products (category_id, name, slug, description, material, base_price_dh, discount_percent, is_new_arrival, is_featured, is_placeholder)
  values (c_enfant_garcon, 'Ensemble sweat & jogger garçon', 'ensemble-sweat-jogger-garcon', '[PLACEHOLDER] Ensemble 2 pièces en molleton doux, taille élastiquée avec cordon.', '80% coton, 20% polyester', 219.00, 15, false, false, true)
  on conflict (slug) do nothing returning id into v_pid;
  if v_pid is not null then
    insert into public.product_images (product_id, color_name, url, alt_text, sort_order, is_primary) values
      (v_pid, 'Bleu ardoise', 'https://placehold.co/800x1000/4A5D73/FAF6F0?text=PLACEHOLDER%0AEnsemble+Garcon', 'Ensemble garçon bleu ardoise [PLACEHOLDER]', 1, true);
    insert into public.product_variants (product_id, sku, size, color_name, color_hex, stock) values
      (v_pid, 'RB23-EN02-4A-ARD', '4 ans', 'Bleu ardoise', '#4A5D73', 10),
      (v_pid, 'RB23-EN02-6A-ARD', '6 ans', 'Bleu ardoise', '#4A5D73', 12),
      (v_pid, 'RB23-EN02-8A-ARD', '8 ans', 'Bleu ardoise', '#4A5D73', 8),
      (v_pid, 'RB23-EN02-12A-ARD', '12 ans', 'Bleu ardoise', '#4A5D73', 5);
  end if;

  -- ENFANT 3 (Bébé)
  insert into public.products (category_id, name, slug, description, material, base_price_dh, discount_percent, is_new_arrival, is_featured, is_placeholder)
  values (c_enfant_bebe, 'Barboteuse côtelée bébé', 'barboteuse-cotelee-bebe', '[PLACEHOLDER] Barboteuse douce à pressions entrejambe pour un habillage facile.', '95% coton bio, 5% élasthanne', 129.00, 0, true, false, true)
  on conflict (slug) do nothing returning id into v_pid;
  if v_pid is not null then
    insert into public.product_images (product_id, color_name, url, alt_text, sort_order, is_primary) values
      (v_pid, 'Sauge', 'https://placehold.co/800x1000/98A894/FAF6F0?text=PLACEHOLDER%0ABarboteuse+Sauge', 'Barboteuse sauge [PLACEHOLDER]', 1, true);
    insert into public.product_variants (product_id, sku, size, color_name, color_hex, stock) values
      (v_pid, 'RB23-EN03-6M-SAU', '6 mois', 'Sauge', '#98A894', 10),
      (v_pid, 'RB23-EN03-12M-SAU', '12 mois', 'Sauge', '#98A894', 12),
      (v_pid, 'RB23-EN03-18M-SAU', '18 mois', 'Sauge', '#98A894', 9);
  end if;

  -- CHAUSSURES 1
  insert into public.products (category_id, name, slug, description, material, base_price_dh, discount_percent, is_new_arrival, is_featured, is_placeholder)
  values (c_baskets, 'Baskets urbaines semelle gomme', 'baskets-urbaines-semelle-gomme', '[PLACEHOLDER] Sneakers basses mixtes avec empiècements suédés et semelle amortissante.', 'Synthétique & textile respirant', 399.00, 0, true, true, true)
  on conflict (slug) do nothing returning id into v_pid;
  if v_pid is not null then
    insert into public.product_images (product_id, color_name, url, alt_text, sort_order, is_primary) values
      (v_pid, 'Écru', 'https://placehold.co/800x1000/E6DDD0/1C1C1C?text=PLACEHOLDER%0ABaskets+Ecru', 'Baskets urbaines écru [PLACEHOLDER]', 1, true),
      (v_pid, 'Noir', 'https://placehold.co/800x1000/1E1E1E/FAF6F0?text=PLACEHOLDER%0ABaskets+Noir', 'Baskets urbaines noir [PLACEHOLDER]', 2, false);
    insert into public.product_variants (product_id, sku, size, color_name, color_hex, stock) values
      (v_pid, 'RB23-CH01-38-ECR', '38', 'Écru', '#E6DDD0', 6),
      (v_pid, 'RB23-CH01-39-ECR', '39', 'Écru', '#E6DDD0', 9),
      (v_pid, 'RB23-CH01-40-ECR', '40', 'Écru', '#E6DDD0', 11),
      (v_pid, 'RB23-CH01-41-ECR', '41', 'Écru', '#E6DDD0', 8),
      (v_pid, 'RB23-CH01-42-NOI', '42', 'Noir', '#1E1E1E', 10),
      (v_pid, 'RB23-CH01-43-NOI', '43', 'Noir', '#1E1E1E', 7);
  end if;

  -- CHAUSSURES 2 (Promo)
  insert into public.products (category_id, name, slug, description, material, base_price_dh, discount_percent, is_new_arrival, is_featured, is_placeholder)
  values (c_sandales, 'Sandales plates brides croisées', 'sandales-plates-brides-croisees', '[PLACEHOLDER] Sandales estivales à semelle confort légèrement matelassée.', 'Simili cuir grainé', 199.00, 35, false, false, true)
  on conflict (slug) do nothing returning id into v_pid;
  if v_pid is not null then
    insert into public.product_images (product_id, color_name, url, alt_text, sort_order, is_primary) values
      (v_pid, 'Cognac', 'https://placehold.co/800x1000/8F4E2B/FAF6F0?text=PLACEHOLDER%0ASandales+Cognac', 'Sandales cognac [PLACEHOLDER]', 1, true);
    insert into public.product_variants (product_id, sku, size, color_name, color_hex, stock) values
      (v_pid, 'RB23-CH02-36-COG', '36', 'Cognac', '#8F4E2B', 5),
      (v_pid, 'RB23-CH02-37-COG', '37', 'Cognac', '#8F4E2B', 8),
      (v_pid, 'RB23-CH02-38-COG', '38', 'Cognac', '#8F4E2B', 10),
      (v_pid, 'RB23-CH02-39-COG', '39', 'Cognac', '#8F4E2B', 7),
      (v_pid, 'RB23-CH02-40-COG', '40', 'Cognac', '#8F4E2B', 4);
  end if;

  -- CHAUSSURES 3
  insert into public.products (category_id, name, slug, description, material, base_price_dh, discount_percent, is_new_arrival, is_featured, is_placeholder)
  values (c_bottines, 'Bottines Chelsea semelle crantée', 'bottines-chelsea-semelle-crantee', '[PLACEHOLDER] Bottines faciles à enfiler avec élastiques latéraux et semelle antidérapante.', 'Simili cuir mat', 449.00, 0, true, false, true)
  on conflict (slug) do nothing returning id into v_pid;
  if v_pid is not null then
    insert into public.product_images (product_id, color_name, url, alt_text, sort_order, is_primary) values
      (v_pid, 'Noir', 'https://placehold.co/800x1000/1A1A1A/FAF6F0?text=PLACEHOLDER%0ABottines+Noir', 'Bottines Chelsea noir [PLACEHOLDER]', 1, true);
    insert into public.product_variants (product_id, sku, size, color_name, color_hex, stock) values
      (v_pid, 'RB23-CH03-37-NOI', '37', 'Noir', '#1A1A1A', 5),
      (v_pid, 'RB23-CH03-38-NOI', '38', 'Noir', '#1A1A1A', 8),
      (v_pid, 'RB23-CH03-39-NOI', '39', 'Noir', '#1A1A1A', 9),
      (v_pid, 'RB23-CH03-40-NOI', '40', 'Noir', '#1A1A1A', 6);
  end if;

  -- SACS 1
  insert into public.products (category_id, name, slug, description, material, base_price_dh, discount_percent, is_new_arrival, is_featured, is_placeholder)
  values (c_sac_main, 'Sac bandoulière structuré boucle dorée', 'sac-bandouliere-boucle-doree', '[PLACEHOLDER] Sac à main compact avec bandoulière réglable et poche zippée intérieure.', 'Simili cuir grainé premium', 299.00, 0, true, true, true)
  on conflict (slug) do nothing returning id into v_pid;
  if v_pid is not null then
    insert into public.product_images (product_id, color_name, url, alt_text, sort_order, is_primary) values
      (v_pid, 'Noir', 'https://placehold.co/800x1000/202020/FAF6F0?text=PLACEHOLDER%0ASac+Bandouliere+Noir', 'Sac bandoulière noir [PLACEHOLDER]', 1, true),
      (v_pid, 'Bordeaux', 'https://placehold.co/800x1000/6A2431/FAF6F0?text=PLACEHOLDER%0ASac+Bordeaux', 'Sac bandoulière bordeaux [PLACEHOLDER]', 2, false);
    insert into public.product_variants (product_id, sku, size, color_name, color_hex, stock) values
      (v_pid, 'RB23-SC01-UNI-NOI', 'Unique', 'Noir', '#202020', 14),
      (v_pid, 'RB23-SC01-UNI-BOR', 'Unique', 'Bordeaux', '#6A2431', 9);
  end if;

  -- SACS 2 (Promo)
  insert into public.products (category_id, name, slug, description, material, base_price_dh, discount_percent, is_new_arrival, is_featured, is_placeholder)
  values (c_sac_cabas, 'Grand cabas souple quotidien', 'grand-cabas-souple-quotidien', '[PLACEHOLDER] Cabas spacieux pouvant accueillir un ordinateur 14 pouces et vos essentiels.', 'Toile enduite résistante', 249.00, 20, false, false, true)
  on conflict (slug) do nothing returning id into v_pid;
  if v_pid is not null then
    insert into public.product_images (product_id, color_name, url, alt_text, sort_order, is_primary) values
      (v_pid, 'Camel', 'https://placehold.co/800x1000/A67C52/FAF6F0?text=PLACEHOLDER%0ACabas+Camel', 'Cabas camel [PLACEHOLDER]', 1, true);
    insert into public.product_variants (product_id, sku, size, color_name, color_hex, stock) values
      (v_pid, 'RB23-SC02-UNI-CAM', 'Unique', 'Camel', '#A67C52', 11);
  end if;

  -- SACS 3
  insert into public.products (category_id, name, slug, description, material, base_price_dh, discount_percent, is_new_arrival, is_featured, is_placeholder)
  values (c_sac_dos, 'Sac à dos urbain imperméable', 'sac-a-dos-urbain-impermeable', '[PLACEHOLDER] Sac à dos multipoches avec compartiment ordinateur rembourré et dos respirant.', 'Nylon déperlant', 329.00, 0, true, false, true)
  on conflict (slug) do nothing returning id into v_pid;
  if v_pid is not null then
    insert into public.product_images (product_id, color_name, url, alt_text, sort_order, is_primary) values
      (v_pid, 'Bleu marine', 'https://placehold.co/800x1000/1B2A4A/FAF6F0?text=PLACEHOLDER%0ASac+a+Dos+Marine', 'Sac à dos bleu marine [PLACEHOLDER]', 1, true),
      (v_pid, 'Olive', 'https://placehold.co/800x1000/5A6B4C/FAF6F0?text=PLACEHOLDER%0ASac+a+Dos+Olive', 'Sac à dos olive [PLACEHOLDER]', 2, false);
    insert into public.product_variants (product_id, sku, size, color_name, color_hex, stock) values
      (v_pid, 'RB23-SC03-UNI-MAR', 'Unique', 'Bleu marine', '#1B2A4A', 13),
      (v_pid, 'RB23-SC03-UNI-OLI', 'Unique', 'Olive', '#5A6B4C', 8);
  end if;

  -- SACS 4 (Promo forte pour section Soldes)
  insert into public.products (category_id, name, slug, description, material, base_price_dh, discount_percent, is_new_arrival, is_featured, is_placeholder)
  values (c_sac_main, 'Pochette tressée soirée', 'pochette-tressee-soiree', '[PLACEHOLDER] Pochette texturée avec chaînette amovible pour vos sorties.', 'Simili cuir tressé', 189.00, 40, false, true, true)
  on conflict (slug) do nothing returning id into v_pid;
  if v_pid is not null then
    insert into public.product_images (product_id, color_name, url, alt_text, sort_order, is_primary) values
      (v_pid, 'Doré mat', 'https://placehold.co/800x1000/C2A15D/1C1C1C?text=PLACEHOLDER%0APochette+Doree', 'Pochette doré mat [PLACEHOLDER]', 1, true);
    insert into public.product_variants (product_id, sku, size, color_name, color_hex, stock) values
      (v_pid, 'RB23-SC04-UNI-DOR', 'Unique', 'Doré mat', '#C2A15D', 7);
  end if;
end;
$$;
