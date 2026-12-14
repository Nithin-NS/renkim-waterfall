<script setup lang="ts">
import { computed, onUnmounted, useTemplateRef, watch } from 'vue'
import { createCascadeRenderer } from '../../animation/renderCascade'
import { artworkLayouts, artworkStyle } from '../../config/artwork'
import CustomerInput from '../artwork/CustomerInput.vue'
import IntelligenceEngine from '../artwork/IntelligenceEngine.vue'
import WaterfallPathways from '../artwork/WaterfallPathways.vue'
import CommunicationChannels from '../channels/CommunicationChannels.vue'
import ReportingDashboard from '../reporting/ReportingDashboard.vue'

const props = withDefaults(defineProps<{ variant?: 'desktop' | 'mobile'; motion?: boolean }>(), { variant: 'desktop' })
const layout = computed(() => artworkLayouts[props.variant])
const art = useTemplateRef<SVGSVGElement>('art')
let renderer: ReturnType<typeof createCascadeRenderer> | undefined
let time = 0

watch([art, () => props.variant, () => props.motion], ([svg]) => {
  renderer?.destroy()
  renderer = svg && props.motion ? createCascadeRenderer(svg) : undefined
  renderer?.seek(time)
}, { flush: 'post' })

onUnmounted(() => renderer?.destroy())

function seek(ms: number) {
  time = ms
  return renderer?.seek(ms)
}

defineExpose({ seek })
</script>

<template>
  <svg ref="art" class="cascade-art" xmlns="http://www.w3.org/2000/svg" :viewBox="layout.viewBox" :style="artworkStyle" role="img" aria-label="Renkim Intelligent Communication Cascade" aria-describedby="cascade-description" data-export-svg>
    <title>Renkim Intelligent Communication Cascade</title>
    <desc id="cascade-description">Customer communication data enters Renkim’s routing engine. {{ motion ? 'Independent messages select email, SMS or MMS, or print and mail. Delivery receipts appear in shared reporting.' : 'This example selects email and shows a delivery receipt in shared reporting. SMS or MMS and print or mail are available alternatives.' }}</desc>
    <WaterfallPathways :layout="layout" :mobile="variant === 'mobile'" :motion="motion">
      <CommunicationChannels :transforms="layout.channels" />
    </WaterfallPathways>
    <CustomerInput :transform="layout.input" />
    <IntelligenceEngine :transform="layout.engine" :mobile="variant === 'mobile'" />
    <ReportingDashboard :transform="layout.report" :motion="motion" />
  </svg>
</template>
