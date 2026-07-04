'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function KayitPage() {
  const router = useRouter();
  const supabase = createClient();
  const [form, setForm] = useState({ ad: '', soyad: '', email: '', sifre: '', rol: 'bireysel' });
  const [hata, setHata] = useState<string | null>(null);
  const [yukleniyor, setYukleniyor] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setYukleniyor(true);
    setHata(null);

    // Not: profiles.rol trigger'da varsayılan 'bireysel' geliyor.
    // Kullanıcı 'emlakci' seçtiyse kayıt sonrası profiles tablosunu update ediyoruz.
    const { data, error } = await supabase.auth.signUp({
      email: form.email,
      password: form.sifre,
      options: { data: { ad: form.ad, soyad: form.soyad } },
    });

    if (error) {
      setHata(error.message);
      setYukleniyor(false);
      return;
    }

    if (data.user && form.rol === 'emlakci') {
      await supabase.from('profiles').update({ rol: 'emlakci' }).eq('id', data.user.id);
    }

    router.push('/panel');
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-md">
      <h1 className="font-heading text-2xl font-bold text-gold">Kayıt Ol</h1>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div className="flex gap-3">
          <div className="flex-1">
            <label className="text-sm text-gray-muted">Ad</label>
            <input required value={form.ad} onChange={(e) => setForm({ ...form, ad: e.target.value })}
              className="mt-1 w-full rounded-md border border-gray-card bg-gray-panel px-3 py-2" />
          </div>
          <div className="flex-1">
            <label className="text-sm text-gray-muted">Soyad</label>
            <input required value={form.soyad} onChange={(e) => setForm({ ...form, soyad: e.target.value })}
              className="mt-1 w-full rounded-md border border-gray-card bg-gray-panel px-3 py-2" />
          </div>
        </div>

        <div>
          <label className="text-sm text-gray-muted">E-posta</label>
          <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="mt-1 w-full rounded-md border border-gray-card bg-gray-panel px-3 py-2" />
        </div>

        <div>
          <label className="text-sm text-gray-muted">Şifre</label>
          <input type="password" required minLength={6} value={form.sifre} onChange={(e) => setForm({ ...form, sifre: e.target.value })}
            className="mt-1 w-full rounded-md border border-gray-card bg-gray-panel px-3 py-2" />
        </div>

        <div>
          <label className="text-sm text-gray-muted">Hesap Türü</label>
          <select value={form.rol} onChange={(e) => setForm({ ...form, rol: e.target.value })}
            className="mt-1 w-full rounded-md border border-gray-card bg-gray-panel px-3 py-2">
            <option value="bireysel">Bireysel Kullanıcı</option>
            <option value="emlakci">Emlakçı</option>
          </select>
        </div>

        {hata && <p className="text-sm text-red-400">{hata}</p>}

        <button disabled={yukleniyor}
          className="w-full rounded-md bg-gold px-4 py-3 font-semibold text-base hover:bg-gold-light transition-colors disabled:opacity-50">
          {yukleniyor ? 'Kayıt oluşturuluyor...' : 'Kayıt Ol'}
        </button>
      </form>
    </div>
  );
}
