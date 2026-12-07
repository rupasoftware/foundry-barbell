import { createSSRApp } from 'vue'
import { renderToString } from 'vue/server-renderer'
import App from './App.vue'
import { createSiteI18n } from './i18n/index'

export function render() {
  const app = createSSRApp(App)
  return renderToString(app.use(createSiteI18n()))
}
