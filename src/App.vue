<script setup lang="ts">
import { defineAsyncComponent } from 'vue'
import HomepageDemo from './components/hero/HomepageDemo.vue'

const ArtworkPreview = defineAsyncComponent(() => import('./components/preview/ArtworkPreview.vue'))
const MotionReview = defineAsyncComponent(() => import('./components/preview/MotionReview.vue'))
const view = new URLSearchParams(window.location.search).get('view')
const studio = view === 'studio' || /^\/(studio|preview)\/?$/.test(window.location.pathname)
</script>

<template>
  <ArtworkPreview v-if="studio" />
  <MotionReview v-else-if="view === 'motion'" />
  <HomepageDemo v-else />
</template>
