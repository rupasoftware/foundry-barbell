<script setup>
import { shallowRef } from 'vue'
import { useI18n } from 'vue-i18n'
import { localeLoaders, supportedLocales } from '../../i18n/index'

const i18n = useI18n({ useScope: 'global' })
const { locale, setLocaleMessage, t } = i18n
const loading = shallowRef(false)
const failed = shallowRef(false)

async function selectLanguage(code) {
  if (loading.value || locale.value === code) return
  failed.value = false
  if (i18n.availableLocales.includes(code)) {
    locale.value = code
    return
  }

  loading.value = true
  try {
    const missing = [...new Set([code, 'en'])].filter(
      (language) => !i18n.availableLocales.includes(language),
    )
    const resources = await Promise.all(missing.map((language) => localeLoaders[language]()))
    missing.forEach((language, index) => setLocaleMessage(language, resources[index].default))
    locale.value = code
  } catch {
    failed.value = true
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="language-switch" :aria-label="t('header.language')" :aria-busy="loading" role="group">
    <button
      v-for="code in supportedLocales"
      :key="code"
      type="button"
      :lang="code"
      :aria-disabled="loading"
      :aria-pressed="locale === code"
      @click="selectLanguage(code)"
    >
      {{ code.split('-')[0] }}
    </button>
  </div>
  <p v-if="failed" class="submission-error" role="alert">{{ t('header.languageLoadError') }}</p>
</template>
