<script setup lang="ts">
import { ref, useId } from 'vue'
import { renkimNavigation } from '../../config/renkimNavigation'

const props = defineProps<{ mobile?: boolean }>()
const active = ref<string | null>(null)
const prefix = useId()

function toggle(id: string) {
  active.value = active.value === id ? null : id
}

function leave(event: PointerEvent) {
  if (!props.mobile && event.pointerType === 'mouse' &&
    !(event.currentTarget as HTMLElement).contains(document.activeElement)) active.value = null
}

function dismiss(event: FocusEvent) {
  if (!props.mobile && !(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node)) active.value = null
}

function escape(event: KeyboardEvent) {
  if (!active.value) return
  event.stopPropagation()
  event.preventDefault()
  const container = event.currentTarget as HTMLElement
  container.querySelector<HTMLButtonElement>('button[aria-expanded="true"]')?.focus()
  active.value = null
}
</script>

<template>
  <nav class="renkim-menu" :aria-label="mobile ? 'Mobile navigation' : 'Primary navigation'" @keydown.esc="escape">
    <ul class="renkim-menu-list">
      <li v-for="item in renkimNavigation" :key="item.id" class="renkim-menu-item"
        @pointerenter="!mobile && $event.pointerType === 'mouse' && (active = item.id)"
        @pointerleave="leave" @focusout="dismiss">
        <div class="renkim-menu-trigger">
          <a v-if="item.href" :href="item.href">{{ item.label }}</a>
          <button type="button" :class="{ 'renkim-submenu-only': item.href }" :aria-label="item.href ? item.label + ' submenu' : undefined"
            :aria-expanded="active === item.id" :aria-controls="`${prefix}-${item.id}`" @click="toggle(item.id)">
            <span v-if="!item.href">{{ item.label }}</span><svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="m2 4 4 4 4-4" fill="none" stroke="currentColor" /></svg>
          </button>
        </div>
        <div v-show="active === item.id" :id="`${prefix}-${item.id}`" class="renkim-submenu" :class="{ 'renkim-submenu-wide': item.columns.length > 1 }">
          <div v-for="(column, index) in item.columns" :key="index" class="renkim-submenu-column">
            <div v-for="group in column" :key="group.label">
              <p>{{ group.label }}</p>
              <ul><li v-for="link in group.links" :key="link.href"><a :href="link.href">{{ link.label }}</a></li></ul>
            </div>
          </div>
        </div>
      </li>
    </ul>
  </nav>
</template>
