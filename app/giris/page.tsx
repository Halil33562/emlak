'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function GirisPage() {
  const router = useRouter();
  const supabase = createClient();
  const [email, setEmail] = useState('');
  const [sifre, setSifre] = useState('');
  const [hata, setHata] = useState<string | null>(null);
  const [yukleniyor, setYukleniyor] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setYukleniyor(true);
    setHata(null);

    const { error } = await supabase.auth.signInWithPassword({ email, password: sifre });

    if (error) {
      setHata('E-posta veya şifre hatalı.');
      setYukleniyor(false);
      return;
    }

    router.push('/panel');
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-md">
      <h1 className="font-heading text-2xl font-bold text-gold">Giriş Yap</h1>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label className="text-sm text-gray-muted">E-posta</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-md border border-gray-card bg-gray-panel px-3 py-2"
          />
        </div>
        <div>
          <label className="text-sm text-gray-muted">Şifre</label>
          <input
            type="password"
            required
            value={sifre}
            onChange={(e) => setSifre(e.target.value)}
            className="mt-1 w-full rounded-md border border-gray-card bg-gray-panel px-3 py-2"
          />
        </div>

        {hata && <p className="text-sm text-red-400">{hata}</p>}

        <button
          disabled={yukleniyor}
          className="w-full rounded-md bg-gold px-4 py-3 font-semibold text-base hover:bg-gold-light transition-colors disabled:opacity-50"
        >
          {yukleniyor ? 'Giriş yapılıyor...' : 'Giriş Yap'}
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-gray-muted">
        Hesabın yok mu? <a href="/kayit" className="text-gold hover:underline">Kayıt Ol</a>
      </p>
    </div>
  );
}
