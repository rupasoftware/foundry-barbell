import { createApp, createSSRApp } from 'vue'
import '@fontsource/oswald/latin-500.css'
import '@fontsource/oswald/latin-600.css'
import '@fontsource/oswald/latin-700.css'
import '@fontsource/lora/latin-500-italic.css'
import '@fontsource/work-sans/latin-400.css'
import '@fontsource/work-sans/latin-500.css'
import '@fontsource/work-sans/latin-600.css'
import '@material-design-icons/font/filled.css'
import App from './app/App.vue'
import { createSiteI18n } from './app/i18n/index'
import './shared/styles/main.scss'

const root = document.querySelector('#app')
const app = root.hasChildNodes() ? createSSRApp(App) : createApp(App)

app.use(createSiteI18n()).mount(root)
