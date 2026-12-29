import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="max-w-xl mx-auto px-4 py-24 text-center">
      <p className="text-sm font-bold uppercase tracking-widest text-brand-terracotta mb-2">
        Erreur 404
      </p>
      <h1 className="font-display text-4xl text-brand-navy mb-3">
        Page introuvable
      </h1>
      <p className="text-sm text-brand-muted mb-7">
        Cette page ou ce produit n&apos;est plus disponible.
      </p>
      <Link
        href="/"
        className="inline-flex px-6 py-3 rounded-full bg-brand-navy text-white text-sm font-semibold hover:bg-brand-navy-soft transition"
      >
        Retour à l&apos;accueil
      </Link>
    </div>
  );
}
