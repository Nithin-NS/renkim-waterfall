<script setup lang="ts">
const model = defineModel<'desktop' | 'tablet' | 'mobile'>({ required: true })
const sizes = [
  { name: 'Desktop', value: 'desktop' },
  { name: 'Tablet', value: 'tablet' },
  { name: 'Mobile', value: 'mobile' },
] as const
</script>

<template>
  <fieldset class="segmented">
    <legend>Canvas size</legend>
    <div class="segments">
      <label v-for="size in sizes" :key="size.value">
        <input v-model="model" type="radio" name="canvas-size" :value="size.value">
        <span>{{ size.name }}</span>
      </label>
    </div>
  </fieldset>
</template>
