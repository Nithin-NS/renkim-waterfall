<script setup lang="ts">
import { artworkLayouts, stroke } from '../../config/artwork'
import DataPacket from './DataPacket.vue'
import DeliveryConfirmation from './DeliveryConfirmation.vue'

import { channelIds } from '../../animation/cascadeTimeline'

defineProps<{ layout: (typeof artworkLayouts)['desktop']; mobile: boolean; motion?: boolean }>()
</script>

<template>
  <g id="waterfall-pathways" fill="none">
    <path id="input-route" :d="layout.inputRoute" stroke="var(--a-mid)" stroke-width="2" />
    <DataPacket :transform="mobile ? 'translate(122 46) scale(.78)' : 'translate(206 123)'" />
    <g id="delivery-routes" stroke-linecap="round" stroke-linejoin="round">
      <g v-for="(route, index) in layout.routes" :key="route" :id="`${channelIds[index]}-route`">
        <path :d="route" :stroke="index === 0 ? 'var(--a-pale)' : 'var(--a-ice)'" :stroke-width="index === 0 ? stroke.rail + 2 : stroke.rail" />
        <path :id="`${channelIds[index]}-route-guide`" :d="route" :stroke="index === 0 ? 'var(--a-brand)' : 'var(--a-mid)'" :stroke-width="index === 0 ? 2.4 : stroke.route" />
      </g>
      <path id="dispatch-packet" :transform="layout.dispatch" d="M-8 0-3.5-4.5H6L9 0 6 4.5H-3.5Z" fill="var(--a-surface)" stroke="var(--a-brand)" stroke-width="1.5" />
      <path v-if="motion" id="motion-dispatch" d="M-8 0-3.5-4.5H6L9 0 6 4.5H-3.5Z" opacity="0" display="none" fill="var(--a-surface)" stroke="var(--a-brand)" stroke-width="1.6" />
    </g>
    <g id="reporting-event-paths" stroke="var(--a-mid)" stroke-width="1.4" stroke-dasharray="2 5" stroke-linecap="round">
      <path v-for="(event, index) in layout.events" :id="`${channelIds[index]}-event-guide`" :key="event" :d="event" :stroke="index === 0 ? 'var(--a-brand)' : 'var(--a-mid)'" :stroke-opacity="index === 0 ? 1 : .65" />
    </g>
    <slot />
    <template v-for="([x, y], index) in layout.confirmations" :key="index">
      <DeliveryConfirmation :id="`${channelIds[index]}-confirmation`" :confirmed="index === 0" :transform="`translate(${x} ${y}) scale(${mobile ? .74 : .9})`" />
      <DeliveryConfirmation v-if="motion" :id="`motion-${channelIds[index]}-confirmation`" :confirmed="index !== 0" :transform="`translate(${x} ${y}) scale(${mobile ? .74 : .9})`" opacity="0" />
    </template>
    <g v-if="motion" aria-hidden="true">
      <g id="motion-intake" opacity="0" display="none"><DataPacket id="motion-input-packet" transform="translate(-14 -8) scale(.7)" /></g>
      <circle id="motion-return" r="3.2" fill="var(--a-brand)" stroke="var(--a-surface)" stroke-width="1.2" opacity="0" display="none" />
    </g>
  </g>
</template>
