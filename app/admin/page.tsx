import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

export default async function AdminPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/giris');

const { data: profil } = await supabase
  .from('profiles')
  .select('rol')
  .eq('id', user.id)
  .single();

const role = (profil as { rol: string } | null)?.rol;

if (role !== 'admin') {
  redirect('/');
}

type Ilan = {
  id: string;
  baslik: string;
  kullanici_id: string;
  created_at: string;
};

const { data: bekleyenIlanlar } = await supabase
  .from('ilanlar')
  .select('id, baslik, kullanici_id, created_at')
  .eq('onaylandi', false)
  .order('created_at', { ascending: true });

const ilanlar = (bekleyenIlanlar ?? []) as Ilan[];

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-gold">Admin Paneli</h1>
      <h2 className="mt-6 font-semibold text-gray-muted">
        Onay Bekleyen İlanlar ({bekleyenIlanlar?.length ?? 0})
      </h2>

      <div className="mt-3 space-y-2">
        {ilanlar.map((ilan) => (
          <div key={ilan.id} className="flex items-center justify-between rounded-md border border-gray-card bg-gray-panel px-4 py-3">
            <span>{ilan.baslik}</span>
            {/* Onaylama/reddetme butonları için Server Action eklenecek:
                supabase.from('ilanlar').update({ onaylandi: true }).eq('id', ilan.id) */}
            <div className="flex gap-2 text-xs">
              <button className="rounded bg-green-600 px-3 py-1 text-white">Onayla</button>
              <button className="rounded bg-red-600 px-3 py-1 text-white">Reddet</button>
            </div>
          </div>
        ))}
        {(!bekleyenIlanlar || bekleyenIlanlar.length === 0) && (
          <p className="text-sm text-gray-muted">Onay bekleyen ilan yok.</p>
        )}
      </div>
    </div>
  );
}
