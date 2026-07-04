import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { headers } from 'next/headers';

export default async function IlanDetayPage({ params }: { params: { id: string } }) {
  const supabase = createClient();

  const { data: ilan } = await supabase
    .from('ilanlar')
    .select('*, ilan_fotograflari(*), profiles(ad, soyad, telefon, firma_adi)')
    .eq('id', params.id)
    .single();

  if (!ilan) notFound();

  // Görüntülenme sayacı (IP+tarih unique kısıtı sayesinde aynı gün tekrar saymaz)
  const ip = headers().get('x-forwarded-for') ?? 'bilinmiyor';
  await supabase.from('ziyaretler').insert({
    ilan_id: ilan.id,
    ip_adresi: ip,
    user_agent: headers().get('user-agent'),
  });

  // Telefonu maskele, WhatsApp linki için ham hali kullan ama ekranda gizle
  const telefon = (ilan as any).profiles?.telefon as string | undefined;
  const waLink = telefon
    ? `https://wa.me/${telefon.replace(/\D/g, '')}?text=${encodeURIComponent(
        `Merhaba, "${ilan.baslik}" ilanınızla ilgileniyorum.`
      )}`
    : null;

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
      <div className="lg:col-span-2">
        {/* FOTOĞRAF GALERİSİ - basit grid, ileride lightbox kütüphanesi eklenebilir (örn. yet-another-react-lightbox) */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {(ilan as any).ilan_fotograflari?.length > 0 ? (
            (ilan as any).ilan_fotograflari
              .sort((a: any, b: any) => a.sirasi - b.sirasi)
              .map((foto: any) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={foto.id} src={foto.url} alt={ilan.baslik} className="h-40 w-full rounded-lg object-cover" />
              ))
          ) : (
            <div className="col-span-full flex h-60 items-center justify-center rounded-lg bg-gray-panel text-gray-muted">
              Fotoğraf eklenmemiş
            </div>
          )}
        </div>

        <h1 className="mt-6 font-heading text-3xl font-bold">{ilan.baslik}</h1>
        <p className="mt-2 text-gray-muted">
          {ilan.mahalle ? `${ilan.mahalle}, ` : ''}{ilan.ilce}, {ilan.il}
        </p>
        <p className="mt-4 whitespace-pre-line">{ilan.aciklama}</p>

        {/* TEKNİK ÖZELLİKLER TABLOSU */}
        <table className="mt-8 w-full border-collapse text-sm">
          <tbody>
            {[
              ['m²', ilan.metre_kare],
              ['Oda Sayısı', ilan.oda_sayisi ?? '-'],
              ['Bina Yaşı', ilan.yas ?? '-'],
              ['Isıtma', ilan.isitma_turu ?? '-'],
              ['Eşya Durumu', ilan.esya_durumu ?? '-'],
              ['Krediye Uygun', ilan.kredi_uygun ? 'Evet' : 'Hayır'],
              ['Takas', ilan.takas ? 'Evet' : 'Hayır'],
            ].map(([label, value]) => (
              <tr key={label as string} className="border-b border-gray-card">
                <td className="py-2 text-gray-muted">{label}</td>
                <td className="py-2 text-right font-medium">{value as string}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* HARİTA - ilerde Leaflet/OSM veya Google Maps embed buraya gelecek */}
        {ilan.enlem && ilan.boylam && (
          <div className="mt-8 flex h-64 items-center justify-center rounded-lg bg-gray-panel text-gray-muted">
            Harita: {ilan.enlem}, {ilan.boylam} (Leaflet/OSM entegrasyonu eklenecek)
          </div>
        )}
      </div>

      {/* YAN PANEL - fiyat, iletişim */}
      <aside className="h-fit rounded-xl border border-gray-card bg-gray-panel p-6">
        <p className="text-xs uppercase tracking-wide text-gold">
          {ilan.durum === 'satilik' ? 'Satılık' : 'Kiralık'}
        </p>
        <p className="mt-2 font-heading text-3xl font-bold text-gold">
          {ilan.fiyat.toLocaleString('tr-TR')} ₺
        </p>

        {waLink && (
          <a
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 block rounded-md bg-green-600 px-4 py-3 text-center font-semibold text-white hover:bg-green-500 transition-colors"
          >
            WhatsApp ile İletişime Geç
          </a>
        )}

        <button className="mt-3 w-full rounded-md border border-gold px-4 py-3 font-semibold text-gold hover:bg-gold hover:text-base transition-colors">
          Mesaj Gönder
        </button>
        <button className="mt-3 w-full rounded-md border border-gray-card px-4 py-3 font-semibold text-gray-muted hover:border-gold hover:text-gold transition-colors">
          Favorilere Ekle
        </button>
      </aside>
    </div>
  );
}
