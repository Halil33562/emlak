import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

export default async function PanelPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/giris');

  const [{ data: ilanlarim }, { data: favorilerim }, { data: mesajlarim }] = await Promise.all([
    supabase.from('ilanlar').select('id, baslik, aktif, onaylandi').eq('kullanici_id', user.id),
    supabase.from('favoriler').select('id, ilanlar(baslik)').eq('kullanici_id', user.id),
    supabase.from('mesajlar').select('id, mesaj, okundu').eq('alici_id', user.id).order('created_at', { ascending: false }).limit(5),
  ]);

  return (
    <div className="space-y-10">
      <h1 className="font-heading text-2xl font-bold text-gold">Panelim</h1>

      <section>
        <h2 className="font-semibold text-gray-muted">İlanlarım ({ilanlarim?.length ?? 0})</h2>
        <div className="mt-3 space-y-2">
          {ilanlarim?.map((ilan) => (
            <div key={ilan.id} className="flex items-center justify-between rounded-md border border-gray-card bg-gray-panel px-4 py-3">
              <span>{ilan.baslik}</span>
              <span className={`text-xs ${ilan.onaylandi ? 'text-green-400' : 'text-yellow-400'}`}>
                {ilan.onaylandi ? 'Onaylı' : 'Onay Bekliyor'}
              </span>
            </div>
          ))}
          {(!ilanlarim || ilanlarim.length === 0) && (
            <p className="text-sm text-gray-muted">Henüz ilan vermedin.</p>
          )}
        </div>
      </section>

      <section>
        <h2 className="font-semibold text-gray-muted">Favorilerim ({favorilerim?.length ?? 0})</h2>
        <div className="mt-3 space-y-2">
          {favorilerim?.map((f: any) => (
            <div key={f.id} className="rounded-md border border-gray-card bg-gray-panel px-4 py-3">
              {f.ilanlar?.baslik}
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="font-semibold text-gray-muted">Son Mesajlar</h2>
        <div className="mt-3 space-y-2">
          {mesajlarim?.map((m) => (
            <div key={m.id} className={`rounded-md border border-gray-card px-4 py-3 ${m.okundu ? 'bg-gray-panel' : 'bg-gray-card'}`}>
              {m.mesaj}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
