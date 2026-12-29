'use client';

import Link from 'next/link';
import { ArrowLeft, Minus, Plus, ShieldCheck, ShoppingBag, Trash2 } from 'lucide-react';
import { useStore } from '@/components/providers/StoreProvider';
import { formatPriceDh } from '@/lib/format';

export default function CartPage() {
  const {
    cart,
    cartSubtotalDh,
    updateCartQuantity,
    removeFromCart,
    shippingFeeDh,
    freeShippingThresholdDh,
    hydrated,
  } = useStore();

  const shipping =
    cart.length === 0 ? 0 : cartSubtotalDh >= freeShippingThresholdDh ? 0 : shippingFeeDh;
  const total = cartSubtotalDh + shipping;

  if (!hydrated) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 text-center text-brand-muted">
        Chargement de votre panier...
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="mb-8">
        <Link
          href="/categorie/tout"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-muted hover:text-brand-navy mb-3"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Continuer mes achats
        </Link>
        <h1 className="font-display text-3xl sm:text-4xl text-brand-navy">
          Mon panier
        </h1>
      </div>

      {cart.length === 0 ? (
        <div className="rounded-3xl bg-white border border-brand-border p-12 text-center">
          <ShoppingBag className="w-10 h-10 text-brand-muted mx-auto mb-3" />
          <p className="font-semibold text-brand-navy mb-1">
            Votre panier est vide
          </p>
          <p className="text-sm text-brand-muted mb-6">
            Ajoutez des articles depuis le catalogue pour continuer.
          </p>
          <Link
            href="/categorie/nouveautes"
            className="inline-flex px-6 py-3 rounded-full bg-brand-navy text-white text-sm font-semibold"
          >
            Découvrir les nouveautés
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-4">
            {cart.map((item) => (
              <div
                key={item.variantId}
                className="flex gap-4 p-4 rounded-2xl bg-white border border-brand-border"
              >
                <Link
                  href={`/produit/${item.productSlug}`}
                  className="w-24 h-28 rounded-xl overflow-hidden bg-brand-sand shrink-0"
                >
                  <img
                    src={item.imageUrl}
                    alt={item.productName}
                    className="w-full h-full object-cover"
                  />
                </Link>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between gap-2">
                    <Link
                      href={`/produit/${item.productSlug}`}
                      className="font-semibold text-brand-navy hover:text-brand-terracotta line-clamp-2 text-sm sm:text-base"
                    >
                      {item.productName}
                    </Link>
                    <button
                      type="button"
                      aria-label="Supprimer"
                      onClick={() => removeFromCart(item.variantId)}
                      className="text-brand-muted hover:text-brand-crimson p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs text-brand-muted mt-1">
                    Couleur : {item.colorName} • Taille : {item.size}
                  </p>
                  <div className="flex items-center justify-between mt-4">
                    <div className="inline-flex items-center border border-brand-border rounded-full">
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQuantity(item.variantId, item.quantity - 1)
                        }
                        className="p-2 hover:bg-brand-sand rounded-l-full"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-3 text-sm font-bold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        disabled={item.quantity >= item.stock}
                        onClick={() =>
                          updateCartQuantity(item.variantId, item.quantity + 1)
                        }
                        className="p-2 hover:bg-brand-sand rounded-r-full disabled:opacity-40"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="font-bold text-brand-navy">
                      {formatPriceDh(item.unitPriceDh * item.quantity)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl bg-white border border-brand-border p-6 sticky top-28 space-y-4">
              <h2 className="font-display text-xl text-brand-navy">
                Récapitulatif
              </h2>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-brand-muted">
                  <span>Sous-total</span>
                  <span className="font-semibold text-brand-navy">
                    {formatPriceDh(cartSubtotalDh)}
                  </span>
                </div>
                <div className="flex justify-between text-brand-muted">
                  <span>Livraison estimée</span>
                  <span className="font-semibold text-brand-navy">
                    {shipping === 0 ? 'Offerte' : formatPriceDh(shipping)}
                  </span>
                </div>
                <div className="flex justify-between text-base font-extrabold text-brand-navy pt-3 border-t border-brand-border">
                  <span>Total estimé</span>
                  <span>{formatPriceDh(total)}</span>
                </div>
              </div>

              <div className="rounded-2xl bg-brand-sand/80 border border-brand-border p-4 text-xs text-brand-navy leading-relaxed flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-brand-terracotta shrink-0 mt-0.5" />
                <p>
                  <strong>Étape 3 à venir :</strong> le formulaire complet de commande (nom, téléphone, ville, adresse, paiement à la livraison) et la validation serveur via{' '}
                  <code className="font-mono">create_cod_order</code> seront ajoutés dès que vous aurez validé les pages boutique.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
