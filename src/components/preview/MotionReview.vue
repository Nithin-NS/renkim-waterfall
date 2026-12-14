<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, useTemplateRef } from 'vue'
import { clampTime, loopDuration } from '../../animation/cascadeTimeline'
import BusinessOutcomes from '../outcomes/BusinessOutcomes.vue'
import WaterfallHero from '../hero/WaterfallHero.vue'

declare global {
  interface Window {
    renkimMotion?: { duration: number; seek: (ms: number) => void }
  }
}

const mobile = new URLSearchParams(window.location.search).get('size') === 'mobile'
const scene = useTemplateRef('scene')
const outcomes = useTemplateRef('outcomes')
const canvas = useTemplateRef('canvas')

function seek(ms: number) {
  const time = clampTime(ms)
  const emphasis = scene.value?.seek(time)
  if (emphasis) outcomes.value?.emphasize(emphasis)
  if (canvas.value) canvas.value.dataset.time = String(time)
}

onMounted(async () => {
  await nextTick()
  seek(0)
  window.renkimMotion = { seek, duration: loopDuration }
})
onUnmounted(() => { delete window.renkimMotion })
</script>

<template>
  <main ref="canvas" class="motion-review" :data-mobile="mobile" aria-label="Renkim motion preview">
    <div class="motion-review-art">
      <WaterfallHero ref="scene" motion :variant="mobile ? 'mobile' : 'desktop'" />
    </div>
    <div class="motion-review-outcomes">
      <BusinessOutcomes ref="outcomes" />
    </div>
  </main>
</template>
