'use client';

import { useMemo, useState } from 'react';
import {
  Banknote,
  Check,
  Heart,
  Minus,
  Plus,
  RefreshCw,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import { useStore } from '@/components/providers/StoreProvider';
import { formatPriceDh, getPrimaryImage, sortSizes } from '@/lib/format';
import type { Product } from '@/types/store';

export function ProductDetailClient({ product }: { product: Product }) {
  const { addToCart, isFavorite, toggleFavorite, freeShippingThresholdDh } =
    useStore();
  const fav = isFavorite(product.id);

  const colors = useMemo(() => {
    const map = new Map<string, string>();
    for (const v of product.variants) {
      if (!map.has(v.color_name)) map.set(v.color_name, v.color_hex);
    }
    return Array.from(map.entries()).map(([name, hex]) => ({ name, hex }));
  }, [product.variants]);

  const [selectedColor, setSelectedColor] = useState<string>(
    colors[0]?.name ?? ''
  );

  const sizesForColor = useMemo(() => {
    const sizes = product.variants
      .filter((v) => v.color_name === selectedColor)
      .map((v) => v.size);
    return sortSizes(Array.from(new Set(sizes)));
  }, [product.variants, selectedColor]);

  const [selectedSize, setSelectedSize] = useState<string>(() => {
    const firstAvailable = product.variants.find(
      (v) => v.color_name === (colors[0]?.name ?? '') && v.stock > 0
    );
    return firstAvailable?.size ?? sizesForColor[0] ?? '';
  });

  const [activeImageUrl, setActiveImageUrl] = useState<string>(() =>
    getPrimaryImage(product.images, colors[0]?.name)
  );
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  const selectedVariant = useMemo(
    () =>
      product.variants.find(
        (v) => v.color_name === selectedColor && v.size === selectedSize
      ) ?? null,
    [product.variants, selectedColor, selectedSize]
  );

  const handleSelectColor = (colorName: string) => {
    setSelectedColor(colorName);
    const matchingImg = product.images.find((i) => i.color_name === colorName);
    if (matchingImg) setActiveImageUrl(matchingImg.url);

    const matchingVariants = product.variants.filter(
      (v) => v.color_name === colorName
    );
    const keepSize = matchingVariants.find(
      (v) => v.size === selectedSize && v.stock > 0
    );
    if (!keepSize) {
      const firstAvail =
        matchingVariants.find((v) => v.stock > 0) ?? matchingVariants[0];
      if (firstAvail) setSelectedSize(firstAvail.size);
    }
    setQuantity(1);
  };

  const originalUnitPrice =
    selectedVariant?.price_override_dh ?? product.base_price_dh;
  const finalUnitPrice =
    Math.round(originalUnitPrice * (100 - product.discount_percent)) / 100;
  const stock = selectedVariant?.stock ?? 0;

  const handleAddToCart = () => {
    if (!selectedVariant || stock <= 0) return;
    addToCart({
      variantId: selectedVariant.id,
      productId: product.id,
      productSlug: product.slug,
      productName: product.name,
      size: selectedVariant.size,
      colorName: selectedVariant.color_name,
      colorHex: selectedVariant.color_hex,
      unitPriceDh: finalUnitPrice,
      originalPriceDh: originalUnitPrice,
      discountPercent: product.discount_percent,
      quantity,
      stock: selectedVariant.stock,
      imageUrl: getPrimaryImage(product.images, selectedVariant.color_name),
    });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1800);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
      {/* Gallery */}
      <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-3">
        {product.images.length > 1 && (
          <div className="flex sm:flex-col gap-2.5 overflow-x-auto no-scrollbar sm:w-24 shrink-0">
            {product.images.map((img) => {
              const active = img.url === activeImageUrl;
              return (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setActiveImageUrl(img.url)}
                  className={`w-20 sm:w-full aspect-[4/5] rounded-xl overflow-hidden border-2 shrink-0 transition ${
                    active
                      ? 'border-brand-navy'
                      : 'border-transparent hover:border-brand-border'
                  }`}
                >
                  <img
                    src={img.url}
                    alt={img.alt_text ?? product.name}
                    className="w-full h-full object-cover"
                  />
                </button>
              );
            })}
          </div>
        )}

        <div className="flex-1 relative rounded-3xl overflow-hidden bg-brand-sand aspect-[4/5] shadow-card">
          <img
            src={activeImageUrl}
            alt={product.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute top-4 left-4 flex flex-col gap-2">
            {product.discount_percent > 0 && (
              <span className="px-3 py-1 rounded-full bg-brand-crimson text-white text-xs font-bold">
                -{product.discount_percent}%
              </span>
            )}
            {product.is_new_arrival && (
              <span className="px-3 py-1 rounded-full bg-brand-navy text-white text-xs font-bold">
                Nouveauté
              </span>
            )}
            {product.is_placeholder && (
              <span className="px-2.5 py-1 rounded-md bg-white/90 text-brand-muted text-[10px] font-bold uppercase tracking-wider border border-brand-border">
                Produit Placeholder
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Product Info */}
      <div className="lg:col-span-5 flex flex-col">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-brand-terracotta mb-2">
          <span>{product.brand}</span>
          {product.category && (
            <>
              <span className="text-brand-border">•</span>
              <span className="text-brand-muted">{product.category.name}</span>
            </>
          )}
        </div>

        <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl text-brand-navy leading-tight">
          {product.name}
        </h1>

        {/* Price */}
        <div className="mt-4 flex items-baseline gap-3">
          <span
            className={`text-2xl sm:text-3xl font-extrabold ${
              product.discount_percent > 0
                ? 'text-brand-crimson'
                : 'text-brand-navy'
            }`}
          >
            {formatPriceDh(finalUnitPrice)}
          </span>
          {product.discount_percent > 0 && (
            <span className="text-base text-brand-muted line-through">
              {formatPriceDh(originalUnitPrice)}
            </span>
          )}
        </div>

        {/* Color Selector */}
        {colors.length > 0 && (
          <div className="mt-6">
            <p className="text-sm font-semibold text-brand-navy mb-2.5">
              Couleur : <span className="font-normal text-brand-muted">{selectedColor}</span>
            </p>
            <div className="flex flex-wrap gap-2.5">
              {colors.map((c) => {
                const active = c.name === selectedColor;
                return (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => handleSelectColor(c.name)}
                    title={c.name}
                    className={`flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full border-2 text-xs font-semibold transition ${
                      active
                        ? 'border-brand-navy bg-white'
                        : 'border-brand-border bg-white hover:border-brand-muted'
                    }`}
                  >
                    <span
                      className="w-5 h-5 rounded-full border border-black/15"
                      style={{ backgroundColor: c.hex }}
                    />
                    {c.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Size Selector */}
        {sizesForColor.length > 0 && (
          <div className="mt-6">
            <div className="flex items-center justify-between mb-2.5">
              <p className="text-sm font-semibold text-brand-navy">
                Taille :{' '}
                <span className="font-normal text-brand-muted">
                  {selectedSize}
                </span>
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {sizesForColor.map((size) => {
                const variant = product.variants.find(
                  (v) => v.color_name === selectedColor && v.size === size
                );
                const out = !variant || variant.stock <= 0;
                const active = size === selectedSize;
                return (
                  <button
                    key={size}
                    type="button"
                    disabled={out}
                    onClick={() => {
                      setSelectedSize(size);
                      setQuantity(1);
                    }}
                    className={`min-w-[52px] px-4 py-2.5 rounded-xl border text-sm font-semibold transition ${
                      out
                        ? 'bg-brand-sand/50 text-brand-muted/60 border-brand-border line-through cursor-not-allowed'
                        : active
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

        {/* Stock Status */}
        <div className="mt-4">
          {stock > 5 ? (
            <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-olive">
              <span className="w-2 h-2 rounded-full bg-brand-olive" />
              En stock ({stock} disponibles)
            </p>
          ) : stock > 0 ? (
            <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-700">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              Plus que {stock} en stock !
            </p>
          ) : (
            <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-crimson">
              <span className="w-2 h-2 rounded-full bg-brand-crimson" />
              Rupture de stock pour cette combinaison
            </p>
          )}
        </div>

        {/* Quantity + Add to Cart + Favorite */}
        <div className="mt-6 flex items-stretch gap-3">
          <div className="inline-flex items-center border border-brand-border rounded-full bg-white px-1">
            <button
              type="button"
              aria-label="Diminuer la quantité"
              disabled={quantity <= 1}
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="p-2.5 rounded-full hover:bg-brand-sand disabled:opacity-40"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="w-8 text-center text-sm font-bold">{quantity}</span>
            <button
              type="button"
              aria-label="Augmenter la quantité"
              disabled={stock <= 0 || quantity >= stock}
              onClick={() => setQuantity((q) => Math.min(stock, q + 1))}
              className="p-2.5 rounded-full hover:bg-brand-sand disabled:opacity-40"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            disabled={!selectedVariant || stock <= 0}
            onClick={handleAddToCart}
            className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full bg-brand-terracotta hover:bg-brand-terracotta-dark disabled:bg-brand-border disabled:text-brand-muted text-white font-bold text-sm transition active:scale-[0.99]"
          >
            {justAdded ? (
              <>
                <Check className="w-4 h-4" /> Ajouté au panier
              </>
            ) : (
              <>
                <ShoppingBag className="w-4 h-4" />
                {stock > 0 ? 'Ajouter au panier' : 'Indisponible'}
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => toggleFavorite(product.id)}
            aria-label={fav ? 'Retirer des favoris' : 'Ajouter aux favoris'}
            className="w-12 h-12 shrink-0 rounded-full border border-brand-border bg-white hover:bg-brand-sand flex items-center justify-center transition"
          >
            <Heart
              className={`w-5 h-5 ${
                fav
                  ? 'fill-brand-terracotta text-brand-terracotta'
                  : 'text-brand-navy'
              }`}
            />
          </button>
        </div>

        {/* Delivery Info Box */}
        <div className="mt-7 rounded-2xl bg-white border border-brand-border p-4 space-y-3 text-sm">
          <div className="flex items-start gap-3">
            <Banknote className="w-4 h-4 text-brand-terracotta mt-0.5 shrink-0" />
            <p className="text-brand-navy">
              <strong>Paiement à la livraison</strong> — réglez en espèces à la réception de votre colis.
            </p>
          </div>
          <div className="flex items-start gap-3">
            <Truck className="w-4 h-4 text-brand-olive mt-0.5 shrink-0" />
            <p className="text-brand-navy">
              <strong>Livraison offerte dès {freeShippingThresholdDh} DH</strong> partout au Maroc (24 à 72h ouvrées).
            </p>
          </div>
          <div className="flex items-start gap-3">
            <RefreshCw className="w-4 h-4 text-brand-navy mt-0.5 shrink-0" />
            <p className="text-brand-navy">
              <strong>Échanges faciles sous 14 jours</strong> si la taille ne convient pas.
            </p>
          </div>
        </div>

        {/* Details Accordions */}
        <div className="mt-6 divide-y divide-brand-border border-y border-brand-border">
          <details open className="py-4 group">
            <summary className="font-semibold text-sm text-brand-navy cursor-pointer list-none flex items-center justify-between">
              Description
              <span className="text-brand-muted group-open:rotate-45 transition-transform">+</span>
            </summary>
            <p className="mt-2.5 text-sm text-brand-muted leading-relaxed">
              {product.description}
            </p>
          </details>
          {product.material && (
            <details className="py-4 group">
              <summary className="font-semibold text-sm text-brand-navy cursor-pointer list-none flex items-center justify-between">
                Matière & entretien
                <span className="text-brand-muted group-open:rotate-45 transition-transform">+</span>
              </summary>
              <p className="mt-2.5 text-sm text-brand-muted leading-relaxed">
                Composition : {product.material}. Lavage doux recommandé à 30°C.
              </p>
            </details>
          )}
          {selectedVariant?.sku && (
            <details className="py-4 group">
              <summary className="font-semibold text-sm text-brand-navy cursor-pointer list-none flex items-center justify-between">
                Référence produit
                <span className="text-brand-muted group-open:rotate-45 transition-transform">+</span>
              </summary>
              <p className="mt-2.5 text-xs font-mono text-brand-muted">
                SKU : {selectedVariant.sku}
              </p>
            </details>
          )}
        </div>
      </div>
    </div>
  );
}
