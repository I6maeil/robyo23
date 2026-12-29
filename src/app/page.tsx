import Link from 'next/link';
import { ArrowRight, Banknote, PackageCheck, RefreshCw, Truck } from 'lucide-react';
import { HeroSlider } from '@/components/home/HeroSlider';
import { ProductCard } from '@/components/product/ProductCard';
import { getAllActiveProducts, getCategories, getStoreSettings } from '@/lib/catalog';

export default async function HomePage() {
  const [{ tree: categories }, { products }, settings] = await Promise.all([
    getCategories(),
    getAllActiveProducts(),
    getStoreSettings(),
  ]);

  const newArrivals = products.filter((p) => p.is_new_arrival).slice(0, 8);
  const promoProducts = products
    .filter((p) => p.discount_percent > 0)
    .sort((a, b) => b.discount_percent - a.discount_percent)
    .slice(0, 4);
  const featured = products.filter((p) => p.is_featured).slice(0, 4);

  return (
    <div className="space-y-14 sm:space-y-20">
      {/* Hero Slider */}
      <HeroSlider />

      {/* Category Tiles */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-brand-terracotta mb-1">
              Tous nos univers
            </p>
            <h2 className="font-display text-2xl sm:text-3xl text-brand-navy">
              Shopper par rayon
            </h2>
          </div>
          <Link
            href="/categorie/tout"
            className="hidden sm:inline-flex items-center gap-1 text-sm font-semibold text-brand-navy hover:text-brand-terracotta transition"
          >
            Tout voir <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/categorie/${cat.slug}`}
              className="group relative rounded-2xl overflow-hidden aspect-[4/5] bg-brand-sand shadow-card"
            >
              {cat.image_url && (
                <img
                  src={cat.image_url}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-brand-navy/80 via-brand-navy/10 to-transparent flex flex-col justify-end p-4">
                <span
                  className={`text-base font-bold text-white ${
                    cat.is_promo ? 'text-amber-200' : ''
                  }`}
                >
                  {cat.name}
                </span>
                <span className="text-[11px] text-white/80 font-medium flex items-center gap-1 mt-0.5">
                  Découvrir <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Value Props Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[
            {
              icon: Truck,
              title: 'Livraison 24–72h',
              text: `Partout au Maroc • Offerte dès ${settings.free_shipping_threshold_dh} DH`,
            },
            {
              icon: Banknote,
              title: 'Paiement à la livraison',
              text: 'Commandez en toute confiance, payez en espèces',
            },
            {
              icon: RefreshCw,
              title: 'Échange facile',
              text: '14 jours pour échanger votre taille',
            },
            {
              icon: PackageCheck,
              title: 'Qualité famille',
              text: 'Vêtements, chaussures et sacs sélectionnés',
            },
          ].map(({ icon: Icon, title, text }) => (
            <div
              key={title}
              className="rounded-2xl bg-white border border-brand-border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-3"
            >
              <div className="w-10 h-10 rounded-xl bg-brand-sand flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5 text-brand-terracotta" />
              </div>
              <div>
                <p className="text-sm font-bold text-brand-navy">{title}</p>
                <p className="text-xs text-brand-muted mt-0.5">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* New Arrivals */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-brand-terracotta mb-1">
              Tout juste arrivés
            </p>
            <h2 className="font-display text-2xl sm:text-3xl text-brand-navy">
              Nouveautés de la saison
            </h2>
          </div>
          <Link
            href="/categorie/nouveautes"
            className="inline-flex items-center gap-1 text-sm font-semibold text-brand-navy hover:text-brand-terracotta transition shrink-0"
          >
            Voir tout <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {newArrivals.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Editorial Promo Split Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl overflow-hidden bg-brand-sand border border-brand-border grid grid-cols-1 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6 p-8 sm:p-12 lg:p-14">
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-brand-crimson text-white text-xs font-bold uppercase tracking-wider mb-4">
              Offres limitées
            </span>
            <h2 className="font-display text-3xl sm:text-4xl text-brand-navy leading-tight mb-4">
              Les promotions famille jusqu’à -40%
            </h2>
            <p className="text-sm sm:text-base text-brand-muted mb-7 max-w-md leading-relaxed">
              Profitez de remises immédiates sur une sélection de vestes, chinos, sandales et sacs ROBYO23. Les réductions sont déjà appliquées sur les prix affichés.
            </p>
            <Link
              href="/categorie/soldes"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-brand-crimson hover:bg-brand-crimson/90 text-white text-sm font-bold transition"
            >
              Découvrir les soldes <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="lg:col-span-6 h-64 sm:h-80 lg:h-[400px]">
            <img
              src="https://placehold.co/900x600/9B2226/FAF8F4?text=PLACEHOLDER%0APromotions+ROBYO23+-40%25"
              alt="Promotions ROBYO23 jusqu'à -40%"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Promotions Grid */}
      {promoProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-brand-crimson mb-1">
                Bonnes affaires
              </p>
              <h2 className="font-display text-2xl sm:text-3xl text-brand-navy">
                Promotions du moment
              </h2>
            </div>
            <Link
              href="/categorie/soldes"
              className="inline-flex items-center gap-1 text-sm font-semibold text-brand-crimson hover:opacity-80 transition shrink-0"
            >
              Tous les soldes <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {promoProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* Featured Favorites */}
      {featured.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-brand-terracotta mb-1">
                Sélection ROBYO23
              </p>
              <h2 className="font-display text-2xl sm:text-3xl text-brand-navy">
                Coups de cœur famille
              </h2>
            </div>
            <Link
              href="/categorie/tout"
              className="inline-flex items-center gap-1 text-sm font-semibold text-brand-navy hover:text-brand-terracotta transition shrink-0"
            >
              Tout le catalogue <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
