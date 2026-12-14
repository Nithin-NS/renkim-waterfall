<script setup lang="ts">
import { useTemplateRef } from 'vue'
import WaterfallHero from './WaterfallHero.vue'
import BusinessOutcomes from '../outcomes/BusinessOutcomes.vue'
import RenkimHeader from './RenkimHeader.vue'
import { contactUrl, servicesUrl } from '../../config/renkimNavigation'
import { useMediaQuery } from '../../composables/useMediaQuery'
import { useCascadePlayback } from '../../composables/useCascadePlayback'

const mobileArt = useMediaQuery('(max-width: 560px)')
const scene = useTemplateRef('scene')
const figure = useTemplateRef('figure')
const outcomes = useTemplateRef('outcomes')
const motionOverride = new URLSearchParams(window.location.search).get('motion') === 'on'
const { time, loops, playing, motionBlocked, motionPreference, play, pause } = useCascadePlayback(figure, (ms) => {
  const emphasis = scene.value?.seek(ms)
  if (emphasis) outcomes.value?.emphasize(emphasis)
}, { autoplay: true, observeViewport: false, motionOverride })

function toggleMotion() {
  if (playing.value) {
    pause()
  } else {
    if (motionBlocked.value) motionPreference.value = 'allow'
    play()
  }
}
</script>

<template>
  <a class="skip-link" href="#main">Skip to content</a>
  <RenkimHeader />
  <main id="main">
    <section class="hero-shell" aria-labelledby="hero-title">
      <div class="hero">
        <div class="hero-copy">
          <h1 id="hero-title">Quality Print and Mail, Text, and Email Solutions</h1>
          <p>... by a 100% employee owned business</p>
          <div class="hero-actions">
            <a class="renkim-button renkim-button-green" :href="contactUrl">Contact us</a>
            <a class="renkim-button" :href="servicesUrl">Services</a>
          </div>
        </div>
        <figure ref="figure" class="hero-figure" :data-playback-ms="Math.round(time)" :data-loop-count="loops">
          <WaterfallHero ref="scene" motion :variant="mobileArt ? 'mobile' : 'desktop'" />
          <BusinessOutcomes ref="outcomes" />
          <button type="button" class="hero-motion-toggle" @click="toggleMotion">
            {{ playing ? 'Pause animation' : motionBlocked ? 'Play animation' : 'Resume animation' }}
          </button>
        </figure>
      </div>
    </section>
  </main>
</template>
