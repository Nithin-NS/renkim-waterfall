<script setup lang="ts">
import ChannelTerminal from './ChannelTerminal.vue'
</script>

<template>
  <ChannelTerminal id="email-channel" label="Email" selected>
    <g data-channel-object stroke-linejoin="round">
      <path d="M20 17h90l5 5v36H20Z" fill="var(--a-mid)" stroke="var(--a-edge)" />
      <path d="M20 12h84l6 5v35H20Z" fill="var(--a-pale)" stroke="var(--a-edge)" />
      <path d="M20 51 52 31l13 7 12-7 33 20Z" fill="var(--a-ice)" stroke="var(--a-mid)" />
      <path d="M20 12h84l6 5-45 24-45-24Z" fill="var(--a-surface)" stroke="var(--a-edge)" />
      <path d="m57 33 8 4 8-4" fill="none" stroke="var(--a-brand)" stroke-width="2" />
    </g>
  </ChannelTerminal>
</template>
