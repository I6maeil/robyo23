'use client';

import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { ChevronLeft, ChevronRight, SlidersHorizontal, X } from 'lucide-react';
import { ProductCard } from '@/components/product/ProductCard';
import type { Category, ProductQueryResult, SortOption } from '@/types/store';

interface Props {
  title: string;
  description?: string | null;
  subcategories?: Category[];
  result: ProductQueryResult;
  currentSort: SortOption;
  selectedSizes: string[];
  selectedColors: string[];
  minPrice?: number;
  maxPrice?: number;
  promoOnly: boolean;
  hidePromoToggle?: boolean;
}

export function CategoryCatalog({
  title,
  description,
  subcategories = [],
  result,
  currentSort,
  selectedSizes,
  selectedColors,
  minPrice,
  maxPrice,
  promoOnly,
  hidePromoToggle = false,
}: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [minInput, setMinInput] = useState(minPrice ? String(minPrice) : '');
  const [maxInput, setMaxInput] = useState(maxPrice ? String(maxPrice) : '');

  const updateParams = (updates: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams.toString());
    for (const [key, val] of Object.entries(updates)) {
      if (val === null || val === '') next.delete(key);
      else next.set(key, val);
    }
    if (!('page' in updates)) {
      next.delete('page');
    }
    const qs = next.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  };

  const toggleMultiParam = (key: string, current: string[], value: string) => {
    const nextList = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value];
    updateParams({ [key]: nextList.length > 0 ? nextList.join(',') : null });
  };

  const applyPrice = () => {
    updateParams({
      min: minInput.trim() || null,
      max: maxInput.trim() || null,
    });
  };

  const resetAllFilters = () => {
    setMinInput('');
    setMaxInput('');
    const next = new URLSearchParams();
    const q = searchParams.get('q');
    if (q) next.set('q', q);
    const qs = next.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
    setMobileFiltersOpen(false);
  };

  const activeFilterCount =
    selectedSizes.length +
    selectedColors.length +
    (minPrice !== undefined ? 1 : 0) +
    (maxPrice !== undefined ? 1 : 0) +
    (!hidePromoToggle && promoOnly ? 1 : 0);

  const FilterPanel = (
    <div className="space-y-6">
      {!hidePromoToggle && (
        <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-white border border-brand-border cursor-pointer">
          <span className="text-sm font-semibold text-brand-navy">
            En promotion uniquement
          </span>
          <input
            type="checkbox"
            checked={promoOnly}
            onChange={(e) =>
              updateParams({ promo: e.target.checked ? '1' : null })
            }
            className="w-4 h-4 accent-brand-crimson"
          />
        </label>
      )}

      {/* Sizes */}
      {result.availableSizes.length > 0 && (
        <div>
          <h3 className="text-xs font-bold uppercase tracking-widest text-brand-navy mb-3">
            Taille
          </h3>
          <div className="flex flex-wrap gap-2">
            {result.availableSizes.map((size) => {
              const active = selectedSizes.includes(size);
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => toggleMultiParam('size', selectedSizes, size)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                    active
                      ? 'bg-brand-navy text-white border-brand-navy'
                      : 'bg-white text-brand-navy border-brand-border hover:border-brand-navy'
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Colors */}
      {result.availableColors.length > 0 && (
        <div>
          <h3 className="text-xs font-bold uppercase tracking-widest text-brand-navy mb-3">
            Couleur
          </h3>
          <div className="space-y-1.5">
            {result.availableColors.map((color) => {
              const active = selectedColors.includes(color.name);
              return (
                <button
                  key={color.name}
                  type="button"
                  onClick={() =>
                    toggleMultiParam('color', selectedColors, color.name)
                  }
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition border ${
                    active
                      ? 'bg-brand-sand border-brand-navy font-semibold text-brand-navy'
                      : 'bg-white border-transparent hover:bg-brand-sand/60 text-brand-navy'
                  }`}
                >
                  <span
                    className="w-4 h-4 rounded-full border border-black/15 shrink-0"
                    style={{ backgroundColor: color.hex }}
                  />
                  <span className="truncate">{color.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Price Range */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-widest text-brand-navy mb-3">
          Prix (DH)
        </h3>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min={0}
            placeholder={String(result.priceBounds.min)}
            value={minInput}
            onChange={(e) => setMinInput(e.target.value)}
            aria-label="Prix minimum en DH"
            className="w-full px-3 py-2 rounded-lg border border-brand-border bg-white text-sm"
          />
          <span className="text-brand-muted text-xs">—</span>
          <input
            type="number"
            min={0}
            placeholder={String(result.priceBounds.max)}
            value={maxInput}
            onChange={(e) => setMaxInput(e.target.value)}
            aria-label="Prix maximum en DH"
            className="w-full px-3 py-2 rounded-lg border border-brand-border bg-white text-sm"
          />
        </div>
        <button
          type="button"
          onClick={applyPrice}
          className="mt-2.5 w-full py-2 rounded-lg bg-brand-navy text-white text-xs font-semibold hover:bg-brand-navy-soft transition"
        >
          Appliquer le prix
        </button>
      </div>

      {activeFilterCount > 0 && (
        <button
          type="button"
          onClick={resetAllFilters}
          className="w-full py-2.5 rounded-lg border border-brand-border bg-white text-xs font-semibold text-brand-crimson hover:bg-rose-50 transition"
        >
          Réinitialiser les filtres ({activeFilterCount})
        </button>
      )}
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      {/* Header */}
      <div className="mb-6">
        <h1 className="font-display text-3xl sm:text-4xl text-brand-navy">
          {title}
        </h1>
        {description && (
          <p className="text-sm sm:text-base text-brand-muted mt-2 max-w-2xl">
            {description}
          </p>
        )}
      </div>

      {/* Subcategory Pills */}
      {subcategories.length > 0 && (
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-3 mb-5">
          {subcategories.map((sub) => (
            <Link
              key={sub.id}
              href={`/categorie/${sub.slug}`}
              className="px-4 py-2 rounded-full bg-white border border-brand-border text-sm font-semibold text-brand-navy hover:border-brand-terracotta hover:text-brand-terracotta transition whitespace-nowrap"
            >
              {sub.name}
            </Link>
          ))}
        </div>
      )}

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 py-3 border-y border-brand-border mb-7">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-brand-border text-sm font-semibold text-brand-navy"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filtres
            {activeFilterCount > 0 && (
              <span className="w-5 h-5 rounded-full bg-brand-terracotta text-white text-[10px] font-bold flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
          </button>
          <p className="text-sm text-brand-muted">
            <strong className="text-brand-navy">{result.total}</strong>{' '}
            {result.total > 1 ? 'articles' : 'article'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="sort-select" className="text-xs font-semibold text-brand-muted hidden sm:inline">
            Trier par :
          </label>
          <select
            id="sort-select"
            value={currentSort}
            onChange={(e) => updateParams({ sort: e.target.value })}
            className="px-3.5 py-2 rounded-full bg-white border border-brand-border text-sm font-semibold text-brand-navy outline-none focus:border-brand-navy"
          >
            <option value="newest">Nouveautés</option>
            <option value="price_asc">Prix croissant</option>
            <option value="price_desc">Prix décroissant</option>
            <option value="discount">Meilleures remises</option>
          </select>
        </div>
      </div>

      {/* Main Grid + Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <aside className="hidden lg:block lg:col-span-3">
          <div className="sticky top-32">{FilterPanel}</div>
        </aside>

        <div className="lg:col-span-9">
          {result.products.length === 0 ? (
            <div className="rounded-2xl bg-white border border-brand-border p-12 text-center">
              <p className="font-display text-2xl text-brand-navy mb-2">
                Aucun article trouvé
              </p>
              <p className="text-sm text-brand-muted mb-6">
                Essayez de modifier ou réinitialiser vos filtres pour voir plus de produits.
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="px-6 py-3 rounded-full bg-brand-navy text-white text-sm font-semibold hover:bg-brand-navy-soft transition"
              >
                Réinitialiser les filtres
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
                {result.products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {/* Pagination */}
              {result.totalPages > 1 && (
                <nav
                  aria-label="Pagination"
                  className="mt-10 flex items-center justify-center gap-2"
                >
                  <button
                    type="button"
                    disabled={result.page <= 1}
                    onClick={() =>
                      updateParams({ page: String(result.page - 1) })
                    }
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full border border-brand-border bg-white text-sm font-semibold text-brand-navy disabled:opacity-40 hover:border-brand-navy transition"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Préc.
                  </button>

                  {Array.from({ length: result.totalPages }, (_, i) => i + 1).map(
                    (num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => updateParams({ page: String(num) })}
                        className={`w-10 h-10 rounded-full text-sm font-bold transition ${
                          num === result.page
                            ? 'bg-brand-navy text-white'
                            : 'bg-white border border-brand-border text-brand-navy hover:border-brand-navy'
                        }`}
                      >
                        {num}
                      </button>
                    )
                  )}

                  <button
                    type="button"
                    disabled={result.page >= result.totalPages}
                    onClick={() =>
                      updateParams({ page: String(result.page + 1) })
                    }
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full border border-brand-border bg-white text-sm font-semibold text-brand-navy disabled:opacity-40 hover:border-brand-navy transition"
                  >
                    Suiv.
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </nav>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex justify-end">
          <div
            className="fixed inset-0 bg-brand-navy/50"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative w-[86%] max-w-sm bg-brand-canvas h-full shadow-2xl flex flex-col">
            <div className="flex items-center justify-between px-5 py-4 bg-white border-b border-brand-border">
              <h2 className="text-base font-bold text-brand-navy">Filtres</h2>
              <button
                type="button"
                aria-label="Fermer les filtres"
                onClick={() => setMobileFiltersOpen(false)}
                className="p-2 rounded-full hover:bg-brand-sand"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">{FilterPanel}</div>
            <div className="p-4 bg-white border-t border-brand-border">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="w-full py-3 rounded-full bg-brand-terracotta text-white font-semibold text-sm"
              >
                Voir {result.total} {result.total > 1 ? 'articles' : 'article'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
