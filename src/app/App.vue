<script setup>
import { watch } from 'vue'
import { useI18n } from 'vue-i18n'
import TopBar from './layouts/components/TopBar.vue'
import FooterInfo from './layouts/components/FooterInfo.vue'
import HomePage from '../domains/home/pages/HomePage.vue'

const { locale } = useI18n({ useScope: 'global' })

watch(locale, (code) => {
  document.documentElement.lang = code
})
</script>

<template>
  <TopBar />
  <main>
    <HomePage />
  </main>
  <FooterInfo />
</template>
