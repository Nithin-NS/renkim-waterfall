<script setup lang="ts">
import ChannelTerminal from './ChannelTerminal.vue'
</script>

<template>
  <ChannelTerminal id="messaging-channel" label="SMS / MMS">
    <g data-channel-object stroke-linecap="round" stroke-linejoin="round">
      <path d="M18 6h57v36H47L34 51v-9H18Z" fill="var(--a-rail)" stroke="var(--a-line)" />
      <path d="M18 4h53v34H45l-12 9v-9H18Z" fill="var(--a-surface)" stroke="var(--a-mid)" />
      <path d="M29 18h29m-29 7h18" fill="none" stroke="var(--a-mid)" stroke-width="1.6" />
      <path d="M60 23h54v34H99v8l-13-8H60Z" fill="var(--a-pale)" stroke="var(--a-mid)" />
      <path d="M71 48l8-9 6 5 7-8 10 12Z" fill="var(--a-surface)" stroke="var(--a-edge)" />
      <circle cx="79" cy="33" r="2" fill="var(--a-brand)" />
    </g>
  </ChannelTerminal>
</template>
