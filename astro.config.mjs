// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

import sitemap from '@astrojs/sitemap';
import { loadEnv } from 'vite';

const { PUBLIC_SUPABASE_URL } = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), 'PUBLIC_');
if (!PUBLIC_SUPABASE_URL) throw new Error('PUBLIC_SUPABASE_URL is missing: set it in .env (local) or the CI secrets so the CSP can allow the Supabase API.');
const supabaseOrigin = new URL(PUBLIC_SUPABASE_URL).origin;

// https://astro.build/config
export default defineConfig({
  site: 'https://gungdetox.com',
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/admin/') && !page.includes('/don-hang'),
    }),
  ],
  // Astro adds hashes for its own scripts/styles; everything else must come from these origins.
  // Hosting already sends HSTS, nosniff, X-Frame-Options and Referrer-Policy headers.
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        `connect-src 'self' ${supabaseOrigin}`,
        `img-src 'self' data: blob: ${supabaseOrigin} https://img.vietqr.io`,
        `media-src 'self' blob: ${supabaseOrigin}`,
        "font-src 'self'",
        'frame-src https://www.google.com',
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
      ],
      scriptDirective: { resources: ["'self'"] },
      styleDirective: { resources: ["'self'"] },
    },
  },
  // Self-hosted at build: no render-blocking request to Google on page load.
  fonts: [
    {
      name: 'Be Vietnam Pro',
      cssVariable: '--font-be-vietnam-pro',
      provider: fontProviders.google(),
      weights: [400, 500, 600, 700],
      styles: ['normal'],
      subsets: ['latin', 'latin-ext', 'vietnamese'],
      fallbacks: ['sans-serif'],
    },
  ],
  redirects: {
    // Nội dung "Quy trình/Giới thiệu" đã gộp vào trang chủ
    '/quy-trinh': '/',
    // Mục "Nhượng quyền" trên menu đổi thành "Khóa học" — giữ redirect cho link cũ
    '/nhuong-quyen': '/khoa-hoc',
  },
});
