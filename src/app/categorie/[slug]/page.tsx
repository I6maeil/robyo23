import Link from 'next/link';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { ChevronRight } from 'lucide-react';
import { CategoryCatalog } from '@/components/category/CategoryCatalog';
import { getCategories, queryProducts } from '@/lib/catalog';
import type { SortOption } from '@/types/store';

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function parseParam(value: string | string[] | undefined): string {
  return Array.isArray(value) ? value[0] ?? '' : value ?? '';
}

export default async function CategoryPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const sp = await searchParams;
  const { flat: categories } = await getCategories();

  let title = '';
  let description: string | null = null;
  let parentCategory = null;
  let subcategories = categories.filter(() => false);
  let hidePromoToggle = false;

  if (slug === 'tout') {
    title = 'Toute la collection';
    description = 'Vêtements femme, homme, enfant, chaussures et sacs ROBYO23.';
  } else if (slug === 'nouveautes') {
    title = 'Nouveautés';
    description = 'Les dernières arrivées mode famille de la saison.';
  } else if (slug === 'soldes' || slug === 'promotions') {
    title = 'Soldes & Promotions';
    description = "Sélection d'articles à prix réduits jusqu'à -40%.";
    hidePromoToggle = true;
  } else {
    const cat = categories.find((c) => c.slug === slug);
    if (!cat) {
      notFound();
    }
    title = cat.name;
    description = cat.description;
    parentCategory = cat.parent_id
      ? categories.find((c) => c.id === cat.parent_id) ?? null
      : null;
    subcategories = categories
      .filter((c) => c.parent_id === cat.id)
      .sort((a, b) => a.sort_order - b.sort_order);
  }

  const sizeRaw = parseParam(sp.size);
  const colorRaw = parseParam(sp.color);
  const minRaw = parseParam(sp.min);
  const maxRaw = parseParam(sp.max);
  const promoRaw = parseParam(sp.promo);
  const sortRaw = parseParam(sp.sort) as SortOption;
  const pageRaw = parseParam(sp.page);

  const selectedSizes = sizeRaw ? sizeRaw.split(',').filter(Boolean) : [];
  const selectedColors = colorRaw ? colorRaw.split(',').filter(Boolean) : [];
  const minPrice = minRaw ? Number(minRaw) : undefined;
  const maxPrice = maxRaw ? Number(maxRaw) : undefined;
  const promoOnly = hidePromoToggle ? true : promoRaw === '1';
  const currentSort: SortOption = ['newest', 'price_asc', 'price_desc', 'discount'].includes(
    sortRaw
  )
    ? sortRaw
    : 'newest';
  const page = pageRaw ? Math.max(1, Number(pageRaw) || 1) : 1;

  const result = await queryProducts({
    categorySlug: slug,
    sizes: selectedSizes,
    colors: selectedColors,
    minPrice,
    maxPrice,
    promoOnly,
    sort: currentSort,
    page,
    pageSize: 9,
  });

  return (
    <div>
      {/* Breadcrumbs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <nav
          aria-label="Fil d'Ariane"
          className="flex flex-wrap items-center gap-1.5 text-xs text-brand-muted"
        >
          <Link href="/" className="hover:text-brand-navy transition">
            Accueil
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          {parentCategory && (
            <>
              <Link
                href={`/categorie/${parentCategory.slug}`}
                className="hover:text-brand-navy transition"
              >
                {parentCategory.name}
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
            </>
          )}
          <span className="font-semibold text-brand-navy">{title}</span>
        </nav>
      </div>

      <Suspense
        fallback={
          <div className="max-w-7xl mx-auto px-4 py-16 text-center text-brand-muted">
            Chargement du catalogue...
          </div>
        }
      >
        <CategoryCatalog
          title={title}
          description={description}
          subcategories={subcategories}
          result={result}
          currentSort={currentSort}
          selectedSizes={selectedSizes}
          selectedColors={selectedColors}
          minPrice={minPrice}
          maxPrice={maxPrice}
          promoOnly={promoOnly}
          hidePromoToggle={hidePromoToggle}
        />
      </Suspense>
    </div>
  );
}
