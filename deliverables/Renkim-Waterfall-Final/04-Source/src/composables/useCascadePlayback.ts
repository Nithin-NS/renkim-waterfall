import { computed, onMounted, onUnmounted, ref, watch, type Ref } from 'vue'
import { clampTime, loopDuration } from '../animation/cascadeTimeline'
import { useMediaQuery } from './useMediaQuery'

export function useCascadePlayback(
  element: Readonly<Ref<HTMLElement | null>>,
  draw: (ms: number) => void,
  autoplay = false,
) {
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)')
  const time = ref(0)
  const speed = ref(1)
  const playing = ref(autoplay)
  const visible = ref(false)
  const pageVisible = ref(true)
  const blocked = ref(false)
  const running = computed(() => playing.value && !reduced.value && visible.value && pageVisible.value && !blocked.value)
  let elapsed = 0
  let frame = 0
  let previous: number | undefined
  let lastReadout = 0
  let observer: IntersectionObserver | undefined

  function tick(now: number) {
    if (!running.value) return
    elapsed = (elapsed + (previous === undefined ? 0 : (now - previous) * speed.value)) % loopDuration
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
    if (reduced.value) return
    if (elapsed === loopDuration) seek(0)
    playing.value = true
  }

  function pause() {
    playing.value = false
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
  watch(reduced, (reduce) => {
    if (reduce) {
      pause()
      seek(0)
    }
  })

  onMounted(() => {
    updateVisibility()
    document.addEventListener('visibilitychange', updateVisibility)
    if (!('IntersectionObserver' in window)) visible.value = true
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

  return { time, speed, playing, reduced, blocked, seek, play, pause, replay }
}
