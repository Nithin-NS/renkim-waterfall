<script setup lang="ts">
import EmailChannel from './EmailChannel.vue'
import MessagingChannel from './MessagingChannel.vue'
import PrintMailChannel from './PrintMailChannel.vue'
defineProps<{ transforms: string[] }>()
const channels = [EmailChannel, MessagingChannel, PrintMailChannel]
</script>

<template>
  <g id="communication-channels">
    <component :is="channel" v-for="(channel, index) in channels" :key="index" :transform="transforms[index]" />
  </g>
</template>
