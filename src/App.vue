<script setup>
import { shallowRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import BookingSection from './components/BookingSection.vue'
import FoundryMark from './components/FoundryMark.vue'
import SectionIntro from './components/SectionIntro.vue'
import SiteFooter from './components/SiteFooter.vue'
import SiteHeader from './components/SiteHeader.vue'
import { coaches, plans, spaces, testimonials, tracks, values } from './data/content'

const { locale, t } = useI18n({ useScope: 'global' })
const selection = shallowRef(null)

watch(locale, (code) => {
  document.documentElement.lang = code
})
</script>

<template>
  <SiteHeader />
  <main>
    <section id="club" class="hero">
      <div class="wrap hero-grid">
        <div class="hero-brand panel">
          <FoundryMark />
          <span class="badge tone-teal">{{ t('hero.est1984') }}</span>
          <strong>Foundry Barbell Club</strong>
          <em>{{ t('hero.disciplines') }}</em>
        </div>
        <div class="hero-content">
          <span class="badge tone-gold"><span class="material-icons" aria-hidden="true">military_tech</span> {{ t('hero.kicker') }}</span>
          <h1 class="display"><template v-if="locale === 'en'">{{ t('hero.titleStart') }} <br class="hero-line">{{ t('hero.titleEnd') }}</template><template v-else>{{ t('hero.title') }}</template></h1>
          <p>{{ t('hero.description') }}</p>
          <div class="hero-actions">
            <a class="button primary" href="#booking">{{ t('hero.startTraining') }}</a>
            <a class="button" href="#tracks"><span class="material-icons" aria-hidden="true">play_circle_outline</span>{{ t('hero.viewTracks') }}</a>
          </div>
        </div>
      </div>
    </section>

    <section id="spaces" class="section">
      <div class="wrap">
        <SectionIntro :label="t('spaces.clubFloor')" :title="t('spaces.insideTheFoundryFloor')" :description="t('spaces.sixPrecisionBuiltTrainingZones')" />
        <div class="spaces-grid">
          <article v-for="[number, icon, tone, title, description] in spaces" :key="number" class="panel space-card" :class="['space-' + number, 'tone-' + tone, { 'space-wide': description }]">
            <span class="material-icons space-icon" aria-hidden="true">{{ icon }}</span>
            <div>
              <span class="badge" :class="tone === 'red' ? 'tone-paper' : number === '03' ? 'tone-teal' : number === '06' ? 'tone-red' : 'tone-gold'">{{ t('spaces.bay') }} {{ number }}</span>
              <h3>{{ t(title) }}</h3>
              <p v-if="description">{{ t(description) }}</p>
            </div>
          </article>
        </div>
      </div>
    </section>

    <section id="tracks" class="section tan-section">
      <div class="wrap">
        <SectionIntro :label="t('tracks.trainingTracks')" :title="t('tracks.structuredCyclesRealGains')" :description="t('tracks.sixFocusedBlocksDesignedTo')" />
        <div class="tracks-grid">
          <article v-for="([icon, tone, category, title, description, tag, duration], i) in tracks" :key="title" class="panel track-card">
            <div class="track-symbol">
              <span class="material-icons medallion" :class="'tone-' + tone" aria-hidden="true">{{ icon }}</span>
              <div class="track-badges"><span class="badge" :class="'tone-' + tone">{{ t(tag) }}</span><span class="badge tone-paper">{{ t(duration) }}</span></div>
            </div>
            <div><span class="eyebrow">{{ t(category) }}</span><h3>{{ t(title) }}</h3><p>{{ t(description) }}</p>
              <a class="text-link" href="#booking" @click="selection = { track: i }">{{ t('tracks.joinTrack') }} <span aria-hidden="true">↗</span></a>
            </div>
          </article>
        </div>
      </div>
    </section>

    <section id="philosophy" class="section">
      <div class="wrap">
        <SectionIntro tone="gold" :label="t('philosophy.theFoundryWay')" :title="t('philosophy.builtForLiftersWhoShow')" :description="t('philosophy.weTrainAthletesTeachersAnd')" />
        <div class="philosophy-grid">
          <article class="panel guild-card tone-teal">
            <span class="badge tone-gold">{{ t('philosophy.clubCharter') }}</span>
            <FoundryMark />
            <h3>{{ t('philosophy.aGuildNotAFranchise') }}</h3>
            <p>{{ t('philosophy.chalkBucketsCompetitionRacksAnd') }}</p>
          </article>
          <div class="values-grid">
            <article v-for="[icon, tone, title, description] in values" :key="title" class="panel value-card">
              <span class="material-icons icon-tile" :class="'tone-' + tone" aria-hidden="true">{{ icon }}</span>
              <h3>{{ t(title) }}</h3><p>{{ t(description) }}</p>
            </article>
          </div>
        </div>
      </div>
    </section>

    <section id="members" class="section tan-section">
      <div class="wrap">
        <SectionIntro tone="gold" :label="t('members.memberNotes')" :title="t('members.wordsFromTheFloor')" />
        <div class="members-grid">
          <figure v-for="[name, label, quote] in testimonials" :key="name" class="panel quote-card">
            <blockquote>{{ t(quote) }}</blockquote>
            <figcaption><strong>{{ name }}</strong><span class="eyebrow">{{ t(label) }}</span></figcaption>
          </figure>
        </div>
      </div>
    </section>

    <section id="coaches" class="section">
      <div class="wrap">
        <SectionIntro tone="red" :label="t('coaches.coachingStaff')" :title="t('coaches.ledByLiftersWhoWalk')" :description="t('coaches.everyCoachOnOurFloor')" />
        <div class="coaches-grid">
          <article v-for="([name, icon, tone, credential, title, description], i) in coaches" :key="name" class="panel coach-card">
            <div class="coach-symbol"><span class="material-icons medallion" :class="'tone-' + tone" aria-hidden="true">{{ icon }}</span><span class="badge tone-gold">{{ credential }}</span></div>
            <div><h3>{{ name }}</h3><div class="eyebrow">{{ t(title) }}</div><p>{{ t(description) }}</p>
              <div class="icon-links">
                <a href="#booking" :aria-label="t('coaches.trainingForm') + ' — ' + name"><span class="material-icons" aria-hidden="true">mail</span></a>
                <a href="#tracks" :aria-label="t('coaches.trainingTracks') + ' — ' + name"><span class="material-icons" aria-hidden="true">{{ i % 2 ? 'timer' : 'fitness_center' }}</span></a>
                <a href="#plans" :aria-label="t('coaches.membershipPlans')"><span class="material-icons" aria-hidden="true">public</span></a>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>

    <div class="stats-strip tan-section">
      <div class="wrap stats-grid">
        <div v-for="[number, label] in [['40+', 'stats.yearsOfIron'], ['1,850', 'stats.activeMembers'], ['18', 'stats.coachedChannels'], [t('stats.16Hrs'), 'stats.dailyFloorAccess']]" :key="label" class="panel stat">
          <strong>{{ number }}</strong><span>{{ t(label) }}</span>
        </div>
      </div>
    </div>

    <section id="plans" class="section tan-section plans-section">
      <div class="wrap">
        <SectionIntro tone="gold" :label="t('plans.clubDues')" :title="t('plans.simpleDuesHonestIron')" :description="t('plans.straightMembershipsForPeopleWho')" />
        <div class="plans-grid">
          <article v-for="(plan, i) in plans" :key="plan.name" class="panel plan-card" :class="{ 'popular-plan': i === 1 }">
            <span v-if="i === 1" class="badge tone-red popular-badge">{{ t('plans.memberFavorite') }}</span>
            <h3>{{ plan.name }}</h3><p>{{ t(plan.description) }}</p>
            <div class="price"><strong>${{ plan.price }}</strong> / {{ t('plans.month') }}</div>
            <ul><li v-for="feature in plan.features" :key="feature"><span class="material-icons" aria-hidden="true">check_circle_outline</span>{{ t(feature) }}</li></ul>
            <a class="button" :class="{ primary: i === 1 }" href="#booking" @click="selection = { plan: i }">{{ t(plan.action) }}</a>
          </article>
        </div>
      </div>
    </section>

    <BookingSection :selection="selection" />
  </main>
  <SiteFooter />
</template>
