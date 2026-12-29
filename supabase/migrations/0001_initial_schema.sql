-- =============================================================================
-- ROBYO23 E-Commerce — Step 1: Database Schema, RLS, Functions & Storage
-- Stack: Supabase (PostgreSQL + Auth + Storage)
-- Currency: Moroccan Dirham (DH / MAD)
-- Language: French
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. UTILITY FUNCTIONS
-- -----------------------------------------------------------------------------

create or replace function public.handle_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Sequence for human-readable order numbers: RB23-YYYY-00001
create sequence if not exists public.order_number_seq start 1;

create or replace function public.generate_order_number()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.order_number is null or btrim(new.order_number) = '' then
    new.order_number := 'RB23-' || to_char(now(), 'YYYY') || '-' ||
      lpad(nextval('public.order_number_seq')::text, 5, '0');
  end if;
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- 2. TABLES
-- -----------------------------------------------------------------------------

-- 2.1 Profiles (extends auth.users with role & default delivery info)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  city text,
  address text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.profiles is 'Profils utilisateurs ROBYO23 liés à auth.users (rôle customer ou admin).';

-- Helper to check admin role inside RLS policies without recursion
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role = 'admin'
  );
$$;

grant execute on function public.is_admin() to anon, authenticated, service_role;

-- Auto-create a customer profile on every new signup (never trust client metadata for role)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, phone, role)
  values (
    new.id,
    nullif(btrim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), ''),
    nullif(btrim(coalesce(new.raw_user_meta_data ->> 'phone', '')), ''),
    'customer'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Prevent privilege escalation: non-admins cannot change their own role
create or replace function public.prevent_role_escalation()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.role is distinct from old.role then
    if auth.uid() is not null and not public.is_admin() then
      raise exception 'Seul un administrateur peut modifier le rôle d''un utilisateur.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_profiles_prevent_role_escalation on public.profiles;
create trigger trg_profiles_prevent_role_escalation
  before update on public.profiles
  for each row execute function public.prevent_role_escalation();

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

-- 2.2 Store settings (singleton row id = 1 for server-side shipping rules & announcements)
create table if not exists public.store_settings (
  id integer primary key default 1 check (id = 1),
  store_name text not null default 'ROBYO23',
  announcement_text text not null default 'Livraison partout au Maroc • Paiement à la livraison • Livraison offerte dès 499 DH',
  shipping_fee_dh numeric(10, 2) not null default 35.00 check (shipping_fee_dh >= 0),
  free_shipping_threshold_dh numeric(10, 2) not null default 499.00 check (free_shipping_threshold_dh >= 0),
  contact_phone text not null default '+212 6 00 00 00 00',
  contact_email text not null default 'bonjour@robyo23.ma',
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_store_settings_updated_at on public.store_settings;
create trigger trg_store_settings_updated_at
  before update on public.store_settings
  for each row execute function public.handle_updated_at();

-- 2.3 Categories (hierarchical: Femme, Homme, Enfant, Chaussures, Sacs, Soldes + subcategories)
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  image_url text,
  parent_id uuid references public.categories(id) on delete set null,
  sort_order integer not null default 0,
  is_promo boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

comment on table public.categories is 'Catégories et sous-catégories du menu principal ROBYO23.';

-- 2.4 Products
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories(id) on delete restrict,
  name text not null,
  slug text not null unique,
  description text,
  material text,
  brand text not null default 'ROBYO23',
  base_price_dh numeric(10, 2) not null check (base_price_dh >= 0),
  discount_percent integer not null default 0 check (discount_percent between 0 and 90),
  sale_price_dh numeric(10, 2) generated always as (
    round(base_price_dh * (100 - discount_percent) / 100.0, 2)
  ) stored,
  is_new_arrival boolean not null default false,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  is_placeholder boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.products is 'Catalogue produits ROBYO23. sale_price_dh est calculé automatiquement côté base.';

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.handle_updated_at();

-- 2.5 Product Images (stored in Supabase Storage bucket "product-images" or placeholder URLs)
create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  color_name text,
  url text not null,
  storage_path text,
  alt_text text,
  sort_order integer not null default 0,
  is_primary boolean not null default false,
  created_at timestamptz not null default now()
);

-- 2.6 Product Variants (size + color + stock)
create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  sku text unique,
  size text not null,
  color_name text not null,
  color_hex text not null check (color_hex ~ '^#[0-9A-Fa-f]{6}$'),
  stock integer not null default 0 check (stock >= 0),
  price_override_dh numeric(10, 2) check (price_override_dh is null or price_override_dh >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (product_id, size, color_name)
);

drop trigger if exists trg_product_variants_updated_at on public.product_variants;
create trigger trg_product_variants_updated_at
  before update on public.product_variants
  for each row execute function public.handle_updated_at();

-- 2.7 Favorites (Wishlist per authenticated customer)
create table if not exists public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, product_id)
);

-- 2.8 Orders (Cash on delivery — user_id nullable for guest checkout)
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  user_id uuid references auth.users(id) on delete set null,
  customer_name text not null check (char_length(btrim(customer_name)) >= 2),
  customer_phone text not null check (char_length(btrim(customer_phone)) >= 8),
  customer_city text not null check (char_length(btrim(customer_city)) >= 2),
  customer_address text not null check (char_length(btrim(customer_address)) >= 5),
  notes text,
  payment_method text not null default 'cod' check (payment_method in ('cod')),
  status text not null default 'pending' check (
    status in ('pending', 'confirmed', 'preparing', 'shipped', 'delivered', 'cancelled')
  ),
  subtotal_dh numeric(10, 2) not null check (subtotal_dh >= 0),
  shipping_dh numeric(10, 2) not null default 0 check (shipping_dh >= 0),
  total_dh numeric(10, 2) not null check (total_dh >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_orders_number on public.orders;
create trigger trg_orders_number
  before insert on public.orders
  for each row execute function public.generate_order_number();

drop trigger if exists trg_orders_updated_at on public.orders;
create trigger trg_orders_updated_at
  before update on public.orders
  for each row execute function public.handle_updated_at();

-- 2.9 Order Items (immutable price & product snapshot at purchase time)
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  variant_id uuid references public.product_variants(id) on delete set null,
  product_name text not null,
  product_image_url text,
  size text not null,
  color_name text not null,
  original_price_dh numeric(10, 2) not null check (original_price_dh >= 0),
  discount_percent integer not null default 0 check (discount_percent between 0 and 90),
  unit_price_dh numeric(10, 2) not null check (unit_price_dh >= 0),
  quantity integer not null check (quantity > 0),
  line_total_dh numeric(10, 2) generated always as (
    round(unit_price_dh * quantity, 2)
  ) stored,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 3. INDEXES
-- -----------------------------------------------------------------------------

create index if not exists idx_categories_parent on public.categories(parent_id);
create index if not exists idx_categories_sort on public.categories(sort_order);

create index if not exists idx_products_category on public.products(category_id);
create index if not exists idx_products_active_created on public.products(is_active, created_at desc);
create index if not exists idx_products_new_arrival on public.products(is_active, is_new_arrival) where is_new_arrival = true;
create index if not exists idx_products_discount on public.products(is_active, discount_percent) where discount_percent > 0;
create index if not exists idx_products_sale_price on public.products(sale_price_dh);

create index if not exists idx_product_images_product on public.product_images(product_id, sort_order);

create index if not exists idx_product_variants_product on public.product_variants(product_id);
create index if not exists idx_product_variants_size on public.product_variants(size);
create index if not exists idx_product_variants_color on public.product_variants(color_name);

create index if not exists idx_favorites_user on public.favorites(user_id, created_at desc);
create index if not exists idx_favorites_product on public.favorites(product_id);

create index if not exists idx_orders_user on public.orders(user_id, created_at desc);
create index if not exists idx_orders_status on public.orders(status, created_at desc);
create index if not exists idx_orders_created on public.orders(created_at desc);

create index if not exists idx_order_items_order on public.order_items(order_id);

-- -----------------------------------------------------------------------------
-- 4. SERVER-SIDE ORDER & INVENTORY RPC FUNCTIONS
-- -----------------------------------------------------------------------------

-- Creates a Cash-On-Delivery order atomically.
-- Prices, discounts, shipping fee, and totals are ALWAYS computed on the server.
-- Executable ONLY by service_role (called from Next.js Server Actions / API routes).
create or replace function public.create_cod_order(
  p_customer_name text,
  p_customer_phone text,
  p_customer_city text,
  p_customer_address text,
  p_items jsonb,
  p_user_id uuid default null,
  p_notes text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order_id uuid;
  v_order_number text;
  v_created_at timestamptz;
  v_subtotal numeric(10, 2) := 0;
  v_shipping_fee numeric(10, 2) := 35.00;
  v_free_threshold numeric(10, 2) := 499.00;
  v_shipping numeric(10, 2) := 0;
  v_total numeric(10, 2) := 0;
  v_item record;
  v_variant record;
  v_original_price numeric(10, 2);
  v_unit_price numeric(10, 2);
  v_image_url text;
  v_resolved_items jsonb := '[]'::jsonb;
  v_item_count integer := 0;
begin
  if btrim(coalesce(p_customer_name, '')) = '' or char_length(btrim(p_customer_name)) < 2 then
    raise exception 'Veuillez renseigner votre nom complet.';
  end if;
  if btrim(coalesce(p_customer_phone, '')) = '' or char_length(btrim(p_customer_phone)) < 8 then
    raise exception 'Veuillez renseigner un numéro de téléphone valide.';
  end if;
  if btrim(coalesce(p_customer_city, '')) = '' then
    raise exception 'Veuillez sélectionner votre ville.';
  end if;
  if btrim(coalesce(p_customer_address, '')) = '' or char_length(btrim(p_customer_address)) < 5 then
    raise exception 'Veuillez renseigner votre adresse de livraison complète.';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Votre panier est vide.';
  end if;

  -- Load store shipping settings
  select shipping_fee_dh, free_shipping_threshold_dh
    into v_shipping_fee, v_free_threshold
  from public.store_settings
  where id = 1;

  v_shipping_fee := coalesce(v_shipping_fee, 35.00);
  v_free_threshold := coalesce(v_free_threshold, 499.00);

  -- Aggregate quantities by variant_id and lock rows in deterministic order
  for v_item in
    select
      (elem ->> 'variant_id')::uuid as variant_id,
      sum((elem ->> 'quantity')::integer)::integer as quantity
    from jsonb_array_elements(p_items) as elem
    group by (elem ->> 'variant_id')::uuid
    order by (elem ->> 'variant_id')::uuid
  loop
    if v_item.variant_id is null or v_item.quantity is null or v_item.quantity <= 0 then
      raise exception 'Article ou quantité invalide dans le panier.';
    end if;

    v_item_count := v_item_count + 1;

    select
      pv.id as variant_id,
      pv.product_id,
      pv.size,
      pv.color_name,
      pv.stock,
      pv.price_override_dh,
      pv.is_active as variant_active,
      p.name as product_name,
      p.base_price_dh,
      p.discount_percent,
      p.is_active as product_active
    into v_variant
    from public.product_variants pv
    join public.products p on p.id = pv.product_id
    where pv.id = v_item.variant_id
    for update of pv;

    if not found or not v_variant.variant_active or not v_variant.product_active then
      raise exception 'Un article de votre panier n''est plus disponible.';
    end if;

    if v_variant.stock < v_item.quantity then
      raise exception 'Stock insuffisant pour "%", taille %, couleur % (disponible : %).',
        v_variant.product_name, v_variant.size, v_variant.color_name, v_variant.stock;
    end if;

    v_original_price := coalesce(v_variant.price_override_dh, v_variant.base_price_dh);
    v_unit_price := round(v_original_price * (100 - v_variant.discount_percent) / 100.0, 2);
    v_subtotal := v_subtotal + round(v_unit_price * v_item.quantity, 2);

    select pi.url
      into v_image_url
    from public.product_images pi
    where pi.product_id = v_variant.product_id
      and (pi.color_name = v_variant.color_name or pi.color_name is null)
    order by (pi.color_name = v_variant.color_name) desc, pi.is_primary desc, pi.sort_order asc
    limit 1;

    -- Decrement variant stock atomically
    update public.product_variants
    set stock = stock - v_item.quantity
    where id = v_variant.variant_id;

    v_resolved_items := v_resolved_items || jsonb_build_object(
      'product_id', v_variant.product_id,
      'variant_id', v_variant.variant_id,
      'product_name', v_variant.product_name,
      'product_image_url', v_image_url,
      'size', v_variant.size,
      'color_name', v_variant.color_name,
      'original_price_dh', v_original_price,
      'discount_percent', v_variant.discount_percent,
      'unit_price_dh', v_unit_price,
      'quantity', v_item.quantity
    );
  end loop;

  if v_item_count = 0 then
    raise exception 'Votre panier est vide.';
  end if;

  if v_subtotal >= v_free_threshold then
    v_shipping := 0;
  else
    v_shipping := v_shipping_fee;
  end if;

  v_total := round(v_subtotal + v_shipping, 2);

  insert into public.orders (
    user_id,
    customer_name,
    customer_phone,
    customer_city,
    customer_address,
    notes,
    payment_method,
    status,
    subtotal_dh,
    shipping_dh,
    total_dh
  )
  values (
    p_user_id,
    btrim(p_customer_name),
    btrim(p_customer_phone),
    btrim(p_customer_city),
    btrim(p_customer_address),
    nullif(btrim(coalesce(p_notes, '')), ''),
    'cod',
    'pending',
    v_subtotal,
    v_shipping,
    v_total
  )
  returning id, order_number, created_at
    into v_order_id, v_order_number, v_created_at;

  insert into public.order_items (
    order_id,
    product_id,
    variant_id,
    product_name,
    product_image_url,
    size,
    color_name,
    original_price_dh,
    discount_percent,
    unit_price_dh,
    quantity
  )
  select
    v_order_id,
    (elem ->> 'product_id')::uuid,
    (elem ->> 'variant_id')::uuid,
    elem ->> 'product_name',
    elem ->> 'product_image_url',
    elem ->> 'size',
    elem ->> 'color_name',
    (elem ->> 'original_price_dh')::numeric(10, 2),
    (elem ->> 'discount_percent')::integer,
    (elem ->> 'unit_price_dh')::numeric(10, 2),
    (elem ->> 'quantity')::integer
  from jsonb_array_elements(v_resolved_items) as elem;

  return jsonb_build_object(
    'id', v_order_id,
    'order_number', v_order_number,
    'status', 'pending',
    'payment_method', 'cod',
    'subtotal_dh', v_subtotal,
    'shipping_dh', v_shipping,
    'total_dh', v_total,
    'created_at', v_created_at
  );
end;
$$;

revoke all on function public.create_cod_order(text, text, text, text, jsonb, uuid, text) from public, anon, authenticated;
grant execute on function public.create_cod_order(text, text, text, text, jsonb, uuid, text) to service_role;

-- Admin-only order status update with automatic stock restoration on cancellation
create or replace function public.admin_update_order_status(
  p_order_id uuid,
  p_new_status text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old_status text;
  v_current_stock integer;
  v_item record;
  v_updated public.orders%rowtype;
begin
  if auth.uid() is not null and not public.is_admin() then
    raise exception 'Accès refusé : rôle administrateur requis.';
  end if;

  if p_new_status not in ('pending', 'confirmed', 'preparing', 'shipped', 'delivered', 'cancelled') then
    raise exception 'Statut de commande invalide : %', p_new_status;
  end if;

  select status into v_old_status
  from public.orders
  where id = p_order_id
  for update;

  if not found then
    raise exception 'Commande introuvable.';
  end if;

  if v_old_status <> 'cancelled' and p_new_status = 'cancelled' then
    for v_item in
      select variant_id, quantity
      from public.order_items
      where order_id = p_order_id
        and variant_id is not null
    loop
      update public.product_variants
      set stock = stock + v_item.quantity
      where id = v_item.variant_id;
    end loop;
  elsif v_old_status = 'cancelled' and p_new_status <> 'cancelled' then
    for v_item in
      select oi.variant_id, oi.quantity, oi.product_name, oi.size, oi.color_name
      from public.order_items oi
      where oi.order_id = p_order_id
        and oi.variant_id is not null
      order by oi.variant_id
    loop
      select pv.stock into v_current_stock
      from public.product_variants pv
      where pv.id = v_item.variant_id
      for update;

      if not found or v_current_stock < v_item.quantity then
        raise exception 'Stock insuffisant pour réactiver "%" (%, %).',
          v_item.product_name, v_item.size, v_item.color_name;
      end if;

      update public.product_variants
      set stock = stock - v_item.quantity
      where id = v_item.variant_id;
    end loop;
  end if;

  update public.orders
  set status = p_new_status
  where id = p_order_id
  returning * into v_updated;

  return to_jsonb(v_updated);
end;
$$;

revoke all on function public.admin_update_order_status(uuid, text) from public, anon;
grant execute on function public.admin_update_order_status(uuid, text) to authenticated, service_role;

-- -----------------------------------------------------------------------------
-- 5. ROW LEVEL SECURITY (RLS)
-- -----------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.store_settings enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.product_variants enable row level security;
alter table public.favorites enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- PROFILES
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

drop policy if exists "profiles_update_own_or_admin" on public.profiles;
create policy "profiles_update_own_or_admin"
  on public.profiles for update
  using (auth.uid() = id or public.is_admin())
  with check (auth.uid() = id or public.is_admin());

-- STORE SETTINGS
drop policy if exists "store_settings_public_read" on public.store_settings;
create policy "store_settings_public_read"
  on public.store_settings for select
  using (true);

drop policy if exists "store_settings_admin_write" on public.store_settings;
create policy "store_settings_admin_write"
  on public.store_settings for all
  using (public.is_admin())
  with check (public.is_admin());

-- CATEGORIES
drop policy if exists "categories_public_read" on public.categories;
create policy "categories_public_read"
  on public.categories for select
  using (is_active = true or public.is_admin());

drop policy if exists "categories_admin_insert" on public.categories;
create policy "categories_admin_insert"
  on public.categories for insert
  with check (public.is_admin());

drop policy if exists "categories_admin_update" on public.categories;
create policy "categories_admin_update"
  on public.categories for update
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "categories_admin_delete" on public.categories;
create policy "categories_admin_delete"
  on public.categories for delete
  using (public.is_admin());

-- PRODUCTS
drop policy if exists "products_public_read" on public.products;
create policy "products_public_read"
  on public.products for select
  using (is_active = true or public.is_admin());

drop policy if exists "products_admin_insert" on public.products;
create policy "products_admin_insert"
  on public.products for insert
  with check (public.is_admin());

drop policy if exists "products_admin_update" on public.products;
create policy "products_admin_update"
  on public.products for update
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "products_admin_delete" on public.products;
create policy "products_admin_delete"
  on public.products for delete
  using (public.is_admin());

-- PRODUCT IMAGES
drop policy if exists "product_images_public_read" on public.product_images;
create policy "product_images_public_read"
  on public.product_images for select
  using (
    public.is_admin()
    or exists (
      select 1 from public.products p
      where p.id = product_id and p.is_active = true
    )
  );

drop policy if exists "product_images_admin_insert" on public.product_images;
create policy "product_images_admin_insert"
  on public.product_images for insert
  with check (public.is_admin());

drop policy if exists "product_images_admin_update" on public.product_images;
create policy "product_images_admin_update"
  on public.product_images for update
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "product_images_admin_delete" on public.product_images;
create policy "product_images_admin_delete"
  on public.product_images for delete
  using (public.is_admin());

-- PRODUCT VARIANTS
drop policy if exists "product_variants_public_read" on public.product_variants;
create policy "product_variants_public_read"
  on public.product_variants for select
  using (
    public.is_admin()
    or (
      is_active = true
      and exists (
        select 1 from public.products p
        where p.id = product_id and p.is_active = true
      )
    )
  );

drop policy if exists "product_variants_admin_insert" on public.product_variants;
create policy "product_variants_admin_insert"
  on public.product_variants for insert
  with check (public.is_admin());

drop policy if exists "product_variants_admin_update" on public.product_variants;
create policy "product_variants_admin_update"
  on public.product_variants for update
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "product_variants_admin_delete" on public.product_variants;
create policy "product_variants_admin_delete"
  on public.product_variants for delete
  using (public.is_admin());

-- FAVORITES
drop policy if exists "favorites_select_own" on public.favorites;
create policy "favorites_select_own"
  on public.favorites for select
  using (auth.uid() = user_id);

drop policy if exists "favorites_insert_own" on public.favorites;
create policy "favorites_insert_own"
  on public.favorites for insert
  with check (auth.uid() = user_id);

drop policy if exists "favorites_delete_own" on public.favorites;
create policy "favorites_delete_own"
  on public.favorites for delete
  using (auth.uid() = user_id);

-- ORDERS (customers see ONLY their own orders; no direct client insert/delete)
drop policy if exists "orders_select_own_or_admin" on public.orders;
create policy "orders_select_own_or_admin"
  on public.orders for select
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "orders_admin_update" on public.orders;
create policy "orders_admin_update"
  on public.orders for update
  using (public.is_admin())
  with check (public.is_admin());

-- ORDER ITEMS (customers see ONLY items from their own orders; no direct client insert/update/delete)
drop policy if exists "order_items_select_own_or_admin" on public.order_items;
create policy "order_items_select_own_or_admin"
  on public.order_items for select
  using (
    public.is_admin()
    or exists (
      select 1 from public.orders o
      where o.id = order_id and o.user_id = auth.uid()
    )
  );

-- -----------------------------------------------------------------------------
-- 6. SUPABASE STORAGE BUCKET ("product-images")
-- -----------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  5242880, -- 5 MB
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "product_images_bucket_public_read" on storage.objects;
create policy "product_images_bucket_public_read"
  on storage.objects for select
  using (bucket_id = 'product-images');

drop policy if exists "product_images_bucket_admin_insert" on storage.objects;
create policy "product_images_bucket_admin_insert"
  on storage.objects for insert
  with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "product_images_bucket_admin_update" on storage.objects;
create policy "product_images_bucket_admin_update"
  on storage.objects for update
  using (bucket_id = 'product-images' and public.is_admin())
  with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "product_images_bucket_admin_delete" on storage.objects;
create policy "product_images_bucket_admin_delete"
  on storage.objects for delete
  using (bucket_id = 'product-images' and public.is_admin());
