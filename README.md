# Emlak Projesi — Kurulum

## 1) Bağımlılıkları kur
```bash
npm install
```

## 2) Ortam değişkenlerini ayarla
```bash
cp .env.local.example .env.local
```
Sonra `.env.local` dosyasını aç ve şunları doldur:
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` → Supabase Dashboard > Project Settings > API > "anon public"
- `SUPABASE_SERVICE_ROLE_KEY` → aynı sayfadan "service_role" (GİZLİ TUT, asla paylaşma/commit etme)
- Turnstile ve Upstash anahtarları (opsiyonel, ilk testte boş bırakılabilir ama ilan-ver formu Turnstile'sız çalışmaz)

## 3) Veritabanı migration'ını Supabase'e uygula
Supabase Dashboard > SQL Editor açıp `supabase/migrations/0001_init.sql` içeriğini
yapıştırıp çalıştır. (Ya da Supabase CLI kuruluysa `supabase db push`.)

## 4) Geliştirme sunucusunu başlat
```bash
npm run dev
```
Tarayıcıda http://localhost:3000 adresine git.

## Sırada ne var?
- Fotoğraf yükleme (Supabase Storage) — ilan-ver formuna drag&drop eklenmesi
- Çok adımlı ilan-ver formu
- Leaflet/OSM harita entegrasyonu
- Admin onay/reddet Server Action'ları
- next-intl için gerçek /tr /en route yapısı (şu an mesajlar TR sabit)
