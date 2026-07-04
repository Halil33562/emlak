-- ============================================================
-- TÜRKAN EMLAK / EMLAK PROJESİ - İLK MIGRATION
-- Senin verdiğin şema aynen korunmuştur, sadece RLS politikaları eklendi.
-- ============================================================

-- 1. PROFILES TABLOSU
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  ad TEXT,
  soyad TEXT,
  telefon TEXT,
  rol TEXT DEFAULT 'bireysel' CHECK (rol IN ('bireysel', 'emlakci', 'admin')),
  firma_adi TEXT,
  firma_logo TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, ad, soyad, rol)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'ad', NEW.raw_user_meta_data->>'soyad', 'bireysel');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 4. ILANLAR TABLOSU
CREATE TABLE IF NOT EXISTS ilanlar (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kullanici_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  baslik TEXT NOT NULL,
  aciklama TEXT,
  durum TEXT NOT NULL CHECK (durum IN ('satilik', 'kiralik')),
  ilan_turu TEXT NOT NULL CHECK (ilan_turu IN ('bireysel', 'ticari')),
  fiyat INTEGER NOT NULL,
  metre_kare INTEGER NOT NULL,
  oda_sayisi TEXT,
  yas INTEGER,
  isitma_turu TEXT,
  esya_durumu TEXT,
  kredi_uygun BOOLEAN DEFAULT FALSE,
  takas BOOLEAN DEFAULT FALSE,
  il TEXT NOT NULL,
  ilce TEXT NOT NULL,
  mahalle TEXT,
  adres TEXT,
  enlem DOUBLE PRECISION,
  boylam DOUBLE PRECISION,
  video_url TEXT,
  aktif BOOLEAN DEFAULT TRUE,
  onaylandi BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. ILAN FOTOĞRAFLARI
CREATE TABLE IF NOT EXISTS ilan_fotograflari (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ilan_id UUID REFERENCES ilanlar(id) ON DELETE CASCADE NOT NULL,
  url TEXT NOT NULL,
  sirasi INTEGER DEFAULT 0,
  kapak BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. FAVORİLER
CREATE TABLE IF NOT EXISTS favoriler (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kullanici_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  ilan_id UUID REFERENCES ilanlar(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(kullanici_id, ilan_id)
);

-- 7. MESAJLAR
CREATE TABLE IF NOT EXISTS mesajlar (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  gonderen_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  alici_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  ilan_id UUID REFERENCES ilanlar(id) ON DELETE CASCADE NOT NULL,
  mesaj TEXT NOT NULL,
  okundu BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. ZİYARETLER
CREATE TABLE IF NOT EXISTS ziyaretler (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ilan_id UUID REFERENCES ilanlar(id) ON DELETE CASCADE NOT NULL,
  ip_adresi TEXT,
  user_agent TEXT,
  tarih DATE DEFAULT CURRENT_DATE,
  UNIQUE(ilan_id, ip_adresi, tarih)
);

-- 9. BİLDİRİMLER
CREATE TABLE IF NOT EXISTS bildirimler (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kullanici_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  baslik TEXT NOT NULL,
  icerik TEXT,
  tur TEXT CHECK (tur IN ('mesaj', 'favori', 'ilan_durumu', 'sistem')),
  okundu BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. AYARLAR
CREATE TABLE IF NOT EXISTS ayarlar (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  anahtar TEXT UNIQUE NOT NULL,
  deger JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO ayarlar (anahtar, deger) VALUES
  ('site_adi', '{"tr": "Emlak", "en": "Emlak"}'),
  ('iletisim', '{"tel": "+90 555 123 4567", "email": "info@emlak.com"}'),
  ('seo_aciklama', '{"tr": "Premium gayrimenkul danışmanlığı", "en": "Premium real estate consultancy"}')
ON CONFLICT (anahtar) DO NOTHING;

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE ilanlar ENABLE ROW LEVEL SECURITY;
ALTER TABLE ilan_fotograflari ENABLE ROW LEVEL SECURITY;
ALTER TABLE favoriler ENABLE ROW LEVEL SECURITY;
ALTER TABLE mesajlar ENABLE ROW LEVEL SECURITY;
ALTER TABLE ziyaretler ENABLE ROW LEVEL SECURITY;
ALTER TABLE bildirimler ENABLE ROW LEVEL SECURITY;
ALTER TABLE ayarlar ENABLE ROW LEVEL SECURITY;

-- Yardımcı fonksiyon: mevcut kullanıcı admin mi?
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND rol = 'admin'
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- PROFILES: herkes okuyabilir, sadece kendi profilini güncelleyebilir
CREATE POLICY "profiles_select_all" ON profiles FOR SELECT USING (true);
CREATE POLICY "profiles_update_own" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "profiles_admin_all" ON profiles FOR ALL USING (public.is_admin());

-- ILANLAR: onaylı+aktif ilanlar herkese açık, sahibi kendi ilanını her zaman görür/düzenler
CREATE POLICY "ilanlar_select_public" ON ilanlar FOR SELECT
  USING (aktif = true AND onaylandi = true);
CREATE POLICY "ilanlar_select_own" ON ilanlar FOR SELECT
  USING (auth.uid() = kullanici_id);
CREATE POLICY "ilanlar_insert_own" ON ilanlar FOR INSERT
  WITH CHECK (auth.uid() = kullanici_id);
CREATE POLICY "ilanlar_update_own" ON ilanlar FOR UPDATE
  USING (auth.uid() = kullanici_id);
CREATE POLICY "ilanlar_delete_own" ON ilanlar FOR DELETE
  USING (auth.uid() = kullanici_id);
CREATE POLICY "ilanlar_admin_all" ON ilanlar FOR ALL USING (public.is_admin());

-- ILAN FOTOĞRAFLARI: ilanla aynı görünürlük kuralı
CREATE POLICY "fotograf_select_public" ON ilan_fotograflari FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM ilanlar WHERE ilanlar.id = ilan_fotograflari.ilan_id
      AND (ilanlar.aktif = true AND ilanlar.onaylandi = true OR ilanlar.kullanici_id = auth.uid())
  ));
CREATE POLICY "fotograf_insert_own" ON ilan_fotograflari FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM ilanlar WHERE ilanlar.id = ilan_id AND ilanlar.kullanici_id = auth.uid()
  ));
CREATE POLICY "fotograf_delete_own" ON ilan_fotograflari FOR DELETE
  USING (EXISTS (
    SELECT 1 FROM ilanlar WHERE ilanlar.id = ilan_id AND ilanlar.kullanici_id = auth.uid()
  ));

-- FAVORİLER: sadece kendi favorilerini görür/ekler/siler
CREATE POLICY "favoriler_own" ON favoriler FOR ALL
  USING (auth.uid() = kullanici_id) WITH CHECK (auth.uid() = kullanici_id);

-- MESAJLAR: sadece gönderen veya alıcı görebilir
CREATE POLICY "mesajlar_select_own" ON mesajlar FOR SELECT
  USING (auth.uid() = gonderen_id OR auth.uid() = alici_id);
CREATE POLICY "mesajlar_insert_own" ON mesajlar FOR INSERT
  WITH CHECK (auth.uid() = gonderen_id);
CREATE POLICY "mesajlar_update_own" ON mesajlar FOR UPDATE
  USING (auth.uid() = alici_id); -- örn. okundu=true yapmak için

-- ZİYARETLER: herkes ekleyebilir (anonim sayaç), okuma sadece admin/ilan sahibi
CREATE POLICY "ziyaretler_insert_all" ON ziyaretler FOR INSERT WITH CHECK (true);
CREATE POLICY "ziyaretler_select_own" ON ziyaretler FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM ilanlar WHERE ilanlar.id = ilan_id AND ilanlar.kullanici_id = auth.uid()
  ) OR public.is_admin());

-- BİLDİRİMLER: sadece kendi bildirimlerini görür
CREATE POLICY "bildirimler_own" ON bildirimler FOR ALL
  USING (auth.uid() = kullanici_id) WITH CHECK (auth.uid() = kullanici_id);

-- AYARLAR: herkes okuyabilir, sadece admin değiştirebilir
CREATE POLICY "ayarlar_select_all" ON ayarlar FOR SELECT USING (true);
CREATE POLICY "ayarlar_admin_write" ON ayarlar FOR INSERT WITH CHECK (public.is_admin());
CREATE POLICY "ayarlar_admin_update" ON ayarlar FOR UPDATE USING (public.is_admin());
