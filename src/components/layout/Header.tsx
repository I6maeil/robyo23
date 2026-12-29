'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { useStore } from '@/components/providers/StoreProvider';
import type { CategoryWithChildren } from '@/types/store';

export function Header({
  categories,
  announcementText,
}: {
  categories: CategoryWithChildren[];
  announcementText: string;
}) {
  const router = useRouter();
  const { cartCount, favoriteIds, openCart, userEmail } = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [activeDesktopCat, setActiveDesktopCat] = useState<string | null>(null);
  const [expandedMobileCat, setExpandedMobileCat] = useState<string | null>(null);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) return;
    setMobileSearchOpen(false);
    setMobileMenuOpen(false);
    router.push(`/recherche?q=${encodeURIComponent(trimmed)}`);
  };

  const hoveredCategory = categories.find((c) => c.slug === activeDesktopCat);

  return (
    <>
      {/* Announcement Bar */}
      <div className="bg-brand-navy text-brand-canvas text-xs sm:text-[13px] py-2 px-4 text-center font-medium tracking-wide">
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-brand-terracotta shrink-0" />
          <span className="truncate">{announcementText}</span>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header
        className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-brand-border"
        onMouseLeave={() => setActiveDesktopCat(null)}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-3 h-16 lg:h-[72px]">
            {/* Mobile Menu Button + Logo */}
            <div className="flex items-center gap-2 sm:gap-3">
              <button
                type="button"
                aria-label="Ouvrir le menu"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 -ml-2 rounded-full text-brand-navy hover:bg-brand-sand transition"
              >
                <Menu className="w-6 h-6" />
              </button>

              <Link
                href="/"
                className="flex items-center gap-1.5 group shrink-0"
                aria-label="ROBYO23 Accueil"
              >
                <span className="font-sans text-xl sm:text-2xl font-extrabold tracking-[-0.04em] text-brand-navy">
                  ROBYO
                </span>
                <span className="inline-flex items-center justify-center bg-brand-terracotta text-white text-xs sm:text-sm font-bold px-1.5 py-0.5 rounded-md -rotate-2 group-hover:rotate-0 transition-transform">
                  23
                </span>
              </Link>
            </div>

            {/* Desktop Search */}
            <form
              onSubmit={handleSearch}
              className="hidden md:flex flex-1 max-w-md lg:max-w-lg mx-4"
            >
              <div className="relative w-full">
                <Search className="w-4 h-4 text-brand-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Rechercher une robe, baskets, sac..."
                  aria-label="Rechercher un article"
                  className="w-full pl-10 pr-4 py-2.5 text-sm rounded-full bg-brand-canvas border border-brand-border text-brand-navy placeholder:text-brand-muted focus:border-brand-navy focus:bg-white transition outline-none"
                />
              </div>
            </form>

            {/* Right Actions */}
            <div className="flex items-center gap-1 sm:gap-2">
              <button
                type="button"
                aria-label="Rechercher"
                onClick={() => setMobileSearchOpen((v) => !v)}
                className="md:hidden p-2 rounded-full text-brand-navy hover:bg-brand-sand transition"
              >
                <Search className="w-5 h-5" />
              </button>

              <Link
                href="/compte"
                className="flex items-center gap-1.5 p-2 sm:px-3 rounded-full text-brand-navy hover:bg-brand-sand transition"
                aria-label="Mon compte"
              >
                <User className="w-5 h-5" />
                <span className="hidden lg:inline text-sm font-medium max-w-[110px] truncate">
                  {userEmail ? 'Mon compte' : 'Compte'}
                </span>
              </Link>

              <Link
                href="/compte/favoris"
                className="relative flex items-center gap-1.5 p-2 sm:px-3 rounded-full text-brand-navy hover:bg-brand-sand transition"
                aria-label="Mes favoris"
              >
                <Heart className="w-5 h-5" />
                {favoriteIds.length > 0 && (
                  <span className="absolute top-1 right-1 sm:top-0.5 sm:right-1.5 min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full bg-brand-terracotta text-white text-[10px] font-bold">
                    {favoriteIds.length}
                  </span>
                )}
              </Link>

              <button
                type="button"
                onClick={openCart}
                className="relative flex items-center gap-1.5 py-2 px-3 sm:px-4 rounded-full bg-brand-navy text-white hover:bg-brand-navy-soft transition"
                aria-label="Ouvrir le panier"
              >
                <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="hidden sm:inline text-sm font-medium">Panier</span>
                <span className="min-w-[20px] h-[20px] px-1 flex items-center justify-center rounded-full bg-brand-terracotta text-white text-[11px] font-bold">
                  {cartCount}
                </span>
              </button>
            </div>
          </div>

          {/* Mobile Search Bar */}
          {mobileSearchOpen && (
            <form onSubmit={handleSearch} className="md:hidden pb-3">
              <div className="relative">
                <Search className="w-4 h-4 text-brand-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Rechercher un article..."
                  className="w-full pl-10 pr-4 py-2.5 text-sm rounded-full bg-brand-canvas border border-brand-border text-brand-navy placeholder:text-brand-muted"
                />
              </div>
            </form>
          )}
        </div>

        {/* Desktop Mega Menu Bar */}
        <nav
          aria-label="Navigation principale"
          className="hidden lg:block border-t border-brand-border/70 bg-white"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <ul className="flex items-center justify-center gap-1">
              {categories.map((cat) => {
                const isActive = activeDesktopCat === cat.slug;
                return (
                  <li
                    key={cat.id}
                    onMouseEnter={() =>
                      setActiveDesktopCat(cat.children.length > 0 ? cat.slug : null)
                    }
                  >
                    <Link
                      href={`/categorie/${cat.slug}`}
                      className={`inline-flex items-center gap-1 px-4 py-3 text-sm font-semibold transition border-b-2 ${
                        cat.is_promo
                          ? 'text-brand-crimson hover:text-brand-crimson/80 border-transparent hover:border-brand-crimson'
                          : isActive
                          ? 'text-brand-terracotta border-brand-terracotta'
                          : 'text-brand-navy hover:text-brand-terracotta border-transparent'
                      }`}
                    >
                      {cat.name}
                      {cat.children.length > 0 && (
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-transform ${
                            isActive ? 'rotate-180' : ''
                          }`}
                        />
                      )}
                    </Link>
                  </li>
                );
              })}
              <li>
                <Link
                  href="/categorie/nouveautes"
                  className="inline-flex items-center px-4 py-3 text-sm font-semibold text-brand-navy hover:text-brand-terracotta border-b-2 border-transparent transition"
                >
                  Nouveautés
                </Link>
              </li>
            </ul>
          </div>
        </nav>

        {/* Desktop Mega Menu Dropdown Panel */}
        {hoveredCategory && hoveredCategory.children.length > 0 && (
          <div className="hidden lg:block absolute left-0 right-0 bg-white border-t border-brand-border shadow-soft z-50">
            <div className="max-w-7xl mx-auto px-8 py-8 grid grid-cols-12 gap-8">
              <div className="col-span-4">
                <p className="text-xs font-bold uppercase tracking-widest text-brand-terracotta mb-2">
                  Rayon {hoveredCategory.name}
                </p>
                <h3 className="font-display text-2xl text-brand-navy mb-2">
                  {hoveredCategory.name}
                </h3>
                <p className="text-sm text-brand-muted mb-5 max-w-xs">
                  {hoveredCategory.description}
                </p>
                <Link
                  href={`/categorie/${hoveredCategory.slug}`}
                  onClick={() => setActiveDesktopCat(null)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-navy hover:text-brand-terracotta transition"
                >
                  Tout voir dans {hoveredCategory.name}
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="col-span-5">
                <p className="text-xs font-bold uppercase tracking-widest text-brand-muted mb-4">
                  Sous-catégories
                </p>
                <ul className="grid grid-cols-2 gap-3">
                  {hoveredCategory.children.map((sub) => (
                    <li key={sub.id}>
                      <Link
                        href={`/categorie/${sub.slug}`}
                        onClick={() => setActiveDesktopCat(null)}
                        className="group flex items-center justify-between p-3 rounded-xl bg-brand-canvas hover:bg-brand-sand transition"
                      >
                        <span className="text-sm font-semibold text-brand-navy group-hover:text-brand-terracotta transition">
                          {sub.name}
                        </span>
                        <ChevronRight className="w-4 h-4 text-brand-muted group-hover:translate-x-0.5 transition-transform" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="col-span-3">
                <Link
                  href={`/categorie/${hoveredCategory.slug}`}
                  onClick={() => setActiveDesktopCat(null)}
                  className="block relative rounded-2xl overflow-hidden aspect-[4/3] bg-brand-sand group"
                >
                  {hoveredCategory.image_url && (
                    <img
                      src={hoveredCategory.image_url}
                      alt={hoveredCategory.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-navy/70 via-transparent to-transparent flex items-end p-4">
                    <span className="text-white text-sm font-semibold">
                      Découvrir la sélection →
                    </span>
                  </div>
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-brand-navy/50 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-[86%] max-w-sm bg-white h-full shadow-2xl flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-brand-border">
              <span className="font-sans text-lg font-extrabold tracking-tight text-brand-navy">
                ROBYO<span className="text-brand-terracotta">23</span>
              </span>
              <button
                type="button"
                aria-label="Fermer le menu"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-full hover:bg-brand-sand"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
              <Link
                href="/categorie/nouveautes"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-between px-3 py-3 rounded-xl font-semibold text-brand-navy hover:bg-brand-sand"
              >
                <span>Nouveautés</span>
                <ChevronRight className="w-4 h-4 text-brand-muted" />
              </Link>

              {categories.map((cat) => {
                const isExpanded = expandedMobileCat === cat.slug;
                return (
                  <div key={cat.id} className="border-b border-brand-border/50 pb-1">
                    <div className="flex items-center">
                      <Link
                        href={`/categorie/${cat.slug}`}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`flex-1 px-3 py-3 font-semibold ${
                          cat.is_promo ? 'text-brand-crimson' : 'text-brand-navy'
                        }`}
                      >
                        {cat.name}
                      </Link>
                      {cat.children.length > 0 && (
                        <button
                          type="button"
                          aria-label={`Afficher ${cat.name}`}
                          onClick={() =>
                            setExpandedMobileCat(isExpanded ? null : cat.slug)
                          }
                          className="p-2.5 text-brand-muted hover:text-brand-navy"
                        >
                          <ChevronDown
                            className={`w-4 h-4 transition-transform ${
                              isExpanded ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                      )}
                    </div>
                    {isExpanded && cat.children.length > 0 && (
                      <div className="pl-5 pr-2 pb-2 space-y-1">
                        {cat.children.map((sub) => (
                          <Link
                            key={sub.id}
                            href={`/categorie/${sub.slug}`}
                            onClick={() => setMobileMenuOpen(false)}
                            className="block py-2 px-3 rounded-lg text-sm text-brand-muted hover:text-brand-navy hover:bg-brand-canvas"
                          >
                            {sub.name}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="border-t border-brand-border p-4 bg-brand-canvas space-y-2">
              <Link
                href="/compte"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-white border border-brand-border text-sm font-semibold text-brand-navy"
              >
                <User className="w-4 h-4 text-brand-terracotta" />
                Mon compte & commandes
              </Link>
              <Link
                href="/compte/favoris"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-white border border-brand-border text-sm font-semibold text-brand-navy"
              >
                <Heart className="w-4 h-4 text-brand-terracotta" />
                Mes favoris ({favoriteIds.length})
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
