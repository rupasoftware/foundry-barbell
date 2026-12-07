<script setup>
import { useI18n } from 'vue-i18n'
import BrandLink from '../../../shared/ui/BrandLink.vue'
import ClubNav from '../../../shared/ui/ClubNav.vue'
import NewsletterSignup from './NewsletterSignup.vue'

const { t } = useI18n({ useScope: 'global' })
</script>

<template>
  <footer class="site-footer">
    <div class="wrap">
      <div class="footer-grid">
        <NewsletterSignup />
        <div>
          <h2>{{ t('footer.floorHours') }}</h2>
          <dl class="floor-hours">
            <div>
              <dt>{{ t('footer.monFri') }}</dt>
              <dd>6:00 AM – 9:00 PM</dd>
            </div>
            <div>
              <dt>{{ t('footer.saturday') }}</dt>
              <dd>7:00 AM – 4:00 PM</dd>
            </div>
            <div>
              <dt>{{ t('footer.sunday') }}</dt>
              <dd>8:00 AM – 2:00 PM</dd>
            </div>
          </dl>
        </div>
        <div>
          <h2>{{ t('footer.clubMapHeading') }}</h2>
          <ClubNav class="footer-nav" :label="t('footer.clubMapNavigation')" />
        </div>
        <div>
          <BrandLink />
          <p>{{ t('footer.anIndependentStrengthAndConditioning') }}</p>
          <div class="icon-links">
            <a href="#coaches" :aria-label="t('footer.coaches')"
              ><span class="material-icons" aria-hidden="true">workspace_premium</span></a
            >
            <a href="#spaces" :aria-label="t('footer.spaces')"
              ><span class="material-icons" aria-hidden="true">photo_camera</span></a
            >
            <a href="#club" :aria-label="t('footer.club')"
              ><span class="material-icons" aria-hidden="true">public</span></a
            >
            <a href="#booking" :aria-label="t('footer.contactForm')"
              ><span class="material-icons" aria-hidden="true">mail</span></a
            >
          </div>
        </div>
      </div>
      <p class="copyright">© Foundry Barbell Club. {{ t('footer.builtInIron') }}</p>
    </div>
  </footer>
</template>
