import { getRequestConfig } from 'next-intl/server';

// Şimdilik cookie/header'dan basitçe TR sabitliyoruz.
// İleride next-intl'in routing middleware'i ile /tr /en path'lerine genişletilebilir.
export default getRequestConfig(async () => {
  const locale = 'tr';
  return {
    locale,
    messages: (await import(`./messages/${locale}.json`)).default,
  };
});
