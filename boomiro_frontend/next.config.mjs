// next.config.mjs
const isProd = process.env.NODE_ENV === 'production';

export default {
  reactStrictMode: false,
  output: 'standalone',

  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'blog.boomiro.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'panel.boomiro.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'http',
        hostname: 'panel.boomiro.com',
        port: '',
        pathname: '/**',
      },
    ],
    formats: ['image/webp', 'image/avif'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 60 * 60 * 24 * 30, // 30 days
    dangerouslyAllowSVG: true,
    contentDispositionType: 'attachment',
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },

  compiler: {
    removeConsole: isProd,
  },

  poweredByHeader: false,
  compress: true,

  // امنیت پایه
  // swcMinify Ø¨Ù‡ ØµÙˆØ±Øª Ù¾ÛŒØ´â€ŒÙØ±Ø¶ Ø¯Ø± Next.js 15 ÙØ¹Ø§Ù„ Ø§Ø³Øª

  async rewrites() {
    return [
      { source: '/sitemap.xml', destination: '/api/sitemap' },
      { source: '/robots.txt', destination: '/api/robots' },
    ];
  },

  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          // Ø§Ù…Ù†ÛŒØª Ù¾Ø§ÛŒÙ‡
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-XSS-Protection', value: '1; mode=block' },
          { key: 'Referrer-Policy', value: 'origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(self), geolocation=()' },

          // HTTPS Ø§Ø¬Ø¨Ø§Ø±ÛŒ ÙÙ‚Ø· Ø¯Ø± Ù¾Ø±ÙˆØ¯Ø§Ú©Ø´Ù†
          ...(isProd
            ? [
                {
                  key: 'Strict-Transport-Security',
                  value: 'max-age=63072000; includeSubDomains; preload',
                },
              ]
            : []),

          // -----------------------------
          // Content Security Policy (CSP)
          // -----------------------------
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",

              // Ø§Ø³Ú©Ø±ÛŒÙ¾Øªâ€ŒÙ‡Ø§ (MuChat + Porsline + Next.js chunks)
              "script-src 'self' 'unsafe-eval' 'unsafe-inline' https://cdn.mu.chat https://*.mu.chat https://survey.porsline.ir https://cdn.yektanet.com https://*.yektanet.com",

              // Ø§Ø³ØªØ§ÛŒÙ„â€ŒÙ‡Ø§ - Ø§Ø¬Ø§Ø²Ù‡ inline styles Ø¨Ø±Ø§ÛŒ Next.js
              "style-src 'self' 'unsafe-inline' https://cdn.mu.chat https://*.mu.chat",

              // ØªØµØ§ÙˆÛŒØ±
              "img-src 'self' data: https: blob:",

              // ÙÙˆÙ†Øªâ€ŒÙ‡Ø§
              "font-src 'self' data: https://cdn.mu.chat https://*.mu.chat",

              // Ø¯Ø±Ø®ÙˆØ§Ø³Øªâ€ŒÙ‡Ø§ÛŒ Ø´Ø¨Ú©Ù‡ (API/WebSocket)
              "connect-src 'self' https://panel.boomiro.com http://panel.boomiro.com https://cdn.mu.chat https://*.mu.chat https://survey.porsline.ir https://cdn.yektanet.com https://*.yektanet.com",

              // iframe Ø§Ø¬Ø§Ø²Ù‡ Ù¾Ø±Ø³â€ŒÙ„Ø§ÛŒÙ†
              "frame-src 'self' https://survey.porsline.ir https://widget.mu.chat https://*.mu.chat https://cdn.yektanet.com https://*.yektanet.com",

              // Ø§Ø¬Ø§Ø²Ù‡ Ù†Ù…Ø§ÛŒØ´ iframe Ø¯Ø± Ø³Ø§ÛŒØª Ø®ÙˆØ¯ØªØ§Ù†
              "frame-ancestors 'self'",

              "base-uri 'self'",
              "form-action 'self'",
            ].join('; '),
          },
        ],
      },
      // Cache ÙÙ‚Ø· Ø¯Ø± production.
      // Ø¯Ø± dev Ø§ÛŒÙ† Ù‡Ø¯Ø±Ù‡Ø§ Ø¨Ø§Ø¹Ø« Ù…ÛŒâ€ŒØ´Ø¯Ù†Ø¯ Ù…Ø±ÙˆØ±Ú¯Ø± Ú†Ø§Ù†Ú©â€ŒÙ‡Ø§ Ùˆ asset Ù‡Ø§ Ø±Ø§ ÛŒÚ© Ø³Ø§Ù„ Ù†Ú¯Ù‡ Ø¯Ø§Ø±Ø¯
      // Ùˆ ØªØºÛŒÛŒØ±Ø§Øª Ú©Ø¯ Ø¨Ø¹Ø¯ Ø§Ø² rebuild Ø¯ÛŒØ¯Ù‡ Ù†Ø´ÙˆØ¯.
      ...(isProd
        ? [
            {
              source: '/_next/static/:path*',
              headers: [
                {
                  key: 'Cache-Control',
                  value: 'public, max-age=31536000, immutable',
                },
              ],
            },
            {
              source: '/assets/:path*',
              headers: [
                {
                  key: 'Cache-Control',
                  value: 'public, max-age=0, immutable',
                },
              ],
            },
            {
              source: '/api/(.*)',
              headers: [
                {
                  key: 'Cache-Control',
                  value: 'public, max-age=3600, stale-while-revalidate=86400',
                },
              ],
            },
          ]
        : [
            // Ø¯Ø± dev Ù‡ÛŒÚ† Ú†ÛŒØ²ÛŒ Ú©Ø´ Ù†Ø´ÙˆØ¯
            {
              source: '/:path*',
              headers: [
                {
                  key: 'Cache-Control',
                  value: 'no-store, must-revalidate',
                },
              ],
            },
          ]),
    ];
  },

  experimental: {
    // فقط production؛ در dev باعث سرو شدن CSS قدیمی می‌شد
    optimizeCss: isProd,
    scrollRestoration: true,
    serverActions: {
      bodySizeLimit: '10mb',
    },
    // بهینه‌سازی chunk های جاوااسکریپت
    optimizePackageImports: ['embla-carousel-react', 'lucide-react', 'recharts'],
  },

  webpack(config, { dev }) {
    // کشِ پایدارِ webpack روی ویندوز گاهی هنگام rename فایل‌های .pack.gz_ با
    // ENOENT شکست می‌خورد (قفل فایل توسط آنتی‌ویروس/ایندکسر) و کل dev server
    // را به حالت خراب می‌برد که فقط با پاک‌کردنِ دستیِ .next درست می‌شود.
    // در dev کشِ درون‌حافظه‌ای به‌جای کشِ فایل‌سیستمی این کلاس خطا را کامل حذف می‌کند.
    if (dev) {
      config.cache = { type: 'memory' };
    }
    return config;
  },
};

