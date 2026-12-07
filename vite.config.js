import { fileURLToPath, URL } from 'node:url'

import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import { createSubmissionMiddleware } from './server/submissions/http.js'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const mountApi = (server) => {
    const env = loadEnv(mode, process.cwd(), ['CONTACT_EMAIL_', 'MAILTRAP_'])
    server.middlewares.use(createSubmissionMiddleware(env))
  }

  return {
    plugins: [vue(), { name: 'submission-api', configureServer: mountApi, configurePreviewServer: mountApi }],
    appType: 'mpa',
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
  }
})
