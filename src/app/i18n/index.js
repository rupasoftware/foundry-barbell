import { createI18n } from 'vue-i18n'
import ptBR from './locales/pt-BR.json'

export const supportedLocales = ['pt-BR', 'en', 'es']
export const localeLoaders = {
  en: () => import('./locales/en.json'),
  es: () => import('./locales/es.json'),
}

export function createSiteI18n() {
  return createI18n({
    legacy: false,
    locale: 'pt-BR',
    fallbackLocale: ['en', 'pt-BR'],
    messages: { 'pt-BR': ptBR },
  })
}
