import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// base relativo: funciona no GitHub Pages (subpasta) e em qualquer servidor estático.
const artifact = process.env.VITE_TARGET === 'artifact';

export default defineConfig({
  base: './',
  plugins: [
    react(),
    !artifact && VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg'],
      workbox: {
        maximumFileSizeToCacheInBytes: 12 * 1024 * 1024,
        globPatterns: ['**/*.{js,css,html,svg,png,wasm,json,woff2}'],
        globIgnores: ['**/stockfish-18-asm.js'],
      },
      manifest: {
        name: 'Escola de Xadrez — do 400 ao 3000',
        short_name: 'Xadrez ELO',
        description: 'Aprenda xadrez com aulas práticas e teóricas, provas, embates por ELO e análise de partidas.',
        lang: 'pt-BR',
        theme_color: '#1f2a1f',
        background_color: '#141a14',
        display: 'standalone',
        start_url: '.',
        scope: '.',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml' },
        ],
      },
    }),
  ],
  build: { chunkSizeWarningLimit: 1500 },
});
