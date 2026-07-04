import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./i18n/request.ts');

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        // Supabase Storage görselleri buradan servis edilecek.
        // "aocfikamwnwmqfignbsq" senin proje referansın, .env'deki URL ile birebir aynı olmalı.
        hostname: 'aocfikamwnwmqfignbsq.supabase.co',
        pathname: '/storage/v1/object/public/**',
      },
    ],
  },
};

export default withNextIntl(nextConfig);
