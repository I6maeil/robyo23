import type { Metadata } from 'next';
import { Fraunces, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { getCategories, getStoreSettings } from '@/lib/catalog';
import { StoreProvider } from '@/components/providers/StoreProvider';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { CartDrawer } from '@/components/layout/CartDrawer';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'ROBYO23 — Mode Famille, Chaussures & Sacs au Maroc',
  description:
    'Découvrez ROBYO23 : vêtements femme, homme, enfant, chaussures et sacs au Maroc. Prix en DH, paiement à la livraison partout au Maroc.',
};

export const dynamic = 'force-dynamic';

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [{ tree: categories, usingPlaceholderData }, settings] = await Promise.all([
    getCategories(),
    getStoreSettings(),
  ]);

  return (
    <html
      lang="fr"
      className={`${plusJakarta.variable} ${fraunces.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-brand-canvas text-brand-navy">
        <StoreProvider
          shippingFeeDh={settings.shipping_fee_dh}
          freeShippingThresholdDh={settings.free_shipping_threshold_dh}
        >
          <Header
            categories={categories}
            announcementText={settings.announcement_text}
          />
          {usingPlaceholderData && (
            <div className="bg-amber-50 border-b border-amber-200/80 text-amber-950 text-xs py-1.5 px-4 text-center">
              Mode aperçu : produits et visuels <strong>PLACEHOLDER</strong> actifs (connectez Supabase dans{' '}
              <code className="font-mono bg-amber-100 px-1 rounded">.env.local</code> pour charger votre base).
            </div>
          )}
          <main className="flex-1">{children}</main>
          <Footer categories={categories} settings={settings} />
          <CartDrawer />
        </StoreProvider>
      </body>
    </html>
  );
}
