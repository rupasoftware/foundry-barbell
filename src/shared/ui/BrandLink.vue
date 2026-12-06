<script setup>
import ClubMark from './ClubMark.vue'

defineProps({ showYear: Boolean })
</script>

<template>
  <a class="wordmark" href="#club">
    <ClubMark />
    <span>Foundry Barbell<small v-if="showYear">Est. 1984</small></span>
  </a>
</template>
