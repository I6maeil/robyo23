'use client';

import Link from 'next/link';
import { Heart } from 'lucide-react';
import { useStore } from '@/components/providers/StoreProvider';
import { ProductCard } from '@/components/product/ProductCard';
import type { Product } from '@/types/store';

export function FavoritesClient({ allProducts }: { allProducts: Product[] }) {
  const { favoriteIds, hydrated } = useStore();
  const favProducts = allProducts.filter((p) => favoriteIds.includes(p.id));

  if (!hydrated) {
    return (
      <div className="py-12 text-center text-sm text-brand-muted">
        Chargement de vos favoris...
      </div>
    );
  }

  if (favProducts.length === 0) {
    return (
      <div className="rounded-3xl bg-white border border-brand-border p-12 text-center">
        <div className="w-16 h-16 rounded-full bg-brand-sand flex items-center justify-center mx-auto mb-4">
          <Heart className="w-7 h-7 text-brand-terracotta" />
        </div>
        <h2 className="font-display text-2xl text-brand-navy mb-2">
          Votre liste de favoris est vide
        </h2>
        <p className="text-sm text-brand-muted mb-6 max-w-md mx-auto">
          Cliquez sur le cœur d&apos;un article pour le retrouver facilement ici plus tard.
        </p>
        <Link
          href="/categorie/nouveautes"
          className="inline-flex px-6 py-3 rounded-full bg-brand-navy text-white text-sm font-semibold hover:bg-brand-navy-soft transition"
        >
          Explorer les nouveautés
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
      {favProducts.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
