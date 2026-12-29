import { createServerSupabaseClient } from './supabase/server';
import {
  DEFAULT_STORE_SETTINGS,
  PLACEHOLDER_CATEGORIES,
  PLACEHOLDER_PRODUCTS,
} from './placeholder-data';
import { sortSizes } from './format';
import type {
  Category,
  CategoryWithChildren,
  Product,
  ProductQueryFilters,
  ProductQueryResult,
  StoreSettings,
} from '@/types/store';

function buildCategoryTree(categories: Category[]): CategoryWithChildren[] {
  const active = categories
    .filter((c) => c.is_active)
    .sort((a, b) => a.sort_order - b.sort_order);
  const mains = active.filter((c) => !c.parent_id);
  return mains.map((main) => ({
    ...main,
    children: active
      .filter((c) => c.parent_id === main.id)
      .sort((a, b) => a.sort_order - b.sort_order),
  }));
}

export async function getStoreSettings(): Promise<StoreSettings> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return DEFAULT_STORE_SETTINGS;

  try {
    const { data, error } = await supabase
      .from('store_settings')
      .select('*')
      .eq('id', 1)
      .single();

    if (error || !data) return DEFAULT_STORE_SETTINGS;
    return {
      ...data,
      shipping_fee_dh: Number(data.shipping_fee_dh),
      free_shipping_threshold_dh: Number(data.free_shipping_threshold_dh),
    };
  } catch {
    return DEFAULT_STORE_SETTINGS;
  }
}

export async function getCategories(): Promise<{
  flat: Category[];
  tree: CategoryWithChildren[];
  usingPlaceholderData: boolean;
}> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      flat: PLACEHOLDER_CATEGORIES,
      tree: buildCategoryTree(PLACEHOLDER_CATEGORIES),
      usingPlaceholderData: true,
    };
  }

  try {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .eq('is_active', true)
      .order('sort_order', { ascending: true });

    if (error || !data || data.length === 0) {
      return {
        flat: PLACEHOLDER_CATEGORIES,
        tree: buildCategoryTree(PLACEHOLDER_CATEGORIES),
        usingPlaceholderData: true,
      };
    }

    return {
      flat: data as Category[],
      tree: buildCategoryTree(data as Category[]),
      usingPlaceholderData: false,
    };
  } catch {
    return {
      flat: PLACEHOLDER_CATEGORIES,
      tree: buildCategoryTree(PLACEHOLDER_CATEGORIES),
      usingPlaceholderData: true,
    };
  }
}

function normalizeProductRow(row: Record<string, unknown>): Product {
  const images = Array.isArray(row.product_images) ? row.product_images : [];
  const variants = Array.isArray(row.product_variants) ? row.product_variants : [];
  const cat = row.categories as Product['category'] | null | undefined;

  return {
    id: String(row.id),
    category_id: String(row.category_id),
    category: cat ?? null,
    name: String(row.name),
    slug: String(row.slug),
    description: row.description ? String(row.description) : null,
    material: row.material ? String(row.material) : null,
    brand: String(row.brand ?? 'ROBYO23'),
    base_price_dh: Number(row.base_price_dh),
    discount_percent: Number(row.discount_percent ?? 0),
    sale_price_dh: Number(row.sale_price_dh ?? row.base_price_dh),
    is_new_arrival: Boolean(row.is_new_arrival),
    is_featured: Boolean(row.is_featured),
    is_active: Boolean(row.is_active),
    is_placeholder: Boolean(row.is_placeholder),
    created_at: String(row.created_at),
    images: [...images]
      .sort((a, b) => Number(a.sort_order ?? 0) - Number(b.sort_order ?? 0))
      .map((img) => ({
        id: String(img.id),
        product_id: String(img.product_id),
        color_name: img.color_name ? String(img.color_name) : null,
        url: String(img.url),
        storage_path: img.storage_path ? String(img.storage_path) : null,
        alt_text: img.alt_text ? String(img.alt_text) : null,
        sort_order: Number(img.sort_order ?? 0),
        is_primary: Boolean(img.is_primary),
      })),
    variants: [...variants]
      .filter((v) => v.is_active !== false)
      .map((v) => ({
        id: String(v.id),
        product_id: String(v.product_id),
        sku: v.sku ? String(v.sku) : null,
        size: String(v.size),
        color_name: String(v.color_name),
        color_hex: String(v.color_hex),
        stock: Number(v.stock ?? 0),
        price_override_dh:
          v.price_override_dh === null || v.price_override_dh === undefined
            ? null
            : Number(v.price_override_dh),
        is_active: Boolean(v.is_active ?? true),
      })),
  };
}

export async function getAllActiveProducts(): Promise<{
  products: Product[];
  usingPlaceholderData: boolean;
}> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { products: PLACEHOLDER_PRODUCTS, usingPlaceholderData: true };
  }

  try {
    const { data, error } = await supabase
      .from('products')
      .select(
        `
        *,
        categories (id, name, slug, parent_id),
        product_images (*),
        product_variants (*)
      `
      )
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (error || !data || data.length === 0) {
      return { products: PLACEHOLDER_PRODUCTS, usingPlaceholderData: true };
    }

    return {
      products: (data as Record<string, unknown>[]).map(normalizeProductRow),
      usingPlaceholderData: false,
    };
  } catch {
    return { products: PLACEHOLDER_PRODUCTS, usingPlaceholderData: true };
  }
}

export async function queryProducts(
  filters: ProductQueryFilters
): Promise<ProductQueryResult> {
  const [{ products: allProducts, usingPlaceholderData }, { flat: categories }] =
    await Promise.all([getAllActiveProducts(), getCategories()]);

  let scoped = [...allProducts];

  // Category filter (supports main category, subcategory, 'soldes', 'nouveautes')
  if (filters.categorySlug) {
    const slug = filters.categorySlug.toLowerCase();
    if (slug === 'soldes' || slug === 'promotions') {
      scoped = scoped.filter((p) => p.discount_percent > 0);
    } else if (slug === 'nouveautes') {
      scoped = scoped.filter((p) => p.is_new_arrival);
    } else if (slug !== 'tout') {
      const cat = categories.find((c) => c.slug === slug);
      if (cat) {
        const childIds = categories
          .filter((c) => c.parent_id === cat.id)
          .map((c) => c.id);
        const allowedIds = new Set([cat.id, ...childIds]);
        scoped = scoped.filter((p) => allowedIds.has(p.category_id));
      } else {
        scoped = [];
      }
    }
  }

  // Search filter
  if (filters.search && filters.search.trim().length > 0) {
    const q = filters.search.trim().toLowerCase();
    scoped = scoped.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.description ?? '').toLowerCase().includes(q) ||
        (p.category?.name ?? '').toLowerCase().includes(q) ||
        (p.material ?? '').toLowerCase().includes(q) ||
        p.variants.some((v) => v.color_name.toLowerCase().includes(q))
    );
  }

  // Compute facets from category/search scope BEFORE applying size/color/price filters
  const sizeSet = new Set<string>();
  const colorMap = new Map<string, string>();
  let minBound = Infinity;
  let maxBound = 0;

  for (const p of scoped) {
    if (p.sale_price_dh < minBound) minBound = p.sale_price_dh;
    if (p.sale_price_dh > maxBound) maxBound = p.sale_price_dh;
    for (const v of p.variants) {
      sizeSet.add(v.size);
      if (!colorMap.has(v.color_name)) {
        colorMap.set(v.color_name, v.color_hex);
      }
    }
  }

  const availableSizes = sortSizes(Array.from(sizeSet));
  const availableColors = Array.from(colorMap.entries())
    .map(([name, hex]) => ({ name, hex }))
    .sort((a, b) => a.name.localeCompare(b.name, 'fr'));
  const priceBounds = {
    min: Number.isFinite(minBound) ? Math.floor(minBound) : 0,
    max: maxBound > 0 ? Math.ceil(maxBound) : 1000,
  };

  // Apply attribute filters
  let filtered = scoped;
  if (filters.promoOnly) {
    filtered = filtered.filter((p) => p.discount_percent > 0);
  }
  if (filters.sizes && filters.sizes.length > 0) {
    const wantedSizes = new Set(filters.sizes);
    filtered = filtered.filter((p) =>
      p.variants.some((v) => wantedSizes.has(v.size) && v.stock > 0)
    );
  }
  if (filters.colors && filters.colors.length > 0) {
    const wantedColors = new Set(filters.colors);
    filtered = filtered.filter((p) =>
      p.variants.some((v) => wantedColors.has(v.color_name))
    );
  }
  if (typeof filters.minPrice === 'number' && !Number.isNaN(filters.minPrice)) {
    filtered = filtered.filter((p) => p.sale_price_dh >= filters.minPrice!);
  }
  if (typeof filters.maxPrice === 'number' && !Number.isNaN(filters.maxPrice)) {
    filtered = filtered.filter((p) => p.sale_price_dh <= filters.maxPrice!);
  }

  // Sort
  const sort = filters.sort ?? 'newest';
  filtered = [...filtered].sort((a, b) => {
    switch (sort) {
      case 'price_asc':
        return a.sale_price_dh - b.sale_price_dh;
      case 'price_desc':
        return b.sale_price_dh - a.sale_price_dh;
      case 'discount':
        return b.discount_percent - a.discount_percent;
      case 'newest':
      default:
        return (
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
    }
  });

  // Pagination
  const pageSize = Math.max(1, filters.pageSize ?? 8);
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(1, filters.page ?? 1), totalPages);
  const start = (page - 1) * pageSize;
  const paged = filtered.slice(start, start + pageSize);

  return {
    products: paged,
    total,
    page,
    pageSize,
    totalPages,
    availableSizes,
    availableColors,
    priceBounds,
    usingPlaceholderData,
  };
}

export async function getProductBySlug(slug: string): Promise<{
  product: Product | null;
  related: Product[];
  usingPlaceholderData: boolean;
}> {
  const { products, usingPlaceholderData } = await getAllActiveProducts();
  const product = products.find((p) => p.slug === slug) ?? null;

  if (!product) {
    return { product: null, related: [], usingPlaceholderData };
  }

  const sameCategory = products.filter(
    (p) => p.id !== product.id && p.category_id === product.category_id
  );
  const parentId = product.category?.parent_id;
  const siblingCategory = products.filter(
    (p) =>
      p.id !== product.id &&
      p.category_id !== product.category_id &&
      parentId &&
      p.category?.parent_id === parentId
  );
  const fallback = products.filter(
    (p) =>
      p.id !== product.id &&
      !sameCategory.includes(p) &&
      !siblingCategory.includes(p)
  );

  const related = [...sameCategory, ...siblingCategory, ...fallback].slice(0, 4);
  return { product, related, usingPlaceholderData };
}
