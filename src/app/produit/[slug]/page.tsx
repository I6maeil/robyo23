import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight } from 'lucide-react';
import { ProductDetailClient } from '@/components/product/ProductDetailClient';
import { ProductCard } from '@/components/product/ProductCard';
import { getCategories, getProductBySlug } from '@/lib/catalog';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function ProductPage({ params }: PageProps) {
  const { slug } = await params;
  const [{ product, related }, { flat: categories }] = await Promise.all([
    getProductBySlug(slug),
    getCategories(),
  ]);

  if (!product) {
    notFound();
  }

  const category = categories.find((c) => c.id === product.category_id) ?? null;
  const parentCategory = category?.parent_id
    ? categories.find((c) => c.id === category.parent_id) ?? null
    : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      {/* Breadcrumbs */}
      <nav
        aria-label="Fil d'Ariane"
        className="flex flex-wrap items-center gap-1.5 text-xs text-brand-muted mb-6"
      >
        <Link href="/" className="hover:text-brand-navy transition">
          Accueil
        </Link>
        {parentCategory && (
          <>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link
              href={`/categorie/${parentCategory.slug}`}
              className="hover:text-brand-navy transition"
            >
              {parentCategory.name}
            </Link>
          </>
        )}
        {category && (
          <>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link
              href={`/categorie/${category.slug}`}
              className="hover:text-brand-navy transition"
            >
              {category.name}
            </Link>
          </>
        )}
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="font-semibold text-brand-navy truncate max-w-[220px]">
          {product.name}
        </span>
      </nav>

      {/* Product Main Section */}
      <ProductDetailClient product={product} />

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-16 sm:mt-20 pt-10 border-t border-brand-border">
          <div className="mb-6">
            <p className="text-xs font-bold uppercase tracking-widest text-brand-terracotta mb-1">
              Complétez votre look
            </p>
            <h2 className="font-display text-2xl sm:text-3xl text-brand-navy">
              Produits similaires
            </h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
