// Bu dosya, verdiğin SQL şemasına birebir karşılık gelir.
// İleride "supabase gen types typescript" komutuyla otomatik de üretebilirsin:
//   npx supabase gen types typescript --project-id aocfikamwnwmqfignbsq > types/database.types.ts

export type Rol = 'bireysel' | 'emlakci' | 'admin';
export type Durum = 'satilik' | 'kiralik';
export type IlanTuru = 'bireysel' | 'ticari';
export type BildirimTuru = 'mesaj' | 'favori' | 'ilan_durumu' | 'sistem';

export interface Profile {
  id: string;
  ad: string | null;
  soyad: string | null;
  telefon: string | null;
  rol: Rol;
  firma_adi: string | null;
  firma_logo: string | null;
  created_at: string;
  updated_at: string;
}

export interface Ilan {
  id: string;
  kullanici_id: string;
  baslik: string;
  aciklama: string | null;
  durum: Durum;
  ilan_turu: IlanTuru;
  fiyat: number;
  metre_kare: number;
  oda_sayisi: string | null;
  yas: number | null;
  isitma_turu: string | null;
  esya_durumu: string | null;
  kredi_uygun: boolean;
  takas: boolean;
  il: string;
  ilce: string;
  mahalle: string | null;
  adres: string | null;
  enlem: number | null;
  boylam: number | null;
  video_url: string | null;
  aktif: boolean;
  onaylandi: boolean;
  created_at: string;
  updated_at: string;
}

export interface IlanFotograf {
  id: string;
  ilan_id: string;
  url: string;
  sirasi: number;
  kapak: boolean;
  created_at: string;
}

export interface Favori {
  id: string;
  kullanici_id: string;
  ilan_id: string;
  created_at: string;
}

export interface Mesaj {
  id: string;
  gonderen_id: string;
  alici_id: string;
  ilan_id: string;
  mesaj: string;
  okundu: boolean;
  created_at: string;
}

export interface Ziyaret {
  id: string;
  ilan_id: string;
  ip_adresi: string | null;
  user_agent: string | null;
  tarih: string;
}

export interface Bildirim {
  id: string;
  kullanici_id: string;
  baslik: string;
  icerik: string | null;
  tur: BildirimTuru;
  okundu: boolean;
  created_at: string;
}

export interface Ayar {
  id: string;
  anahtar: string;
  deger: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

// @supabase/ssr ve @supabase/supabase-js generic'i için basit Database tipi
export interface Database {
  public: {
    Tables: {
      profiles: { Row: Profile; Insert: Partial<Profile>; Update: Partial<Profile> };
      ilanlar: { Row: Ilan; Insert: Partial<Ilan>; Update: Partial<Ilan> };
      ilan_fotograflari: { Row: IlanFotograf; Insert: Partial<IlanFotograf>; Update: Partial<IlanFotograf> };
      favoriler: { Row: Favori; Insert: Partial<Favori>; Update: Partial<Favori> };
      mesajlar: { Row: Mesaj; Insert: Partial<Mesaj>; Update: Partial<Mesaj> };
      ziyaretler: { Row: Ziyaret; Insert: Partial<Ziyaret>; Update: Partial<Ziyaret> };
      bildirimler: { Row: Bildirim; Insert: Partial<Bildirim>; Update: Partial<Bildirim> };
      ayarlar: { Row: Ayar; Insert: Partial<Ayar>; Update: Partial<Ayar> };
    };
  };
}
