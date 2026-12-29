'use client';

import { createBrowserClient } from '@supabase/ssr';
import { getSupabasePublicEnv, isSupabaseConfigured } from './env';

export function createClient() {
  if (!isSupabaseConfigured()) {
    return null;
  }
  const { url, anonKey } = getSupabasePublicEnv();
  return createBrowserClient(url, anonKey);
}
