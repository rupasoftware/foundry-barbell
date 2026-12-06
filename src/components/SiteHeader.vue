<script setup>
import { nextTick, shallowRef, useTemplateRef } from 'vue'
import { useI18n } from 'vue-i18n'
import FoundryMark from './FoundryMark.vue'
import { navigation } from '../data/content'
import { supportedLocales } from '../i18n'

const { locale, t } = useI18n({ useScope: 'global' })

const expanded = shallowRef(false)
const menuButton = useTemplateRef('menuButton')

async function closeMenu(restoreFocus = false) {
  expanded.value = false
  if (restoreFocus) {
    await nextTick()
    menuButton.value?.focus()
  }
}
</script>

<template>
  <header class="masthead" @keydown.esc="expanded && closeMenu(true)">
    <div class="wrap masthead-inner">
      <div class="header-bar panel">
        <a class="wordmark" href="#club" @click="closeMenu()">
          <FoundryMark />
          <span>Foundry Barbell<small>Est. 1984</small></span>
        </a>
        <button ref="menuButton" class="menu-toggle button" type="button" aria-controls="mini-menu"
          :aria-expanded="expanded" :aria-label="expanded ? t('header.closeMenu') : t('header.openMenu')"
          @click="expanded = !expanded">
          <span class="material-icons" aria-hidden="true">{{ expanded ? 'close' : 'menu' }}</span>
        </button>
        <nav class="desktop-nav" :aria-label="t('header.mainNavigation')">
          <a v-for="[id, name] in navigation" :key="id" :href="'#' + id">{{ t(name) }}</a>
        </nav>
        <div class="header-actions">
          <div class="language-switch" :aria-label="t('header.language')" role="group">
            <button v-for="code in supportedLocales" :key="code" type="button" :lang="code" :aria-pressed="locale === code" @click="locale = code">{{ code.split('-')[0] }}</button>
          </div>
          <a class="button primary" href="#booking">{{ t('header.startTrial') }}</a>
        </div>
      </div>
      <div v-show="expanded" id="mini-menu" class="mobile-menu panel">
        <nav :aria-label="t('header.mainNavigation')">
          <a v-for="[id, name] in navigation" :key="id" :href="'#' + id" @click="closeMenu()">{{ t(name) }}</a>
        </nav>
        <div class="mobile-language">
          <strong>{{ t('header.language') }}</strong>
          <div class="language-switch" :aria-label="t('header.language')" role="group">
            <button v-for="code in supportedLocales" :key="code" type="button" :lang="code" :aria-pressed="locale === code" @click="locale = code">{{ code.split('-')[0] }}</button>
          </div>
        </div>
        <a class="button primary" href="#booking" @click="closeMenu()">{{ t('header.startTrial') }}</a>
      </div>
    </div>
  </header>
</template>
