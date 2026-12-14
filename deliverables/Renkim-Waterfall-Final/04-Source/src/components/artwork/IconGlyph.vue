<script setup lang="ts">
import { stroke } from '../../config/artwork'
import { glyphs, type GlyphName } from '../../artwork/icons/glyphs'

defineProps<{ name: GlyphName }>()
</script>

<template>
  <path :d="glyphs[name]" fill="none" stroke="currentColor" :stroke-width="stroke.icon" stroke-linecap="round" stroke-linejoin="round" />
</template>
