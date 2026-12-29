'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { Heart, LogOut, Package, ShieldAlert, User } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { isSupabaseConfigured } from '@/lib/supabase/env';
import {
  formatDateFr,
  formatPriceDh,
  ORDER_STATUS_COLORS,
  ORDER_STATUS_LABELS,
} from '@/lib/format';
import { useStore } from '@/components/providers/StoreProvider';
import type { Order } from '@/types/store';

export function AccountClient() {
  const { favoriteIds } = useStore();
  const configured = isSupabaseConfigured();

  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(configured);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'error'; text: string } | null>(
    null
  );
  const [user, setUser] = useState<{ id: string; email: string; name: string | null } | null>(
    null
  );
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    if (!configured) return;
    const supabase = createClient();
    if (!supabase) return;

    const loadUser = async () => {
      const { data } = await supabase.auth.getUser();
      if (data.user) {
        const [{ data: profile }, { data: orderRows }] = await Promise.all([
          supabase
            .from('profiles')
            .select('full_name')
            .eq('id', data.user.id)
            .single(),
          supabase
            .from('orders')
            .select('*, order_items (*)')
            .eq('user_id', data.user.id)
            .order('created_at', { ascending: false }),
        ]);

        setUser({
          id: data.user.id,
          email: data.user.email ?? '',
          name: profile?.full_name ?? null,
        });
        setOrders((orderRows as Order[]) ?? []);
      }
      setLoading(false);
    };
    loadUser();
  }, [configured]);

  const handleAuth = async (e: FormEvent) => {
    e.preventDefault();
    const supabase = createClient();
    if (!supabase) return;

    setSubmitting(true);
    setMessage(null);

    try {
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        window.location.reload();
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName.trim() },
          },
        });
        if (error) throw error;
        setMessage({
          type: 'ok',
          text: 'Compte créé ! Vérifiez votre boîte mail si la confirmation est activée, puis connectez-vous.',
        });
        setMode('login');
      }
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Une erreur est survenue.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    const supabase = createClient();
    if (!supabase) return;
    await supabase.auth.signOut();
    window.location.reload();
  };

  if (!configured) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <h1 className="font-display text-3xl sm:text-4xl text-brand-navy">
          Mon compte
        </h1>
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-6 flex items-start gap-4">
          <ShieldAlert className="w-6 h-6 text-amber-700 shrink-0 mt-0.5" />
          <div className="space-y-2 text-sm text-amber-950">
            <p className="font-bold">Authentification Supabase non configurée</p>
            <p>
              Pour activer la connexion client et l&apos;historique réel de vos commandes, renseignez{' '}
              <code className="bg-amber-100 px-1.5 py-0.5 rounded font-mono text-xs">
                NEXT_PUBLIC_SUPABASE_URL
              </code>{' '}
              et{' '}
              <code className="bg-amber-100 px-1.5 py-0.5 rounded font-mono text-xs">
                NEXT_PUBLIC_SUPABASE_ANON_KEY
              </code>{' '}
              dans votre fichier <code className="font-mono">.env.local</code>.
            </p>
          </div>
        </div>

        <Link
          href="/compte/favoris"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-brand-navy text-white text-sm font-semibold hover:bg-brand-navy-soft transition"
        >
          <Heart className="w-4 h-4" />
          Voir mes favoris ({favoriteIds.length})
        </Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center text-brand-muted">
        Chargement de votre espace client...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-12">
        <div className="rounded-3xl bg-white border border-brand-border p-7 sm:p-8 shadow-card">
          <h1 className="font-display text-3xl text-brand-navy mb-1">
            {mode === 'login' ? 'Connexion' : 'Créer un compte'}
          </h1>
          <p className="text-sm text-brand-muted mb-6">
            Suivez vos commandes et retrouvez vos favoris ROBYO23.
          </p>

          <div className="grid grid-cols-2 gap-1 p-1 rounded-full bg-brand-sand mb-6">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setMessage(null);
              }}
              className={`py-2 rounded-full text-xs font-bold transition ${
                mode === 'login'
                  ? 'bg-white text-brand-navy shadow-sm'
                  : 'text-brand-muted'
              }`}
            >
              Se connecter
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setMessage(null);
              }}
              className={`py-2 rounded-full text-xs font-bold transition ${
                mode === 'signup'
                  ? 'bg-white text-brand-navy shadow-sm'
                  : 'text-brand-muted'
              }`}
            >
              S&apos;inscrire
            </button>
          </div>

          {message && (
            <div
              className={`mb-4 rounded-xl px-4 py-3 text-xs font-medium ${
                message.type === 'ok'
                  ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                  : 'bg-rose-50 text-rose-900 border border-rose-200'
              }`}
            >
              {message.text}
            </div>
          )}

          <form onSubmit={handleAuth} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-semibold text-brand-navy mb-1.5">
                  Nom complet
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-brand-border bg-brand-canvas text-sm outline-none focus:border-brand-navy"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-brand-navy mb-1.5">
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-brand-border bg-brand-canvas text-sm outline-none focus:border-brand-navy"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-brand-navy mb-1.5">
                Mot de passe
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-brand-border bg-brand-canvas text-sm outline-none focus:border-brand-navy"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-full bg-brand-terracotta hover:bg-brand-terracotta-dark disabled:opacity-60 text-white font-bold text-sm transition"
            >
              {submitting
                ? 'Patientez...'
                : mode === 'login'
                ? 'Se connecter'
                : 'Créer mon compte'}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-brand-border text-center">
            <Link
              href="/compte/favoris"
              className="text-xs font-semibold text-brand-navy hover:text-brand-terracotta transition"
            >
              Accéder à mes favoris ({favoriteIds.length}) →
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-brand-border">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-brand-navy text-white flex items-center justify-center">
            <User className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display text-2xl sm:text-3xl text-brand-navy">
              Bonjour{user.name ? `, ${user.name}` : ''}
            </h1>
            <p className="text-xs sm:text-sm text-brand-muted">{user.email}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/compte/favoris"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-brand-border bg-white text-sm font-semibold text-brand-navy hover:bg-brand-sand transition"
          >
            <Heart className="w-4 h-4 text-brand-terracotta" />
            Favoris ({favoriteIds.length})
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-brand-border bg-white text-sm font-semibold text-brand-muted hover:text-brand-crimson transition"
          >
            <LogOut className="w-4 h-4" />
            Déconnexion
          </button>
        </div>
      </div>

      {/* Order History */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <Package className="w-5 h-5 text-brand-terracotta" />
          <h2 className="font-display text-2xl text-brand-navy">
            Historique de mes commandes
          </h2>
        </div>

        {orders.length === 0 ? (
          <div className="rounded-2xl bg-white border border-brand-border p-10 text-center">
            <p className="font-semibold text-brand-navy mb-1">
              Aucune commande pour le moment
            </p>
            <p className="text-sm text-brand-muted mb-5">
              Vos futures commandes ROBYO23 apparaîtront ici.
            </p>
            <Link
              href="/categorie/nouveautes"
              className="inline-flex px-5 py-2.5 rounded-full bg-brand-navy text-white text-sm font-semibold"
            >
              Découvrir la boutique
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div
                key={order.id}
                className="rounded-2xl bg-white border border-brand-border p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-brand-border/70">
                  <div>
                    <p className="text-sm font-bold text-brand-navy">
                      Commande {order.order_number}
                    </p>
                    <p className="text-xs text-brand-muted">
                      {formatDateFr(order.created_at)} • {order.customer_city}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold border ${
                        ORDER_STATUS_COLORS[order.status]
                      }`}
                    >
                      {ORDER_STATUS_LABELS[order.status]}
                    </span>
                    <span className="text-base font-extrabold text-brand-navy">
                      {formatPriceDh(order.total_dh)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
