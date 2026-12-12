<script setup>
import { computed, nextTick, reactive, shallowRef, useTemplateRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { submitForm } from '../../../shared/api/submissions'
import { coaches, hours, plans, tracks } from '../data/content'
import SectionIntro from '../../../shared/ui/SectionIntro.vue'

const { t } = useI18n({ useScope: 'global' })

const props = defineProps({
  selection: { type: Object, default: null },
})

const form = reactive({
  plan: 1,
  track: 0,
  coach: 0,
  window: 0,
  name: '',
  email: '',
  phone: '',
  notes: '',
})
const reference = shallowRef('')
const website = shallowRef('')
const submitting = shallowRef(false)
const failed = shallowRef(false)
const confirmation = useTemplateRef('confirmation')
const nameField = useTemplateRef('nameField')
const plan = computed(() => plans[form.plan])
const track = computed(() => tracks[form.track].title)
const coach = computed(() => coaches[form.coach].name)
const preferredWindow = computed(() => hours[form.window])
const firstName = computed(() => form.name.trim().split(/\s+/)[0])

watch(
  () => props.selection,
  (selection) => {
    if (!selection || submitting.value) return

    if (selection.plan !== undefined) form.plan = selection.plan
    if (selection.track !== undefined) form.track = selection.track
    reference.value = ''
  },
  { immediate: true },
)

async function reserve() {
  if (!firstName.value || submitting.value) return
  submitting.value = true
  failed.value = false

  try {
    const result = await submitForm('reservation', {
      ...form,
      ...(website.value && { website: website.value }),
    })
    if (typeof result?.reference !== 'string') throw new Error('Missing reservation reference')
    reference.value = result.reference
  } catch {
    failed.value = true
    return
  } finally {
    submitting.value = false
  }

  await nextTick()
  confirmation.value?.focus({ preventScroll: true })
}

async function edit() {
  reference.value = ''
  await nextTick()
  nameField.value?.focus({ preventScroll: true })
}
</script>

<template>
  <section id="booking" class="section">
    <div class="wrap">
      <SectionIntro
        data-scroll-reveal
        tone="red"
        :label="t('booking.joinTheGuild')"
        :title="t('booking.lockInYourTrainingPlan')"
        :description="t('booking.description')"
      />
      <div class="booking-grid">
        <aside class="panel booking-summary tone-teal" :aria-label="t('booking.trainingSummary')">
          <div class="summary-top">
            <span class="badge tone-gold">{{ t('booking.liveSelection') }}</span>
            <span class="material-icons" aria-hidden="true">assignment</span>
          </div>
          <div class="summary-plan">
            <div>
              <small>{{ t('booking.selectedMembership') }}</small>
              <h3>{{ plan.name }}</h3>
            </div>
            <span class="badge tone-gold">${{ plan.price }} / {{ t('booking.mo') }}</span>
          </div>
          <dl>
            <div>
              <dt>{{ t('booking.track') }}</dt>
              <dd>{{ t(track) }}</dd>
            </div>
            <div>
              <dt>{{ t('booking.coach') }}</dt>
              <dd>{{ coach }}</dd>
            </div>
            <div>
              <dt>{{ t('booking.window') }}</dt>
              <dd>{{ t(preferredWindow) }}</dd>
            </div>
          </dl>
          <div class="included">
            <strong>{{ t('booking.includedWithTier') }}</strong>
            <p>{{ t(plan.description) }}</p>
          </div>
        </aside>

        <div v-if="reference" ref="confirmation" class="panel confirmation" tabindex="-1">
          <span class="medallion tone-teal material-icons" aria-hidden="true">check_circle</span>
          <span class="badge tone-gold">{{ t('booking.requestReady') }}</span>
          <h3>{{ t('booking.welcomeToTheFloor') }} {{ firstName }}.</h3>
          <p>
            {{ t('booking.receivedFor') }}
            <strong>{{ plan.name }} (${{ plan.price }} / {{ t('booking.mo') }})</strong> ·
            <strong>{{ t(track) }}</strong> · <strong>{{ coach }}</strong>.
          </p>
          <div class="confirmation-footer">
            <em>Ref #{{ reference }}</em>
            <button class="button" type="button" @click="edit">
              {{ t('booking.editRequest') }}
            </button>
          </div>
        </div>
        <form v-else class="panel booking-form" :aria-busy="submitting" @submit.prevent="reserve">
          <input v-model="website" hidden tabindex="-1" name="website" autocomplete="off" />
          <div class="select-fields">
            <label
              >{{ t('booking.membershipPlan')
              }}<select :disabled="submitting" v-model.number="form.plan">
                <option
                  v-for="(membership, planIndex) in plans"
                  :key="membership.name"
                  :value="planIndex"
                >
                  {{ membership.name }} (${{ membership.price }}/{{ t('booking.mo') }})
                </option>
              </select></label
            >
            <label
              >{{ t('booking.trainingTrack')
              }}<select :disabled="submitting" v-model.number="form.track">
                <option
                  v-for="(trainingTrack, trackIndex) in tracks"
                  :key="trainingTrack.title"
                  :value="trackIndex"
                >
                  {{ t(trainingTrack.title) }}
                </option>
              </select></label
            >
            <label
              >{{ t('booking.preferredCoach')
              }}<select :disabled="submitting" v-model.number="form.coach">
                <option
                  v-for="(trainer, coachIndex) in coaches"
                  :key="trainer.name"
                  :value="coachIndex"
                >
                  {{ trainer.name }}
                </option>
              </select></label
            >
            <label
              >{{ t('booking.preferredWindow')
              }}<select :disabled="submitting" v-model.number="form.window">
                <option
                  v-for="(timeWindow, windowIndex) in hours"
                  :key="timeWindow"
                  :value="windowIndex"
                >
                  {{ t(timeWindow) }}
                </option>
              </select></label
            >
          </div>
          <div class="contact-fields">
            <label
              >{{ t('booking.fullName')
              }}<input
                ref="nameField"
                v-model.trim="form.name"
                :disabled="submitting"
                maxlength="120"
                autocomplete="name"
                required
                :placeholder="t('booking.yourFullName')"
            /></label>
            <label
              >{{ t('booking.email')
              }}<input
                v-model.trim="form.email"
                :disabled="submitting"
                maxlength="254"
                autocomplete="email"
                type="email"
                required
                placeholder="you@domain.com"
            /></label>
            <label
              >{{ t('booking.phone')
              }}<input
                v-model.trim="form.phone"
                :disabled="submitting"
                maxlength="40"
                autocomplete="tel"
                type="tel"
                placeholder="(000) 000-0000"
            /></label>
          </div>
          <label
            >{{ t('booking.trainingGoalsNotes')
            }}<textarea
              v-model="form.notes"
              :disabled="submitting"
              maxlength="2000"
              rows="2"
              :placeholder="t('booking.tellUsYourCurrentLifts')"
            ></textarea>
          </label>
          <p v-if="failed" class="submission-error" role="alert">{{ t('submission.failed') }}</p>
          <div class="form-actions">
            <small>{{ t('booking.contactDetails') }}</small>
            <button class="button accent" type="submit" :disabled="submitting">
              {{ t(submitting ? 'submission.sending' : 'booking.reserveMySpot') }}
              <span aria-hidden="true">↗</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </section>
</template>
