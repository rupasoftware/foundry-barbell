<script setup>
import { useI18n } from 'vue-i18n'
import { navigation } from '../../app/config/navigation'

defineProps({
  label: { type: String, required: true },
  currentSection: { type: String, default: '' },
})
defineEmits(['navigate'])

const { t } = useI18n({ useScope: 'global' })
</script>

<template>
  <nav :aria-label="label">
    <a
      v-for="{ id, label: linkLabel } in navigation"
      :key="id"
      :href="'#' + id"
      :aria-current="id === currentSection ? 'location' : undefined"
      @click="$emit('navigate')"
    >
      {{ t(linkLabel) }}
    </a>
  </nav>
</template>
