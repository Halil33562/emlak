'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useTheme } from 'next-themes';
import { Moon, Sun, Heart, PlusCircle, User } from 'lucide-react';

export function Navbar() {
  const { theme, setTheme } = useTheme();
  // Sunucu tema bilmediği için ilk render'da ikon göstermiyoruz,
  // tarayıcıda mount olduktan sonra doğru ikonu gösteriyoruz.
  // Bu, next-themes ile ilgili "hydration mismatch" hatasını çözer.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <header className="sticky top-0 z-50 border-b border-gray-panel bg-base/95 backdrop-blur dark:bg-base/95">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
        <Link href="/" className="font-heading text-2xl font-bold text-gold">
          Emlak
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-medium text-gray-muted md:flex">
          <Link href="/ilanlar" className="hover:text-gold transition-colors">İlanlar</Link>
          <Link href="/ilan-ver" className="flex items-center gap-1 hover:text-gold transition-colors">
            <PlusCircle size={16} /> İlan Ver
          </Link>
        </nav>

        <div className="flex items-center gap-4">
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            aria-label="Tema değiştir"
            className="rounded-full p-2 text-gray-muted hover:bg-gray-panel hover:text-gold transition-colors"
          >
            {!mounted ? (
              <span className="block h-[18px] w-[18px]" />
            ) : theme === 'dark' ? (
              <Sun size={18} />
            ) : (
              <Moon size={18} />
            )}
          </button>
          <Link href="/panel" className="rounded-full p-2 text-gray-muted hover:bg-gray-panel hover:text-gold transition-colors">
            <Heart size={18} />
          </Link>
          <Link
            href="/giris"
            className="flex items-center gap-1 rounded-md bg-gold px-4 py-2 text-sm font-semibold text-base hover:bg-gold-light transition-colors"
          >
            <User size={16} /> Giriş Yap
          </Link>
        </div>
      </div>
    </header>
  );
}