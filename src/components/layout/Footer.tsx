import Link from 'next/link';
import { Banknote, Mail, MapPin, Phone, RefreshCw, ShieldCheck, Truck } from 'lucide-react';
import type { CategoryWithChildren, StoreSettings } from '@/types/store';

export function Footer({
  categories,
  settings,
}: {
  categories: CategoryWithChildren[];
  settings: StoreSettings;
}) {
  return (
    <footer className="bg-brand-navy text-brand-canvas mt-16">
      {/* Trust Strip */}
      <div className="border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: Truck,
              title: 'Livraison au Maroc',
              desc: `Offerte dès ${settings.free_shipping_threshold_dh} DH`,
            },
            {
              icon: Banknote,
              title: 'Paiement à la livraison',
              desc: 'Payez en espèces à la réception',
            },
            {
              icon: RefreshCw,
              title: 'Échanges faciles',
              desc: '14 jours pour changer de taille',
            },
            {
              icon: ShieldCheck,
              title: 'Qualité famille',
              desc: 'Sélection pensée pour durer',
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-white/10 shrink-0">
                <Icon className="w-5 h-5 text-brand-terracotta" />
              </div>
              <div>
                <p className="text-sm font-bold text-white">{title}</p>
                <p className="text-xs text-white/70 mt-0.5">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Footer Columns */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        <div>
          <Link href="/" className="inline-flex items-center gap-1.5 mb-4">
            <span className="text-2xl font-extrabold tracking-tight text-white">
              ROBYO
            </span>
            <span className="bg-brand-terracotta text-white text-sm font-bold px-1.5 py-0.5 rounded-md -rotate-2">
              23
            </span>
          </Link>
          <p className="text-sm text-white/75 leading-relaxed mb-5">
            La mode accessible et soignée pour toute la famille au Maroc : vêtements femme, homme, enfant, chaussures et sacs du quotidien.
          </p>
          <div className="space-y-2 text-xs text-white/75">
            <p className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-brand-terracotta" />
              Casablanca, Maroc (livraison nationale)
            </p>
            <p className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-brand-terracotta" />
              {settings.contact_phone}
            </p>
            <p className="flex items-center gap-2">
              <Mail className="w-3.5 h-3.5 text-brand-terracotta" />
              {settings.contact_email}
            </p>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
            Rayons
          </h3>
          <ul className="space-y-2.5 text-sm text-white/75">
            {categories.map((cat) => (
              <li key={cat.id}>
                <Link
                  href={`/categorie/${cat.slug}`}
                  className="hover:text-white transition"
                >
                  {cat.name}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/categorie/nouveautes"
                className="hover:text-white transition"
              >
                Nouveautés
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
            Espace client
          </h3>
          <ul className="space-y-2.5 text-sm text-white/75">
            <li>
              <Link href="/compte" className="hover:text-white transition">
                Mon compte
              </Link>
            </li>
            <li>
              <Link href="/compte" className="hover:text-white transition">
                Mes commandes
              </Link>
            </li>
            <li>
              <Link href="/compte/favoris" className="hover:text-white transition">
                Mes favoris
              </Link>
            </li>
            <li>
              <Link href="/panier" className="hover:text-white transition">
                Mon panier
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
            Offres & Nouveautés
          </h3>
          <p className="text-sm text-white/75 mb-4">
            Recevez nos ventes privées et nouvelles collections famille en avant-première.
          </p>
          <div className="flex gap-2">
            <input
              type="email"
              placeholder="Votre email"
              aria-label="Adresse email newsletter"
              className="flex-1 min-w-0 px-3.5 py-2.5 rounded-full bg-white/10 border border-white/20 text-sm text-white placeholder:text-white/50 focus:border-brand-terracotta outline-none"
            />
            <button
              type="button"
              className="px-4 py-2.5 rounded-full bg-brand-terracotta hover:bg-brand-terracotta-dark text-white text-sm font-semibold transition shrink-0"
            >
              OK
            </button>
          </div>
          <p className="text-[11px] text-white/50 mt-3">
            Les articles et visuels marqués « PLACEHOLDER » sont des exemples de démonstration.
          </p>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10 py-5 px-4 text-center text-xs text-white/60">
        © {new Date().getFullYear()} ROBYO23 — Tous droits réservés • Boutique mode famille au Maroc
      </div>
    </footer>
  );
}
