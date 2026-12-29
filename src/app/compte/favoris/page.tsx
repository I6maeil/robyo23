import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { getAllActiveProducts } from '@/lib/catalog';
import { FavoritesClient } from '@/components/account/FavoritesClient';

export default async function FavoritesPage() {
  const { products } = await getAllActiveProducts();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <nav
        aria-label="Fil d'Ariane"
        className="flex items-center gap-1.5 text-xs text-brand-muted mb-4"
      >
        <Link href="/" className="hover:text-brand-navy">
          Accueil
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href="/compte" className="hover:text-brand-navy">
          Mon compte
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="font-semibold text-brand-navy">Favoris</span>
      </nav>

      <h1 className="font-display text-3xl sm:text-4xl text-brand-navy mb-2">
        Mes favoris
      </h1>
      <p className="text-sm text-brand-muted mb-8">
        Retrouvez tous vos coups de cœur ROBYO23.
      </p>

      <FavoritesClient allProducts={products} />
    </div>
  );
}
