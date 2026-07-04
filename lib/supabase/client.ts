import { createBrowserClient } from '@supabase/ssr';
import type { Database } from '@/types/database.types';

/**
 * Client Component'lerde ("use client" olan dosyalarda) kullanılacak Supabase client.
 * Örnek kullanım:
 *   const supabase = createClient();
 *   const { data } = await supabase.from('ilanlar').select('*');
 */
export function createClient() {
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
