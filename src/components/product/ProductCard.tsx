'use client';

import Link from 'next/link';
import { Heart } from 'lucide-react';
import { useStore } from '@/components/providers/StoreProvider';
import { formatPriceDh, getPrimaryImage } from '@/lib/format';
import type { Product } from '@/types/store';

export function ProductCard({ product }: { product: Product }) {
  const { isFavorite, toggleFavorite } = useStore();
  const fav = isFavorite(product.id);
  const primaryImg = getPrimaryImage(product.images);
  const secondaryImg = product.images.length > 1 ? product.images[1].url : null;

  const uniqueColors = Array.from(
    new Map(product.variants.map((v) => [v.color_name, v.color_hex])).entries()
  ).slice(0, 4);

  const totalStock = product.variants.reduce((sum, v) => sum + v.stock, 0);

  return (
    <article className="group flex flex-col">
      <div className="relative rounded-2xl overflow-hidden bg-brand-sand aspect-[4/5] shadow-card">
        <Link href={`/produit/${product.slug}`} className="block w-full h-full">
          <img
            src={primaryImg}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
          {secondaryImg && (
            <img
              src={secondaryImg}
              alt=""
              aria-hidden="true"
              className="hidden sm:block absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-500"
              loading="lazy"
            />
          )}
        </Link>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
          {product.discount_percent > 0 && (
            <span className="px-2.5 py-1 rounded-full bg-brand-crimson text-white text-[11px] font-bold tracking-wide shadow-sm">
              -{product.discount_percent}%
            </span>
          )}
          {product.is_new_arrival && product.discount_percent === 0 && (
            <span className="px-2.5 py-1 rounded-full bg-brand-navy text-white text-[11px] font-bold tracking-wide shadow-sm">
              Nouveau
            </span>
          )}
          {product.is_placeholder && (
            <span className="px-2 py-0.5 rounded-md bg-white/90 text-brand-muted text-[9px] font-bold uppercase tracking-wider border border-brand-border">
              Placeholder
            </span>
          )}
        </div>

        {/* Favorite Button */}
        <button
          type="button"
          onClick={() => toggleFavorite(product.id)}
          aria-label={fav ? 'Retirer des favoris' : 'Ajouter aux favoris'}
          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/95 hover:bg-white shadow-sm flex items-center justify-center transition active:scale-95"
        >
          <Heart
            className={`w-4 h-4 transition ${
              fav
                ? 'fill-brand-terracotta text-brand-terracotta'
                : 'text-brand-navy'
            }`}
          />
        </button>

        {totalStock === 0 && (
          <div className="absolute inset-x-0 bottom-0 bg-brand-navy/85 text-white text-xs font-semibold text-center py-2">
            Rupture de stock
          </div>
        )}
      </div>

      {/* Details */}
      <div className="pt-3 flex-1 flex flex-col">
        {product.category && (
          <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-muted mb-0.5">
            {product.category.name}
          </p>
        )}

        <Link
          href={`/produit/${product.slug}`}
          className="text-sm font-semibold text-brand-navy group-hover:text-brand-terracotta transition line-clamp-2 leading-snug"
        >
          {product.name}
        </Link>

        {/* Price */}
        <div className="mt-1.5 flex items-baseline gap-2">
          <span
            className={`text-sm sm:text-base font-extrabold ${
              product.discount_percent > 0
                ? 'text-brand-crimson'
                : 'text-brand-navy'
            }`}
          >
            {formatPriceDh(product.sale_price_dh)}
          </span>
          {product.discount_percent > 0 && (
            <span className="text-xs text-brand-muted line-through">
              {formatPriceDh(product.base_price_dh)}
            </span>
          )}
        </div>

        {/* Color swatches */}
        {uniqueColors.length > 0 && (
          <div className="mt-2 flex items-center gap-1.5">
            {uniqueColors.map(([name, hex]) => (
              <span
                key={name}
                title={name}
                className="w-3.5 h-3.5 rounded-full border border-black/15"
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
