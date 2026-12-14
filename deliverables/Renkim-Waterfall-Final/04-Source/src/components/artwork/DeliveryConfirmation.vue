<script setup lang="ts">
withDefaults(defineProps<{ confirmed?: boolean }>(), { confirmed: true })
</script>

<template>
  <g fill="none">
    <circle :r="confirmed ? 8 : 4" :fill="confirmed ? 'var(--a-brand)' : 'var(--a-surface)'" :stroke="confirmed ? 'var(--a-brand)' : 'var(--a-mid)'" />
    <path v-if="confirmed" d="m-3.5 0 2.5 2.5 4.5-5" stroke="var(--a-surface)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
  </g>
</template>
