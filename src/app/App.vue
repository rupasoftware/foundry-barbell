<script setup>
import { defineAsyncComponent, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import TopBar from './layouts/components/TopBar.vue'
const FooterInfo = defineAsyncComponent(() => import('./layouts/components/FooterInfo.vue'))
const HomePage = defineAsyncComponent(() => import('../domains/home/pages/HomePage.vue'))

const { locale, t } = useI18n({ useScope: 'global' })

watch(locale, (code) => {
  document.documentElement.lang = code
})
</script>

<template>
  <a class="button skip-link" href="#content">{{ t('header.skipToContent') }}</a>
  <TopBar />
  <main id="content" tabindex="-1">
    <HomePage />
  </main>
  <FooterInfo />
</template>
