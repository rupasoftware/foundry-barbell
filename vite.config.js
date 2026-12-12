import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import VueI18n from '@intlify/unplugin-vue-i18n/vite'

export default defineConfig({
  plugins: [
    vue(),
    VueI18n({
      include: fileURLToPath(new URL('./src/app/i18n/locales/**', import.meta.url)),
      fullInstall: false,
      dropMessageCompiler: true,
    }),
  ],
  appType: 'mpa',
  build: { assetsInlineLimit: 0 },
  server: {
    headers: { 'X-Robots-Tag': 'noindex' },
    proxy: { '/api': 'http://127.0.0.1:4174' },
  },
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
})
