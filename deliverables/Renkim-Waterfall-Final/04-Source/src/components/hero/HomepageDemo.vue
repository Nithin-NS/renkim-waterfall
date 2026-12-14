<script setup lang="ts">
import { useTemplateRef } from 'vue'
import logo from '../../assets/renkim-wordmark.png'
import WaterfallHero from './WaterfallHero.vue'
import BusinessOutcomes from '../outcomes/BusinessOutcomes.vue'
import InterfaceIcon from '../ui/InterfaceIcon.vue'
import { useMediaQuery } from '../../composables/useMediaQuery'
import { useCascadePlayback } from '../../composables/useCascadePlayback'

const mobileArt = useMediaQuery('(max-width: 560px)')
const scene = useTemplateRef('scene')
const figure = useTemplateRef('figure')
const outcomes = useTemplateRef('outcomes')
const { playing, reduced, blocked, play, pause } = useCascadePlayback(figure, (ms) => {
  const emphasis = scene.value?.seek(ms)
  if (emphasis) outcomes.value?.emphasize(emphasis)
}, true)
const navigation = [
  { text: 'Print & mail', href: 'https://renkim.com/print-mail/print-document/' },
  { text: 'Digital communications', href: 'https://renkim.com/digital-services/email/' },
  { text: 'About Renkim', href: 'https://renkim.com/about-us/' },
]
const contact = 'https://renkim.com/contact-us/'
</script>

<template>
  <a class="skip-link" href="#main">Skip to content</a>
  <header class="masthead">
    <div class="container masthead-inner">
      <a class="brand" href="./" aria-label="Renkim homepage demo">
        <img :src="logo" width="192" height="50" alt="Renkim Print and Digital Communications" fetchpriority="high">
      </a>
      <nav class="main-nav" aria-label="Primary navigation">
        <a v-for="link in navigation" :key="link.href" :href="link.href">{{ link.text }}</a>
      </nav>
      <a class="contact-link" :href="contact">Contact</a>
      <details class="mobile-nav">
        <summary>Menu</summary>
        <nav aria-label="Mobile navigation">
          <a v-for="link in navigation" :key="link.href" :href="link.href">{{ link.text }}</a>
          <a :href="contact">Contact</a>
        </nav>
      </details>
    </div>
  </header>
  <main id="main">
    <section class="hero-shell" aria-labelledby="hero-title">
      <div class="container hero">
        <div class="hero-copy">
          <h1 id="hero-title">Every message finds its channel.</h1>
          <p>Coordinate email, SMS, MMS, print and mail through one intelligent workflow.</p>
          <a class="primary-button" :href="contact">Talk to Renkim <InterfaceIcon name="arrow" /></a>
        </div>
        <figure ref="figure" class="hero-figure">
          <div @pointerenter="blocked = $event.pointerType === 'mouse'" @pointerleave="blocked = false">
            <WaterfallHero ref="scene" motion :variant="mobileArt ? 'mobile' : 'desktop'" />
          </div>
          <button v-if="!reduced" class="hero-motion-toggle" type="button" @click="playing ? pause() : play()">
            {{ playing ? 'Pause animation' : 'Play animation' }}
          </button>
        </figure>
      </div>
    </section>
    <section class="outcomes-shell" aria-label="What the waterfall delivers">
      <div class="container"><BusinessOutcomes ref="outcomes" /></div>
    </section>
  </main>
  <footer class="container demo-footer">
    <span>Homepage demonstration with sample copy</span>
    <a href="?view=studio">Artwork studio</a>
  </footer>
</template>
