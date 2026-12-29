import type { OrderStatus } from '@/types/store';

export function formatPriceDh(amount: number): string {
  const num = Number(amount);
  if (!Number.isFinite(num)) return '0 DH';
  const hasDecimals = Math.abs(num % 1) > 0.001;
  const formatted = new Intl.NumberFormat('fr-MA', {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: hasDecimals ? 2 : 0,
  }).format(num);
  return `${formatted} DH`;
}

export function formatDateFr(isoDate: string): string {
  try {
    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    }).format(new Date(isoDate));
  } catch {
    return isoDate;
  }
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'En attente',
  confirmed: 'Confirmée',
  preparing: 'En préparation',
  shipped: 'Expédiée',
  delivered: 'Livrée',
  cancelled: 'Annulée',
};

export const ORDER_STATUS_COLORS: Record<OrderStatus, string> = {
  pending: 'bg-amber-100 text-amber-900 border-amber-200',
  confirmed: 'bg-sky-100 text-sky-900 border-sky-200',
  preparing: 'bg-indigo-100 text-indigo-900 border-indigo-200',
  shipped: 'bg-purple-100 text-purple-900 border-purple-200',
  delivered: 'bg-emerald-100 text-emerald-900 border-emerald-200',
  cancelled: 'bg-rose-100 text-rose-900 border-rose-200',
};

export function sortSizes(sizes: string[]): string[] {
  const order = [
    'XS',
    'S',
    'M',
    'L',
    'XL',
    'XXL',
    '6 mois',
    '12 mois',
    '18 mois',
    '24 mois',
    '4 ans',
    '6 ans',
    '8 ans',
    '10 ans',
    '12 ans',
    '14 ans',
    'Unique',
  ];
  return [...sizes].sort((a, b) => {
    const ia = order.indexOf(a);
    const ib = order.indexOf(b);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    const na = Number(a);
    const nb = Number(b);
    if (!Number.isNaN(na) && !Number.isNaN(nb)) return na - nb;
    return a.localeCompare(b, 'fr');
  });
}

export function getPrimaryImage(
  images: { url: string; is_primary: boolean; sort_order: number; color_name: string | null }[],
  colorName?: string | null
): string {
  if (!images || images.length === 0) {
    return 'https://placehold.co/800x1000/F2EDE4/142033?text=ROBYO23%0APLACEHOLDER';
  }
  if (colorName) {
    const matched = images.find((img) => img.color_name === colorName);
    if (matched) return matched.url;
  }
  const primary = images.find((img) => img.is_primary);
  if (primary) return primary.url;
  return [...images].sort((a, b) => a.sort_order - b.sort_order)[0].url;
}
