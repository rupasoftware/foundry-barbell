<script setup>
import { watch } from 'vue'
import { useI18n } from 'vue-i18n'
import TopBar from './layout/header/TopBar.vue'
import FooterInfo from './layout/footer/FooterInfo.vue'
import HomePage from '../pages/HomePage.vue'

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
