<script setup>
import { shallowRef } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n({ useScope: 'global' })
const email = shallowRef('')
const subscribed = shallowRef(false)
</script>

<template>
  <div>
    <h2>{{ t('footer.theWeeklyDispatch') }}</h2>
    <p>{{ t('footer.description') }}</p>
    <form class="newsletter" @submit.prevent="subscribed = true">
      <input
        v-model.trim="email"
        type="email"
        required
        autocomplete="email"
        :readonly="subscribed"
        :aria-label="t('footer.newsletterEmail')"
        :placeholder="t('footer.yourEmailAddress')"
      />
      <button v-if="!subscribed" class="primary" :aria-label="t('footer.subscribe')" type="submit">
        <span class="material-icons" aria-hidden="true">send</span>
      </button>
    </form>
    <p v-if="subscribed" class="newsletter-status" role="status">
      <span class="material-icons" aria-hidden="true">check_circle</span>
      {{ t('footer.subscriptionPreviewSavedOnThis') }}
    </p>
  </div>
</template>
