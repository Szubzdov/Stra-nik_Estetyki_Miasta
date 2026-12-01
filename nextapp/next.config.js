/** @type {import('next').NextConfig} */

/**
 * Nagłówki bezpieczeństwa HTTP dla całej aplikacji.
 * CSP zezwala na style inline (wymagane przez Tailwind w trybie dev).
 */
const SECURITY_HEADERS = [
  {
    key: 'X-Frame-Options',
    value: 'DENY',
  },
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff',
  },
  {
    key: 'Referrer-Policy',
    value: 'strict-origin-when-cross-origin',
  },
  {
    key: 'Content-Security-Policy',
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-eval' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com",
      "img-src 'self' data: blob: https://picsum.photos https://*.cartocdn.com https://unpkg.com",
      "connect-src 'self' https://*.cartocdn.com https://picsum.photos",
    ].join('; '),
  },
];

const nextConfig = {
  output: 'standalone',
  async headers() {
    return [
      {
        // Nagłówki dla wszystkich tras
        source: '/(.*)',
        headers: SECURITY_HEADERS,
      },
    ];
  },
};

module.exports = nextConfig;
