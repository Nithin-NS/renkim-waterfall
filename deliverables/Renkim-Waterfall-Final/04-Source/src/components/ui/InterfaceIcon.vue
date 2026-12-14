<script setup lang="ts">
import IconGlyph from '../artwork/IconGlyph.vue'
import type { GlyphName } from '../../artwork/icons/glyphs'
defineProps<{ name: GlyphName }>()
</script>

<template>
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><IconGlyph :name="name" /></svg>
</template>
