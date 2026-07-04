import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import type { Database } from '@/types/database.types';

/**
 * Server Component'lerde, Server Action'larda ve Route Handler'larda kullanılacak client.
 * Cookie tabanlı auth session'ı buradan okunur/yazılır.
 *
 * Örnek kullanım (bir Server Component içinde):
 *   const supabase = createClient();
 *   const { data: { user } } = await supabase.auth.getUser();
 */
export function createClient() {
  const cookieStore = cookies();

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Server Component içinden çağrılırsa set edilemez,
            // middleware zaten session'ı tazeliyor, sorun değil.
          }
        },
      },
    }
  );
}

/**
 * Sadece admin işlemleri için (RLS'i bypass eder!).
 * ASLA client tarafına import etme, sadece server-only dosyalarda kullan.
 * Örn: admin panelinde ilan onaylama, kullanıcı rolü değiştirme.
 */
export function createAdminClient() {
  const { createClient: createSupabaseClient } = require('@supabase/supabase-js');
  return createSupabaseClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } }
  );
}
