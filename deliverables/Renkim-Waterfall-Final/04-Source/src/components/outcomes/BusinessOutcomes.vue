<script setup lang="ts">
import { useTemplateRef } from 'vue'
import { outcomes } from '../../config/outcomes'
import InterfaceIcon from '../ui/InterfaceIcon.vue'

const list = useTemplateRef('list')
let items: NodeListOf<HTMLLIElement> | undefined
function emphasize(values: ReadonlyArray<{ value: number }>) {
  items ??= list.value?.querySelectorAll('li')
  items?.forEach((item, index) => {
    const value = (values[index]?.value ?? 0).toFixed(3)
    if (item.style.getPropertyValue('--outcome-emphasis') !== value) {
      item.style.setProperty('--outcome-emphasis', value)
    }
  })
}
defineExpose({ emphasize })
</script>

<template>
  <ul ref="list" class="outcomes-list" aria-label="Business outcomes">
    <li v-for="outcome in outcomes" :key="outcome.icon">
      <InterfaceIcon :name="outcome.icon" />
      {{ outcome.label }}
    </li>
  </ul>
</template>
