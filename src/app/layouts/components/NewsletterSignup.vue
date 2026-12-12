<script setup>
import { shallowRef } from 'vue'
import { useI18n } from 'vue-i18n'
import { submitForm } from '../../../shared/api/submissions'

const { t } = useI18n({ useScope: 'global' })
const email = shallowRef('')
const website = shallowRef('')
const received = shallowRef(false)
const submitting = shallowRef(false)
const failed = shallowRef(false)

async function subscribe() {
  if (submitting.value || received.value) return
  submitting.value = true
  failed.value = false

  try {
    await submitForm('newsletter', {
      email: email.value,
      ...(website.value && { website: website.value }),
    })
    received.value = true
  } catch {
    failed.value = true
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div>
    <h2>{{ t('footer.theWeeklyDispatch') }}</h2>
    <p>{{ t('footer.description') }}</p>
    <form class="newsletter" :aria-busy="submitting" @submit.prevent="subscribe">
      <input v-model="website" hidden tabindex="-1" name="website" autocomplete="off" />
      <input
        v-model.trim="email"
        type="email"
        required
        autocomplete="email"
        :readonly="received || submitting"
        maxlength="254"
        :aria-label="t('footer.newsletterEmail')"
        :placeholder="t('footer.yourEmailAddress')"
      />
      <button
        v-if="!received"
        :disabled="submitting"
        class="primary"
        :aria-label="t('footer.subscribe')"
        type="submit"
      >
        <span class="material-icons" aria-hidden="true">send</span>
      </button>
    </form>
    <p v-if="submitting" class="newsletter-status" role="status">{{ t('submission.sending') }}</p>
    <p v-if="failed" class="newsletter-status submission-error" role="alert">
      {{ t('submission.failed') }}
    </p>
    <p v-if="received" class="newsletter-status" role="status">
      <span class="material-icons" aria-hidden="true">check_circle</span>
      {{ t('footer.subscriptionRequestReceived') }}
    </p>
  </div>
</template>
