import { computed, onMounted, onUnmounted, ref, watch, type Ref } from 'vue'
import { clampTime, loopDuration } from '../animation/cascadeTimeline'
import { useMediaQuery } from './useMediaQuery'

export type MotionPreference = 'system' | 'allow'

export function useCascadePlayback(
  element: Readonly<Ref<HTMLElement | null>>,
  draw: (ms: number) => void,
  { autoplay = false, observeViewport = true, motionOverride = false }:
    { autoplay?: boolean; observeViewport?: boolean; motionOverride?: boolean } = {},
) {
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)')
  const motionPreference = ref<MotionPreference>('system')
  const motionBlocked = computed(() => reduced.value && !motionOverride && motionPreference.value === 'system')
  const time = ref(0)
  const loops = ref(0)
  const speed = ref(1)
  const playRequested = ref(autoplay)
  const playing = computed(() => playRequested.value && !motionBlocked.value)
  const visible = ref(false)
  const pageVisible = ref(true)
  const running = computed(() => playing.value && visible.value && pageVisible.value)
  let elapsed = 0
  let frame = 0
  let previous: number | undefined
  let lastReadout = 0
  let observer: IntersectionObserver | undefined

  function tick(now: number) {
    if (!running.value) return
    const next = elapsed + (previous === undefined ? 0 : (now - previous) * speed.value)
    if (next >= loopDuration) loops.value += Math.floor(next / loopDuration)
    elapsed = next % loopDuration
    previous = now
    draw(elapsed)
    if (now - lastReadout >= 48 || elapsed < time.value) {
      time.value = elapsed
      lastReadout = now
    }
    frame = requestAnimationFrame(tick)
  }

  function seek(ms: number) {
    elapsed = clampTime(ms)
    time.value = elapsed
    previous = undefined
    draw(elapsed)
  }

  function play() {
    if (motionBlocked.value) return
    if (elapsed === loopDuration) seek(0)
    playRequested.value = true
  }

  function pause() {
    playRequested.value = false
    time.value = elapsed
  }

  function replay() {
    seek(0)
    play()
  }

  function updateVisibility() {
    pageVisible.value = !document.hidden
  }

  watch(running, (isRunning) => {
    cancelAnimationFrame(frame)
    previous = undefined
    if (isRunning) frame = requestAnimationFrame(tick)
    else time.value = elapsed
  })
  watch(motionBlocked, (blocked) => {
    if (blocked) {
      if (!autoplay) pause()
      seek(0)
    }
  })

  onMounted(() => {
    updateVisibility()
    document.addEventListener('visibilitychange', updateVisibility)
    if (!observeViewport || !('IntersectionObserver' in window)) visible.value = true
    else if (element.value) {
      observer = new IntersectionObserver(([entry]) => { visible.value = Boolean(entry?.isIntersecting) })
      observer.observe(element.value)
    }
  })
  onUnmounted(() => {
    cancelAnimationFrame(frame)
    observer?.disconnect()
    document.removeEventListener('visibilitychange', updateVisibility)
  })

  return { time, loops, speed, playing, motionBlocked, motionPreference, seek, play, pause, replay }
}
