import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';

interface Props {
  searchParams: {
    durum?: string;
    q?: string;
    minFiyat?: string;
    maxFiyat?: string;
    oda_sayisi?: string;
  };
}

export default async function IlanlarPage({ searchParams }: Props) {
  const supabase = createClient();

  let query = supabase
    .from('ilanlar')
    .select('id, baslik, fiyat, il, ilce, metre_kare, durum, oda_sayisi')
    .eq('aktif', true)
    .eq('onaylandi', true)
    .order('created_at', { ascending: false });

  if (searchParams.durum) query = query.eq('durum', searchParams.durum);
  if (searchParams.minFiyat) query = query.gte('fiyat', Number(searchParams.minFiyat));
  if (searchParams.maxFiyat) query = query.lte('fiyat', Number(searchParams.maxFiyat));
  if (searchParams.oda_sayisi) query = query.eq('oda_sayisi', searchParams.oda_sayisi);
  if (searchParams.q) {
    // il/ilce/mahalle içinde basit arama
    query = query.or(
      `il.ilike.%${searchParams.q}%,ilce.ilike.%${searchParams.q}%,mahalle.ilike.%${searchParams.q}%`
    );
  }

  const { data: ilanlar, error } = await query;

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
      {/* FİLTRE PANELİ */}
      <aside className="lg:col-span-1">
        <form className="space-y-4 rounded-xl border border-gray-card bg-gray-panel p-5">
          <h2 className="font-heading text-lg font-bold text-gold">Filtrele</h2>

          <div>
            <label className="text-sm text-gray-muted">Durum</label>
            <select name="durum" defaultValue={searchParams.durum} className="mt-1 w-full rounded-md border border-gray-card bg-base px-3 py-2 text-sm">
              <option value="">Hepsi</option>
              <option value="satilik">Satılık</option>
              <option value="kiralik">Kiralık</option>
            </select>
          </div>

          <div>
            <label className="text-sm text-gray-muted">Ara (il/ilçe/mahalle)</label>
            <input name="q" defaultValue={searchParams.q} className="mt-1 w-full rounded-md border border-gray-card bg-base px-3 py-2 text-sm" />
          </div>

          <div className="flex gap-2">
            <div className="flex-1">
              <label className="text-sm text-gray-muted">Min Fiyat</label>
              <input name="minFiyat" type="number" defaultValue={searchParams.minFiyat} className="mt-1 w-full rounded-md border border-gray-card bg-base px-3 py-2 text-sm" />
            </div>
            <div className="flex-1">
              <label className="text-sm text-gray-muted">Max Fiyat</label>
              <input name="maxFiyat" type="number" defaultValue={searchParams.maxFiyat} className="mt-1 w-full rounded-md border border-gray-card bg-base px-3 py-2 text-sm" />
            </div>
          </div>

          <button className="w-full rounded-md bg-gold px-4 py-2 font-semibold text-base hover:bg-gold-light transition-colors">
            Filtrele
          </button>
        </form>
      </aside>

      {/* SONUÇLAR */}
      <div className="lg:col-span-3">
        <h1 className="font-heading text-2xl font-bold text-gold">İlanlar</h1>

        {error && (
          <p className="mt-4 text-red-400">
            Bir hata oluştu: {error.message}. Supabase bağlantı bilgilerini (.env.local) kontrol et.
          </p>
        )}

        {!error && (!ilanlar || ilanlar.length === 0) && (
          <p className="mt-4 text-gray-muted">Kriterlere uygun ilan bulunamadı.</p>
        )}

        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {ilanlar?.map((ilan) => (
            <Link
              key={ilan.id}
              href={`/ilanlar/${ilan.id}`}
              className="rounded-xl border border-gray-card bg-gray-panel p-4 transition-transform hover:-translate-y-1"
            >
              <p className="text-xs uppercase tracking-wide text-gold">
                {ilan.durum === 'satilik' ? 'Satılık' : 'Kiralık'}
              </p>
              <h3 className="mt-2 font-semibold">{ilan.baslik}</h3>
              <p className="mt-1 text-sm text-gray-muted">
                {ilan.ilce}, {ilan.il} · {ilan.metre_kare} m² · {ilan.oda_sayisi ?? '-'}
              </p>
              <p className="mt-2 font-heading text-lg font-bold text-gold">
                {ilan.fiyat.toLocaleString('tr-TR')} ₺
              </p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
