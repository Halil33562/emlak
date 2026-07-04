import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';

export default async function HomePage() {
  const supabase = createClient();

  // Son eklenen 6 aktif+onaylı ilan
  const { data: sonIlanlar } = await supabase
    .from('ilanlar')
    .select('id, baslik, fiyat, il, ilce, metre_kare, durum')
    .eq('aktif', true)
    .eq('onaylandi', true)
    .order('created_at', { ascending: false })
    .limit(6);

  return (
    <div>
      {/* HERO */}
      <section className="rounded-2xl bg-gray-panel px-6 py-16 text-center">
        <h1 className="font-heading text-4xl font-bold text-white md:text-5xl">
          Hayalinizdeki Mülke Bir Adım Uzaktasınız
        </h1>
        <p className="mt-4 text-gray-muted">
          Satılık ve kiralık binlerce ilan arasından size en uygununu bulun
        </p>

        <form action="/ilanlar" className="mx-auto mt-8 flex max-w-2xl flex-col gap-3 sm:flex-row">
          <select name="durum" className="rounded-md border border-gray-card bg-base px-4 py-3 text-sm">
            <option value="">Satılık / Kiralık</option>
            <option value="satilik">Satılık</option>
            <option value="kiralik">Kiralık</option>
          </select>
          <input
            name="q"
            placeholder="İl, ilçe veya mahalle ara..."
            className="flex-1 rounded-md border border-gray-card bg-base px-4 py-3 text-sm placeholder:text-gray-muted"
          />
          <button className="rounded-md bg-gold px-6 py-3 font-semibold text-base hover:bg-gold-light transition-colors">
            Ara
          </button>
        </form>
      </section>

      {/* SON EKLENEN İLANLAR */}
      <section className="mt-16">
        <h2 className="font-heading text-2xl font-bold text-gold">Son Eklenen İlanlar</h2>

        {!sonIlanlar || sonIlanlar.length === 0 ? (
          <p className="mt-4 text-gray-muted">
            Henüz onaylı ilan yok. Supabase bağlantısı kurulduğunda ve ilk ilanlar
            eklendiğinde burada listelenecek.
          </p>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {sonIlanlar.map((ilan) => (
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
                  {ilan.ilce}, {ilan.il} · {ilan.metre_kare} m²
                </p>
                <p className="mt-2 font-heading text-lg font-bold text-gold">
                  {ilan.fiyat.toLocaleString('tr-TR')} ₺
                </p>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
