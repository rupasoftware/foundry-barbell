<script setup>
import { useI18n } from 'vue-i18n'
import { navigation } from '../../app/config/navigation'

defineProps({ label: { type: String, required: true } })
defineEmits(['navigate'])

const { t } = useI18n({ useScope: 'global' })
</script>

<template>
  <nav :aria-label="label">
    <a
      v-for="{ id, label: linkLabel } in navigation"
      :key="id"
      :href="'#' + id"
      @click="$emit('navigate')"
    >
      {{ t(linkLabel) }}
    </a>
  </nav>
</template>
