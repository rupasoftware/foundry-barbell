import { createApp } from 'vue'
import '@fontsource/oswald/latin-500.css'
import '@fontsource/oswald/latin-600.css'
import '@fontsource/oswald/latin-700.css'
import '@fontsource/lora/latin-500-italic.css'
import '@fontsource/work-sans/latin-400.css'
import '@fontsource/work-sans/latin-500.css'
import '@fontsource/work-sans/latin-600.css'
import '@material-design-icons/font/filled.css'
import App from './App.vue'
import { i18n } from './i18n'
import './assets/styles/foundry.scss'

createApp(App).use(i18n).mount('#app')
