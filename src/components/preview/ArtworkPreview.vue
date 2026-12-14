<script setup lang="ts">
import { computed, ref, useTemplateRef, watch } from 'vue'
import { artworkStyle } from '../../config/artwork'
import { components, glyphPreviews } from '../../config/preview'
import WaterfallHero from '../hero/WaterfallHero.vue'
import IconGlyph from '../artwork/IconGlyph.vue'
import InterfaceIcon from '../ui/InterfaceIcon.vue'
import ResponsivePreview from './ResponsivePreview.vue'
import AnimationControls from './AnimationControls.vue'
import { useCascadePlayback } from '../../composables/useCascadePlayback'
import logo from '../../assets/renkim-wordmark.png'

const selections = [...components, ...glyphPreviews]
const options = new URLSearchParams(window.location.search)
const homeUrl = import.meta.env.BASE_URL
const requestedAsset = options.get('asset')
const selected = ref(selections.find(asset => asset.key === requestedAsset)?.key ?? 'master')
const size = ref<'mobile' | 'tablet' | 'desktop'>(options.get('size') === 'mobile' ? 'mobile' : 'desktop')
const background = ref('checkerboard')
const canvas = useTemplateRef('canvas')
const scene = useTemplateRef('scene')
const staticView = options.get('static') === '1'
const fullscreen = ref(false)
const error = ref('')
const asset = computed(() => selections.find(item => item.key === selected.value))
const { time, speed, playing, motionBlocked, motionPreference, seek, play, pause, replay } = useCascadePlayback(canvas, ms => {
  scene.value?.seek(ms)
})
watch(asset, () => {
  pause()
  seek(0)
})

function scrub(ms: number) {
  pause()
  seek(ms)
}
const isGlyph = computed(() => asset.value && 'icon' in asset.value ? asset.value : undefined)
const graphic = computed(() => asset.value && 'component' in asset.value ? asset.value : undefined)
const downloads = computed(() => {
  const base = `${import.meta.env.BASE_URL}deliverables/`
  if (asset.value) return [{ text: 'Editable SVG', href: `${base}assets/${asset.value.key}.svg` }]
  const name = size.value === 'mobile' ? 'renkim-cascade-mobile' : 'renkim-cascade'
  return [
    { text: 'Editable SVG', href: `${base}${name}.svg` },
    { text: 'Transparent PNG', href: `${base}${name}.png` },
  ]
})

async function toggleFullscreen() {
  error.value = ''
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await canvas.value?.requestFullscreen()
  } catch {
    error.value = 'Fullscreen is unavailable in this browser.'
  }
}

function syncFullscreen() {
  fullscreen.value = document.fullscreenElement === canvas.value
}
</script>

<template>
  <header class="masthead">
    <div class="container masthead-inner">
      <a class="brand" :href="homeUrl" aria-label="Renkim homepage"><img :src="logo" width="192" height="50" alt="Renkim Print and Digital Communications"></a>
      <a class="studio-back" :href="homeUrl">Homepage</a>
    </div>
  </header>
  <main class="container studio">
    <h1>Artwork studio</h1>
    <div class="studio-grid">
      <aside class="studio-options" aria-label="Preview settings">
        <label for="asset-select">Vector artwork</label>
        <select id="asset-select" v-model="selected">
          <option value="master">Complete cascade</option>
          <optgroup label="Graphic components">
            <option v-for="item in components" :key="item.key" :value="item.key">{{ item.label }}</option>
          </optgroup>
          <optgroup label="Icons and outcomes">
            <option v-for="item in glyphPreviews" :key="item.key" :value="item.key">{{ item.label }}</option>
          </optgroup>
        </select>
        <ResponsivePreview v-model="size" />
        <label for="canvas-background">Background</label>
        <select id="canvas-background" v-model="background">
          <option value="checkerboard">Transparent checkerboard</option>
          <option value="white">White</option>
          <option value="grey">Light grey</option>
        </select>
        <section class="studio-status" aria-label="Static artwork downloads">
          <h2>Static exports</h2>
          <a v-for="download in downloads" :key="download.href" :href="download.href" download>
            <InterfaceIcon name="download" /> {{ download.text }}
          </a>
        </section>
        <AnimationControls v-if="!asset && !staticView" v-model:speed="speed" v-model:motion-preference="motionPreference"
          :time="time" :playing="playing" :motion-blocked="motionBlocked"
          @toggle="playing ? pause() : play()" @replay="replay" @seek="scrub" />
      </aside>
      <div ref="canvas" class="studio-canvas" :data-background="background" @fullscreenchange="syncFullscreen">
        <button type="button" class="fullscreen-button" @click="toggleFullscreen">
          <InterfaceIcon name="fullscreen" /> {{ fullscreen ? 'Exit fullscreen' : 'Fullscreen' }}
        </button>
        <p v-if="error" class="fullscreen-error" role="status">{{ error }}</p>
        <div class="studio-art" :data-size="size" :data-part="Boolean(asset)">
          <WaterfallHero v-if="!asset" ref="scene" :motion="!staticView" :variant="size === 'mobile' ? 'mobile' : 'desktop'" />
          <svg v-else xmlns="http://www.w3.org/2000/svg" :viewBox="asset.viewBox" :style="artworkStyle" role="img" :aria-label="asset.label" data-export-svg>
            <title>{{ asset.label }}</title>
            <component :is="graphic.component" v-if="graphic" v-bind="graphic.props" />
            <g v-else-if="isGlyph" color="var(--a-edge)">
              <g :transform="isGlyph.showLabel ? 'translate(8 9)' : undefined"><IconGlyph :name="isGlyph.icon" /></g>
              <text v-if="isGlyph.showLabel" x="44" y="27" fill="var(--a-ink)" font-size="17" font-weight="650">{{ asset.label }}</text>
            </g>
          </svg>
        </div>
      </div>
    </div>
  </main>
</template>
