'use client';

import { useState } from 'react';
import { Turnstile } from '@marsidev/react-turnstile';
import { ilanOlustur } from './actions';

export default function IlanVerPage() {
  const [hata, setHata] = useState<string | null>(null);

  async function handleSubmit(formData: FormData) {
    const sonuc = await ilanOlustur(formData);
    if (sonuc?.error) setHata(sonuc.error);
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="font-heading text-2xl font-bold text-gold">İlan Ver</h1>
      <p className="mt-1 text-sm text-gray-muted">
        Not: Bu form tek adımlı basit bir sürüm. Çok adımlı (Bilgiler → Özellikler → Fotoğraflar → Önizleme)
        akışa geçirmek istersen bu dosyayı adım adım genişletebiliriz.
      </p>

      <form action={handleSubmit} className="mt-6 space-y-4">
        <input name="baslik" placeholder="İlan Başlığı" required
          className="w-full rounded-md border border-gray-card bg-gray-panel px-3 py-2" />

        <textarea name="aciklama" placeholder="Açıklama" rows={4}
          className="w-full rounded-md border border-gray-card bg-gray-panel px-3 py-2" />

        <div className="grid grid-cols-2 gap-3">
          <select name="durum" required className="rounded-md border border-gray-card bg-gray-panel px-3 py-2">
            <option value="satilik">Satılık</option>
            <option value="kiralik">Kiralık</option>
          </select>
          <select name="ilan_turu" required className="rounded-md border border-gray-card bg-gray-panel px-3 py-2">
            <option value="bireysel">Bireysel</option>
            <option value="ticari">Ticari</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <input name="fiyat" type="number" placeholder="Fiyat (₺)" required
            className="rounded-md border border-gray-card bg-gray-panel px-3 py-2" />
          <input name="metre_kare" type="number" placeholder="m²" required
            className="rounded-md border border-gray-card bg-gray-panel px-3 py-2" />
        </div>

        <input name="oda_sayisi" placeholder="Oda Sayısı (örn. 2+1)"
          className="w-full rounded-md border border-gray-card bg-gray-panel px-3 py-2" />

        <div className="grid grid-cols-3 gap-3">
          <input name="il" placeholder="İl" required className="rounded-md border border-gray-card bg-gray-panel px-3 py-2" />
          <input name="ilce" placeholder="İlçe" required className="rounded-md border border-gray-card bg-gray-panel px-3 py-2" />
          <input name="mahalle" placeholder="Mahalle" className="rounded-md border border-gray-card bg-gray-panel px-3 py-2" />
        </div>

        <div className="flex gap-6 text-sm text-gray-muted">
          <label className="flex items-center gap-2">
            <input type="checkbox" name="kredi_uygun" /> Krediye Uygun
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" name="takas" /> Takas
          </label>
        </div>

        {/* Bot koruması - .env.local'deki NEXT_PUBLIC_TURNSTILE_SITE_KEY kullanılır */}
        <Turnstile siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY!} />

        {hata && <p className="text-sm text-red-400">{hata}</p>}

        <button className="w-full rounded-md bg-gold px-4 py-3 font-semibold text-base hover:bg-gold-light transition-colors">
          İlanı Yayınla
        </button>
      </form>
    </div>
  );
}
