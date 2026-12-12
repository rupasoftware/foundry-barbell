import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  appType: 'mpa',
  build: {
    assetsInlineLimit: 0,
    rolldownOptions: {
      input: ['index.html', 'en.html', 'es.html'],
    },
  },
})
