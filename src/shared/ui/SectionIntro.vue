<script setup>
defineProps({
  title: { type: String, required: true },
  label: { type: String, required: true },
  description: { type: String, default: '' },
  tone: { type: String, default: 'teal' },
})
</script>

<template>
  <div class="section-intro">
    <span class="badge" :class="'tone-' + tone">{{ label }}</span>
    <h2 class="display">{{ title }}</h2>
    <p v-if="description">{{ description }}</p>
  </div>
</template>
