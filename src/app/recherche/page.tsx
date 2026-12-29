import { Suspense } from 'react';
import { CategoryCatalog } from '@/components/category/CategoryCatalog';
import { queryProducts } from '@/lib/catalog';
import type { SortOption } from '@/types/store';

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function parseParam(value: string | string[] | undefined): string {
  return Array.isArray(value) ? value[0] ?? '' : value ?? '';
}

export default async function SearchPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const q = parseParam(sp.q).trim();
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
  const promoOnly = promoRaw === '1';
  const currentSort: SortOption = ['newest', 'price_asc', 'price_desc', 'discount'].includes(
    sortRaw
  )
    ? sortRaw
    : 'newest';
  const page = pageRaw ? Math.max(1, Number(pageRaw) || 1) : 1;

  const result = await queryProducts({
    search: q,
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
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-16 text-center text-brand-muted">
          Recherche en cours...
        </div>
      }
    >
      <CategoryCatalog
        title={q ? `Résultats pour « ${q} »` : 'Rechercher un article'}
        description={
          q
            ? 'Affinez votre recherche par taille, couleur ou budget en DH.'
            : 'Parcourez tout le catalogue ROBYO23.'
        }
        result={result}
        currentSort={currentSort}
        selectedSizes={selectedSizes}
        selectedColors={selectedColors}
        minPrice={minPrice}
        maxPrice={maxPrice}
        promoOnly={promoOnly}
      />
    </Suspense>
  );
}
