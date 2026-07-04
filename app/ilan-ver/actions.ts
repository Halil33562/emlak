'use server';

import { createClient } from '@/lib/supabase/server';
import { verifyTurnstile } from '@/lib/turnstile';
import { ilanRateLimit } from '@/lib/rate-limit';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';

export async function ilanOlustur(formData: FormData) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'İlan vermek için giriş yapmalısın.' };
  }

  // 1) Rate limit kontrolü
  const { success } = await ilanRateLimit.limit(user.id);
  if (!success) {
    return { error: 'Kısa sürede çok fazla ilan girişi yaptın, birazdan tekrar dene.' };
  }

  // 2) Turnstile doğrulaması
  const turnstileToken = formData.get('cf-turnstile-response') as string;
  const ip = headers().get('x-forwarded-for') ?? undefined;
  const gecerliMi = await verifyTurnstile(turnstileToken, ip);
  if (!gecerliMi) {
    return { error: 'Bot doğrulaması başarısız oldu, sayfayı yenileyip tekrar dene.' };
  }

  // 3) İlanı oluştur
  const { data: ilan, error } = await supabase
    .from('ilanlar')
    .insert({
      kullanici_id: user.id,
      baslik: formData.get('baslik') as string,
      aciklama: formData.get('aciklama') as string,
      durum: formData.get('durum') as string,
      ilan_turu: formData.get('ilan_turu') as string,
      fiyat: Number(formData.get('fiyat')),
      metre_kare: Number(formData.get('metre_kare')),
      oda_sayisi: formData.get('oda_sayisi') as string,
      il: formData.get('il') as string,
      ilce: formData.get('ilce') as string,
      mahalle: formData.get('mahalle') as string,
      kredi_uygun: formData.get('kredi_uygun') === 'on',
      takas: formData.get('takas') === 'on',
      onaylandi: false, // admin onayına düşer
    })
    .select('id')
    .single();

  if (error) {
    return { error: error.message };
  }

  redirect(`/ilanlar/${ilan.id}`);
}
