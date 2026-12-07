<script setup>
import { nextTick, shallowRef, useTemplateRef } from 'vue'
import { useI18n } from 'vue-i18n'
import BrandLink from '../../../shared/ui/BrandLink.vue'
import ClubNav from '../../../shared/ui/ClubNav.vue'
import LanguageSwitch from './LanguageSwitch.vue'

const { t } = useI18n({ useScope: 'global' })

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
        <BrandLink show-year @click="closeMenu()" />
        <button
          ref="menuButton"
          class="menu-toggle button"
          type="button"
          aria-controls="mini-menu"
          :aria-expanded="expanded"
          :aria-label="expanded ? t('header.closeMenu') : t('header.openMenu')"
          @click="expanded = !expanded"
        >
          <span class="material-icons" aria-hidden="true">{{ expanded ? 'close' : 'menu' }}</span>
        </button>
        <ClubNav class="desktop-nav" :label="t('header.mainNavigation')" />
        <div class="header-actions">
          <LanguageSwitch />
          <a class="button primary" href="#booking">{{ t('header.startTrial') }}</a>
        </div>
      </div>
      <div v-show="expanded" id="mini-menu" class="mobile-menu panel">
        <ClubNav :label="t('header.mainNavigation')" @navigate="closeMenu()" />
        <div class="mobile-language">
          <strong>{{ t('header.language') }}</strong>
          <LanguageSwitch />
        </div>
        <a class="button primary" href="#booking" @click="closeMenu()">{{
          t('header.startTrial')
        }}</a>
      </div>
    </div>
  </header>
</template>
