<script setup lang="ts">
import { computed } from 'vue'
import { loopDuration } from '../../animation/cascadeTimeline'
import type { MotionPreference } from '../../composables/useCascadePlayback'

const props = defineProps<{ time: number; playing: boolean; motionBlocked: boolean }>()
const speed = defineModel<number>('speed', { required: true })
const motionPreference = defineModel<MotionPreference>('motionPreference', { required: true })
const emit = defineEmits<{ toggle: []; replay: []; seek: [ms: number] }>()
const seconds = computed(() => (props.time / 1000).toFixed(2))
const speeds = [.5, .75, 1, 1.25, 1.5, 2]
</script>

<template>
  <section class="studio-status studio-playback" aria-label="Playback">
    <h2>Playback</h2>
    <label for="playback-preference">Animation playback preference</label>
    <select id="playback-preference" v-model="motionPreference">
      <option value="system">Respect system preference</option>
      <option value="allow">Allow animation in studio</option>
    </select>
    <div class="playback-buttons">
      <button type="button" :disabled="motionBlocked" @click="emit('toggle')">{{ playing ? 'Pause animation' : 'Play animation' }}</button>
      <button type="button" :disabled="motionBlocked" @click="emit('replay')">Replay</button>
    </div>
    <label for="playback-timeline">Timeline</label>
    <input id="playback-timeline" type="range" min="0" :max="loopDuration" step="1" :value="Math.round(time)"
      :aria-valuetext="`${seconds} seconds`" @input="emit('seek', ($event.target as HTMLInputElement).valueAsNumber)">
    <p class="playback-time"><span>{{ seconds }} s</span><span>{{ loopDuration / 1000 }} s</span></p>
    <label for="playback-speed">Speed</label>
    <select id="playback-speed" v-model.number="speed" :disabled="motionBlocked">
      <option v-for="rate in speeds" :key="rate" :value="rate">{{ rate }}×</option>
    </select>
    <p v-if="motionBlocked">Reduced motion is on. Use the timeline to inspect individual frames, or allow animation in the studio.</p>
  </section>
</template>
