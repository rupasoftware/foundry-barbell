<script setup>
import { shallowRef } from 'vue'
import { useI18n } from 'vue-i18n'
import { navigation } from '../data/content'
import FoundryMark from './FoundryMark.vue'

const { t } = useI18n({ useScope: 'global' })

const email = shallowRef('')
const subscribed = shallowRef(false)
</script>

<template>
  <footer class="site-footer">
    <div class="wrap">
      <div class="footer-grid">
        <div>
          <h2>{{ t('footer.theWeeklyDispatch') }}</h2>
          <p>{{ t('footer.description') }}</p>
          <form class="newsletter" @submit.prevent="subscribed = true">
            <input v-model.trim="email" type="email" required autocomplete="email" :readonly="subscribed"
              :aria-label="t('footer.newsletterEmail')" :placeholder="t('footer.yourEmailAddress')">
            <button v-if="!subscribed" class="primary" :aria-label="t('footer.subscribe')" type="submit">
              <span class="material-icons" aria-hidden="true">send</span>
            </button>
          </form>
          <p v-if="subscribed" class="newsletter-status" role="status"><span class="material-icons" aria-hidden="true">check_circle</span> {{ t('footer.subscriptionPreviewSavedOnThis') }}</p>
        </div>
        <div>
          <h2>{{ t('footer.floorHours') }}</h2>
          <dl class="floor-hours">
            <div><dt>{{ t('footer.monFri') }}</dt><dd>6:00 AM – 9:00 PM</dd></div>
            <div><dt>{{ t('footer.saturday') }}</dt><dd>7:00 AM – 4:00 PM</dd></div>
            <div><dt>{{ t('footer.sunday') }}</dt><dd>8:00 AM – 2:00 PM</dd></div>
          </dl>
        </div>
        <div>
          <h2>{{ t('footer.clubMapHeading') }}</h2>
          <nav class="footer-nav" :aria-label="t('footer.clubMapNavigation')">
            <a v-for="[id, name] in navigation" :key="id" :href="'#' + id">{{ t(name) }}</a>
          </nav>
        </div>
        <div>
          <a class="wordmark" href="#club"><FoundryMark /> Foundry Barbell</a>
          <p>{{ t('footer.anIndependentStrengthAndConditioning') }}</p>
          <div class="icon-links">
            <a href="#coaches" :aria-label="t('footer.coaches')"><span class="material-icons" aria-hidden="true">workspace_premium</span></a>
            <a href="#spaces" :aria-label="t('footer.spaces')"><span class="material-icons" aria-hidden="true">photo_camera</span></a>
            <a href="#club" :aria-label="t('footer.club')"><span class="material-icons" aria-hidden="true">public</span></a>
            <a href="#booking" :aria-label="t('footer.contactForm')"><span class="material-icons" aria-hidden="true">mail</span></a>
          </div>
        </div>
      </div>
      <p class="copyright">© Foundry Barbell Club. {{ t('footer.builtInIron') }}</p>
    </div>
  </footer>
</template>
