-- =============================================================================
-- ROBYO23 — Requêtes de vérification (Étape 1)
-- Exécutez ce script dans Supabase SQL Editor après la migration et le seed.
-- =============================================================================

-- 1. Vérifier les tables et que Row Level Security (RLS) est bien activé
select
  schemaname,
  tablename,
  rowsecurity as rls_enabled
from pg_tables
where schemaname = 'public'
order by tablename;

-- 2. Compter les données de seed
select 'categories (principales)' as table_name, count(*) from public.categories where parent_id is null
union all
select 'categories (sous-catégories)', count(*) from public.categories where parent_id is not null
union all
select 'products (placeholder)', count(*) from public.products where is_placeholder = true
union all
select 'products (en promotion)', count(*) from public.products where discount_percent > 0
union all
select 'product_variants', count(*) from public.product_variants
union all
select 'product_images', count(*) from public.product_images
union all
select 'store_settings', count(*) from public.store_settings;

-- 3. Vérifier le calcul automatique de sale_price_dh
select
  name,
  base_price_dh,
  discount_percent,
  sale_price_dh
from public.products
where discount_percent > 0
order by discount_percent desc;

-- 4. Vérifier les policies RLS
select
  tablename,
  policyname,
  cmd
from pg_policies
where schemaname = 'public'
order by tablename, policyname;

-- 5. Vérifier le bucket Storage "product-images"
select id, name, public, file_size_limit, allowed_mime_types
from storage.buckets
where id = 'product-images';

-- 6. Test transactionnel (ROLLBACK) du calcul serveur de commande & décrémentation stock
begin;
  do $$
  declare
    v_variant_id uuid;
    v_stock_before integer;
    v_stock_after integer;
    v_result jsonb;
  begin
    select pv.id, pv.stock
      into v_variant_id, v_stock_before
    from public.product_variants pv
    join public.products p on p.id = pv.product_id
    where p.slug = 'chemise-satinee-col-lavalliere'
      and pv.stock >= 2
    limit 1;

    v_result := public.create_cod_order(
      'Client Test ROBYO23',
      '0612345678',
      'Casablanca',
      '12 Rue de la Liberté, Quartier Gauthier',
      jsonb_build_array(jsonb_build_object('variant_id', v_variant_id, 'quantity', 2)),
      null,
      'Test étape 1'
    );

    select stock into v_stock_after from public.product_variants where id = v_variant_id;

    raise notice 'Commande test créée (sera annulée par ROLLBACK) : %', v_result;
    raise notice 'Stock avant : %, Stock après : %', v_stock_before, v_stock_after;

    assert v_stock_after = v_stock_before - 2, 'La décrémentation de stock a échoué !';
    assert (v_result ->> 'shipping_dh')::numeric = 35.00, 'Frais de livraison attendus : 35 DH (< 499 DH)';
  end;
  $$;
rollback;
