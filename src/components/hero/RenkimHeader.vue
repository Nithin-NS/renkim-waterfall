<script setup lang="ts">
import { useTemplateRef, watch } from 'vue'
import logo from '../../assets/renkim-wordmark.png'
import { contactUrl } from '../../config/renkimNavigation'
import { useMediaQuery } from '../../composables/useMediaQuery'
import RenkimMenu from './RenkimMenu.vue'

const mobile = useMediaQuery('(max-width: 1023px)')
const dialog = useTemplateRef('menu')
watch(mobile, value => { if (!value && dialog.value?.open) dialog.value.close() })
</script>

<template>
  <header class="renkim-header">
    <div class="renkim-header-inner">
      <a class="renkim-logo" href="./" aria-label="Renkim homepage">
        <img :src="logo" width="1196" height="311" alt="Renkim Print and Digital Communications" fetchpriority="high">
      </a>
      <RenkimMenu class="renkim-desktop-menu" />
      <div class="renkim-header-actions">
        <a class="renkim-schedule" :href="contactUrl">Schedule A Call</a>
        <a class="renkim-button" :href="contactUrl">Contact</a>
      </div>
      <button class="renkim-menu-open" type="button" aria-label="Open menu" aria-haspopup="dialog" aria-controls="renkim-mobile-menu" @click="dialog?.showModal()">
        <svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true"><path d="M0 6h32M0 16h32M0 26h32" fill="none" stroke="currentColor" stroke-width="4" /></svg>
      </button>
    </div>
    <dialog id="renkim-mobile-menu" ref="menu" class="renkim-mobile-panel" aria-label="Renkim menu">
      <div class="renkim-mobile-bar">
        <a class="renkim-mobile-logo" href="./"><img :src="logo" width="1196" height="311" alt="Renkim homepage"></a>
        <button type="button" aria-label="Close menu" autofocus @click="dialog?.close()">
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="m5 5 14 14M5 19 19 5" stroke="currentColor" stroke-width="2" /></svg>
        </button>
      </div>
      <RenkimMenu v-if="mobile" mobile />
      <div class="renkim-mobile-actions">
        <a class="renkim-button renkim-button-green" :href="contactUrl">Contact</a>
        <a class="renkim-schedule" :href="contactUrl">Schedule A Call</a>
      </div>
    </dialog>
  </header>
</template>
