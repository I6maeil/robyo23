'use client';

import Link from 'next/link';
import { Minus, Plus, ShoppingBag, Trash2, Truck, X } from 'lucide-react';
import { useStore } from '@/components/providers/StoreProvider';
import { formatPriceDh } from '@/lib/format';

export function CartDrawer() {
  const {
    cart,
    cartCount,
    cartSubtotalDh,
    isCartOpen,
    closeCart,
    updateCartQuantity,
    removeFromCart,
    shippingFeeDh,
    freeShippingThresholdDh,
  } = useStore();

  if (!isCartOpen) return null;

  const remainingForFree = Math.max(0, freeShippingThresholdDh - cartSubtotalDh);
  const progress = Math.min(100, (cartSubtotalDh / freeShippingThresholdDh) * 100);
  const estimatedShipping =
    cart.length === 0 ? 0 : cartSubtotalDh >= freeShippingThresholdDh ? 0 : shippingFeeDh;
  const estimatedTotal = cartSubtotalDh + estimatedShipping;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-brand-navy/50 backdrop-blur-xs"
        onClick={closeCart}
      />

      <aside
        aria-label="Votre panier"
        className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-brand-border">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-brand-terracotta" />
            <h2 className="text-lg font-bold text-brand-navy">
              Mon panier ({cartCount})
            </h2>
          </div>
          <button
            type="button"
            aria-label="Fermer le panier"
            onClick={closeCart}
            className="p-2 rounded-full hover:bg-brand-sand transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free shipping progress */}
        <div className="px-5 py-3 bg-brand-canvas border-b border-brand-border">
          <div className="flex items-center gap-2 text-xs font-medium text-brand-navy mb-2">
            <Truck className="w-4 h-4 text-brand-olive shrink-0" />
            {remainingForFree === 0 && cart.length > 0 ? (
              <span>Bravo ! La livraison au Maroc est offerte.</span>
            ) : (
              <span>
                Plus que{' '}
                <strong className="text-brand-terracotta">
                  {formatPriceDh(remainingForFree)}
                </strong>{' '}
                pour la livraison offerte.
              </span>
            )}
          </div>
          <div className="h-1.5 w-full bg-brand-border rounded-full overflow-hidden">
            <div
              className="h-full bg-brand-olive transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-16 h-16 rounded-full bg-brand-sand flex items-center justify-center mb-4">
                <ShoppingBag className="w-7 h-7 text-brand-muted" />
              </div>
              <p className="font-semibold text-brand-navy mb-1">
                Votre panier est vide
              </p>
              <p className="text-sm text-brand-muted mb-6 max-w-xs">
                Découvrez nos nouveautés mode, chaussures et sacs pour toute la famille.
              </p>
              <Link
                href="/categorie/nouveautes"
                onClick={closeCart}
                className="px-6 py-3 rounded-full bg-brand-navy text-white text-sm font-semibold hover:bg-brand-navy-soft transition"
              >
                Découvrir les nouveautés
              </Link>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.variantId}
                className="flex gap-3.5 pb-4 border-b border-brand-border/70"
              >
                <Link
                  href={`/produit/${item.productSlug}`}
                  onClick={closeCart}
                  className="w-20 h-24 rounded-xl overflow-hidden bg-brand-sand shrink-0"
                >
                  <img
                    src={item.imageUrl}
                    alt={item.productName}
                    className="w-full h-full object-cover"
                  />
                </Link>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={`/produit/${item.productSlug}`}
                      onClick={closeCart}
                      className="text-sm font-semibold text-brand-navy hover:text-brand-terracotta line-clamp-2"
                    >
                      {item.productName}
                    </Link>
                    <button
                      type="button"
                      aria-label="Retirer l'article"
                      onClick={() => removeFromCart(item.variantId)}
                      className="p-1 text-brand-muted hover:text-brand-crimson transition shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-xs text-brand-muted mt-1">
                    {item.colorName} • Taille {item.size}
                  </p>

                  <div className="flex items-center justify-between mt-3">
                    <div className="inline-flex items-center border border-brand-border rounded-full bg-white">
                      <button
                        type="button"
                        aria-label="Diminuer la quantité"
                        onClick={() =>
                          updateCartQuantity(item.variantId, item.quantity - 1)
                        }
                        className="p-1.5 hover:bg-brand-sand rounded-l-full"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2.5 text-xs font-bold">{item.quantity}</span>
                      <button
                        type="button"
                        aria-label="Augmenter la quantité"
                        disabled={item.quantity >= item.stock}
                        onClick={() =>
                          updateCartQuantity(item.variantId, item.quantity + 1)
                        }
                        className="p-1.5 hover:bg-brand-sand rounded-r-full disabled:opacity-40"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="text-right">
                      <p className="text-sm font-bold text-brand-navy">
                        {formatPriceDh(item.unitPriceDh * item.quantity)}
                      </p>
                      {item.discountPercent > 0 && (
                        <p className="text-[11px] text-brand-muted line-through">
                          {formatPriceDh(item.originalPriceDh * item.quantity)}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="p-5 border-t border-brand-border bg-brand-canvas space-y-3">
            <div className="flex justify-between text-sm text-brand-muted">
              <span>Sous-total</span>
              <span className="font-medium text-brand-navy">
                {formatPriceDh(cartSubtotalDh)}
              </span>
            </div>
            <div className="flex justify-between text-sm text-brand-muted">
              <span>Livraison (estimation)</span>
              <span className="font-medium text-brand-navy">
                {estimatedShipping === 0
                  ? 'Offerte'
                  : formatPriceDh(estimatedShipping)}
              </span>
            </div>
            <div className="flex justify-between text-base font-bold text-brand-navy pt-2 border-t border-brand-border">
              <span>Total estimé</span>
              <span>{formatPriceDh(estimatedTotal)}</span>
            </div>

            <Link
              href="/panier"
              onClick={closeCart}
              className="block w-full text-center py-3.5 rounded-full bg-brand-terracotta hover:bg-brand-terracotta-dark text-white font-semibold text-sm transition"
            >
              Voir le panier & commander
            </Link>
            <p className="text-[11px] text-center text-brand-muted">
              Paiement à la livraison • Prix final vérifié côté serveur
            </p>
          </div>
        )}
      </aside>
    </div>
  );
}
