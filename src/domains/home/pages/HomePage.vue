<script setup>
import { defineAsyncComponent, onMounted, onUnmounted, shallowRef } from 'vue'
import { useI18n } from 'vue-i18n'
import ClubMark from '../../../shared/ui/ClubMark.vue'
import SectionIntro from '../../../shared/ui/SectionIntro.vue'
import { clubStats, coaches, plans, spaces, testimonials, tracks, values } from '../data/content'

const BookTraining = defineAsyncComponent(() => import('../sections/BookTraining.vue'))
const { locale, t } = useI18n({ useScope: 'global' })
const selection = shallowRef(null)
let revealObserver

onMounted(() => {
  if (!('IntersectionObserver' in window)) return

  const firstObservation = new WeakSet()
  revealObserver = new IntersectionObserver((entries, observer) => {
    for (const { isIntersecting, target } of entries) {
      const seen = firstObservation.has(target)
      firstObservation.add(target)
      if (!isIntersecting) continue
      if (seen) target.classList.add('scroll-revealed')
      observer.unobserve(target)
    }
  })

  for (const element of document.querySelectorAll('[data-scroll-reveal]')) {
    revealObserver.observe(element)
  }
})

onUnmounted(() => revealObserver?.disconnect())
</script>

<template>
  <section id="club" class="hero">
    <div class="wrap hero-grid">
      <div class="hero-brand panel">
        <ClubMark />
        <span class="badge tone-teal">{{ t('hero.est1984') }}</span>
        <strong>Foundry Barbell Club</strong>
        <em>{{ t('hero.disciplines') }}</em>
      </div>
      <div class="hero-content">
        <span class="badge tone-gold"
          ><span class="material-icons" aria-hidden="true">military_tech</span>
          {{ t('hero.kicker') }}</span
        >
        <h1 class="display">
          <template v-if="locale === 'en'"
            >{{ t('hero.titleStart') }} <br class="hero-line" />{{ t('hero.titleEnd') }}</template
          ><template v-else>{{ t('hero.title') }}</template>
        </h1>
        <p>{{ t('hero.description') }}</p>
        <div class="hero-actions">
          <a class="button primary" href="#booking">{{ t('hero.startTraining') }}</a>
          <a class="button" href="#tracks"
            ><span class="material-icons" aria-hidden="true">play_circle_outline</span
            >{{ t('hero.viewTracks') }}</a
          >
        </div>
      </div>
    </div>
  </section>

  <section id="spaces" class="section">
    <div class="wrap">
      <SectionIntro
        data-scroll-reveal
        :label="t('spaces.clubFloor')"
        :title="t('spaces.insideTheFoundryFloor')"
        :description="t('spaces.sixPrecisionBuiltTrainingZones')"
      />
      <div class="spaces-grid">
        <article
          v-for="{ number, icon, tone, title, description, badgeTone } in spaces"
          :key="number"
          class="panel space-card"
          data-scroll-reveal
          :class="['space-' + number, 'tone-' + tone, { 'space-wide': description }]"
        >
          <span class="material-icons space-icon" aria-hidden="true">{{ icon }}</span>
          <div>
            <span class="badge" :class="'tone-' + badgeTone"
              >{{ t('spaces.bay') }} {{ number }}</span
            >
            <h3>{{ t(title) }}</h3>
            <p v-if="description">{{ t(description) }}</p>
          </div>
        </article>
      </div>
    </div>
  </section>

  <section id="tracks" class="section tan-section">
    <div class="wrap">
      <SectionIntro
        data-scroll-reveal
        :label="t('tracks.trainingTracks')"
        :title="t('tracks.structuredCyclesRealGains')"
        :description="t('tracks.sixFocusedBlocksDesignedTo')"
      />
      <div class="tracks-grid">
        <article
          v-for="(
            { icon, tone, category, title, description, tag, duration }, trackIndex
          ) in tracks"
          :key="title"
          class="panel track-card"
          data-scroll-reveal
        >
          <div class="track-symbol">
            <span class="material-icons medallion" :class="'tone-' + tone" aria-hidden="true">{{
              icon
            }}</span>
            <div class="track-badges">
              <span class="badge" :class="'tone-' + tone">{{ t(tag) }}</span><span
                class="badge tone-paper"
                >{{ t(duration) }}</span
              >
            </div>
          </div>
          <div>
            <span class="eyebrow">{{ t(category) }}</span>
            <h3>{{ t(title) }}</h3>
            <p>{{ t(description) }}</p>
            <a class="text-link" href="#booking" @click="selection = { track: trackIndex }"
              >{{ t('tracks.joinTrack') }} <span aria-hidden="true">↗</span></a
            >
          </div>
        </article>
      </div>
    </div>
  </section>

  <section id="philosophy" class="section">
    <div class="wrap">
      <SectionIntro
        data-scroll-reveal
        tone="gold"
        :label="t('philosophy.theFoundryWay')"
        :title="t('philosophy.builtForLiftersWhoShow')"
        :description="t('philosophy.weTrainAthletesTeachersAnd')"
      />
      <div class="philosophy-grid">
        <article class="panel guild-card tone-teal" data-scroll-reveal>
          <span class="badge tone-gold">{{ t('philosophy.clubCharter') }}</span>
          <ClubMark />
          <h3>{{ t('philosophy.aGuildNotAFranchise') }}</h3>
          <p>{{ t('philosophy.chalkBucketsCompetitionRacksAnd') }}</p>
        </article>
        <div class="values-grid">
          <article
            v-for="{ icon, tone, title, description } in values"
            :key="title"
            class="panel value-card"
            data-scroll-reveal
          >
            <span class="material-icons icon-tile" :class="'tone-' + tone" aria-hidden="true">{{
              icon
            }}</span>
            <h3>{{ t(title) }}</h3>
            <p>{{ t(description) }}</p>
          </article>
        </div>
      </div>
    </div>
  </section>

  <section id="members" class="section tan-section">
    <div class="wrap">
      <SectionIntro
        data-scroll-reveal
        tone="gold"
        :label="t('members.memberNotes')"
        :title="t('members.wordsFromTheFloor')"
      />
      <div class="members-grid">
        <figure
          v-for="{ name, label, quote } in testimonials"
          :key="name"
          class="panel quote-card"
          data-scroll-reveal
        >
          <blockquote>{{ t(quote) }}</blockquote>
          <figcaption>
            <strong>{{ name }}</strong><span class="eyebrow">{{ t(label) }}</span>
          </figcaption>
        </figure>
      </div>
    </div>
  </section>

  <section id="coaches" class="section">
    <div class="wrap">
      <SectionIntro
        data-scroll-reveal
        tone="red"
        :label="t('coaches.coachingStaff')"
        :title="t('coaches.ledByLiftersWhoWalk')"
        :description="t('coaches.everyCoachOnOurFloor')"
      />
      <div class="coaches-grid">
        <article
          v-for="{ name, icon, tone, credential, title, description, trackIcon } in coaches"
          :key="name"
          class="panel coach-card"
          data-scroll-reveal
        >
          <div class="coach-symbol">
            <span class="material-icons medallion" :class="'tone-' + tone" aria-hidden="true">{{
              icon
            }}</span><span class="badge tone-gold">{{ credential }}</span>
          </div>
          <div>
            <h3>{{ name }}</h3>
            <div class="eyebrow">{{ t(title) }}</div>
            <p>{{ t(description) }}</p>
            <div class="icon-links">
              <a href="#booking" :aria-label="t('coaches.trainingForm') + ' — ' + name"
                ><span class="material-icons" aria-hidden="true">mail</span></a
              >
              <a href="#tracks" :aria-label="t('coaches.trainingTracks') + ' — ' + name"
                ><span class="material-icons" aria-hidden="true">{{ trackIcon }}</span></a
              >
              <a href="#plans" :aria-label="t('coaches.membershipPlans')"
                ><span class="material-icons" aria-hidden="true">public</span></a
              >
            </div>
          </div>
        </article>
      </div>
    </div>
  </section>

  <div class="stats-strip tan-section">
    <div class="wrap stats-grid">
      <div
        v-for="{ value, valueKey, label } in clubStats"
        :key="label"
        class="panel stat"
        data-scroll-reveal
      >
        <strong>{{ valueKey ? t(valueKey) : value }}</strong><span>{{ t(label) }}</span>
      </div>
    </div>
  </div>

  <section id="plans" class="section tan-section plans-section">
    <div class="wrap">
      <SectionIntro
        data-scroll-reveal
        tone="gold"
        :label="t('plans.clubDues')"
        :title="t('plans.simpleDuesHonestIron')"
        :description="t('plans.straightMembershipsForPeopleWho')"
      />
      <div class="plans-grid">
        <article
          v-for="(plan, planIndex) in plans"
          :key="plan.name"
          class="panel plan-card"
          data-scroll-reveal
          :class="{ 'popular-plan': plan.featured }"
        >
          <span v-if="plan.featured" class="badge tone-red popular-badge">{{
            t('plans.memberFavorite')
          }}</span>
          <h3>{{ plan.name }}</h3>
          <p>{{ t(plan.description) }}</p>
          <div class="price">
            <strong>${{ plan.price }}</strong> / {{ t('plans.month') }}
          </div>
          <ul>
            <li v-for="feature in plan.features" :key="feature">
              <span class="material-icons" aria-hidden="true">check_circle_outline</span
              >{{ t(feature) }}
            </li>
          </ul>
          <a
            class="button"
            :class="{ primary: plan.featured }"
            href="#booking"
            @click="selection = { plan: planIndex }"
            >{{ t(plan.action) }}</a
          >
        </article>
      </div>
    </div>
  </section>

  <BookTraining :selection="selection" />
</template>
