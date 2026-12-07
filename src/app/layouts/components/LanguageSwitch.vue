<script setup>
import { useI18n } from 'vue-i18n'
import { supportedLocales } from '../../i18n/index'

const { locale, t } = useI18n({ useScope: 'global' })
</script>

<template>
  <div class="language-switch" :aria-label="t('header.language')" role="group">
    <button
      v-for="code in supportedLocales"
      :key="code"
      type="button"
      :lang="code"
      :aria-pressed="locale === code"
      @click="locale = code"
    >
      {{ code.split('-')[0] }}
    </button>
  </div>
</template>
