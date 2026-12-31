import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self' data: blob: https://raw.githubusercontent.com",
  "worker-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ')

const contentSecurityPolicy = (policy: string): Plugin => ({
  name: 'tenax-csp',
  apply: 'build',
  transformIndexHtml: () => [
    { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: policy }, injectTo: 'head-prepend' },
  ],
})

export default defineConfig(({ mode }) => {
  // Build untuk APK: berkas sudah ada di dalam aplikasi, jadi service worker tidak dipakai.
  const android = mode === 'android'
  // WebView lama menerima jembatan Capacitor sebagai skrip inline.
  const policy = android ? CSP.replace("script-src 'self'", "script-src 'self' 'unsafe-inline'") : CSP

  return {
  base: './',
  plugins: [
    react(),
    contentSecurityPolicy(policy),
    tailwindcss(),
    VitePWA({
      disable: android,
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'favicon-panah.svg', 'icons/apple-touch-180.png', 'icons/apple-touch-180-panah.png'],
      manifest: {
        name: 'tenax — Pencatat Latihan',
        short_name: 'tenax',
        description: 'Catat latihan gym tanpa akun, bisa dipakai offline.',
        lang: 'id',
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: '#0E1012',
        theme_color: '#0E1012',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,woff2,svg}'],
      },
    }),
  ],
  }
})
