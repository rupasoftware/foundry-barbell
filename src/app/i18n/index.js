import { createI18n } from 'vue-i18n'
import en from './locales/en.json'
import ptBR from './locales/pt-BR.json'
import es from './locales/es.json'

const messages = { en, 'pt-BR': ptBR, es }
export const supportedLocales = Object.keys(messages)

export function createSiteI18n() {
  return createI18n({
    legacy: false,
    locale: 'pt-BR',
    fallbackLocale: 'en',
    messages,
  })
}
