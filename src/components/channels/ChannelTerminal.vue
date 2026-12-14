<script setup lang="ts">
defineProps<{ label: string; selected?: boolean }>()
</script>

<template>
  <g>
    <path d="M10 56H119l13 9v5l-13 11H10L0 72v-6Z" fill="var(--a-rail)" />
    <path d="M10 54h109l13 11-13 11H10L0 66Z" fill="var(--a-frost)" stroke="var(--a-line)" />
    <path data-channel-accent d="M12 70h36m-36 5h19" fill="none" :stroke="selected ? 'var(--a-brand)' : 'var(--a-line)'" />
    <slot />
    <text x="0" y="107" fill="var(--a-ink)" font-size="19" font-weight="650">{{ label }}</text>
  </g>
</template>
