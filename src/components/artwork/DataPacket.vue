<script setup lang="ts">
withDefaults(defineProps<{ id?: string }>(), { id: 'data-packet' })
</script>

<template>
  <g :id="id" fill="none" stroke-linejoin="round">
    <path d="m7 8 13-6 13 6-13 6zM7 8v6l13 6 13-6V8M20 14v6" fill="var(--a-surface)" stroke="var(--a-mid)" stroke-width="1.4" />
    <path d="m12 8 8-3.5L28 8l-8 3.5Z" fill="var(--a-pale)" />
  </g>
</template>
