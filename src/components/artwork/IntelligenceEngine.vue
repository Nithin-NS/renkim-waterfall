<script setup lang="ts">
defineProps<{ mobile?: boolean }>()

const blades = [
  { angle: 0, fill: 'var(--a-sky)', edge: 'var(--a-brand)' },
  { angle: 120, fill: 'var(--a-mid)', edge: 'var(--a-edge)' },
  { angle: 240, fill: 'var(--a-brand)', edge: 'var(--a-edge)' },
]
</script>

<template>
  <g id="intelligence-engine">
    <defs>
      <linearGradient id="engine-enamel" x1="0" x2="1" y1="1" y2="0" gradientUnits="objectBoundingBox">
        <stop stop-color="var(--a-dark)" /><stop offset=".68" stop-color="var(--a-deep)" /><stop offset="1" stop-color="var(--a-edge)" />
      </linearGradient>
    </defs>
    <path d="M24 10H307L338 38V132L307 163H24L0 138V36Z" fill="var(--a-rail)" opacity=".5" />
    <path d="M24 7H307L338 35V126L307 157H24L0 132V33Z" fill="var(--a-deep)" />
    <path d="M0 117 24 142H307L338 111V126L307 157H24L0 132Z" fill="var(--a-edge)" />
    <path d="M24 0H307L338 28V116L307 146H24L0 121V26Z" fill="url(#engine-enamel)" stroke="var(--a-edge)" />
    <path d="M8 29 28 7H304L330 31 M8 118l20 20h276l26-25" fill="none" stroke="var(--a-mid)" opacity=".66" />
    <path id="engine-inlet" :d="mobile ? 'M174 0V11H76V23' : 'M0 59H16Q22 59 26 66H33'" fill="none" stroke="var(--a-sky)" stroke-width="1.6" />
    <path d="M143 28v87" fill="none" stroke="var(--a-mid)" opacity=".7" />
    <g id="engine-orbits" transform="translate(76 71)">
      <circle r="54" fill="var(--a-edge)" />
      <circle r="50" fill="var(--a-dark)" />
      <path v-for="blade in blades" :id="`engine-blade-${blade.angle}`" :key="blade.angle" :transform="`rotate(${blade.angle})`"
        d="M-44 5C-48-15-35-36-15-43 1-48 17-44 30-33L21-25C11-34-4-35-17-29-30-23-40-11-44 5Z" :fill="blade.fill" :stroke="blade.edge" stroke-width="1" />
      <g id="engine-packet" stroke-linejoin="round">
        <path d="M-19-3 0-12 19-3V4L0 13-19 4Z" fill="var(--a-mid)" stroke="var(--a-sky)" />
        <path d="M-19-3 0-12 19-3 0 6Z" fill="var(--a-surface)" stroke="var(--a-sky)" />
        <path d="m-8-3 8-4 8 4" fill="none" stroke="var(--a-brand)" stroke-width="1.5" stroke-linecap="round" />
      </g>
    </g>
    <text x="160" y="41" fill="var(--a-pale)" font-size="17" font-weight="600">Renkim</text>
    <text x="160" y="70" fill="var(--a-surface)" font-size="24" font-weight="650">Omnichannel</text>
    <text x="160" y="96" fill="var(--a-surface)" font-size="24" font-weight="650">Waterfall</text>
    <text x="160" y="119" fill="var(--a-pale)" font-size="14">Intelligent routing</text>
    <g id="engine-output-ports" fill="none" stroke-width="2" stroke-linejoin="round">
      <path d="M75 125v7l-7 7v16" stroke="var(--a-sky)" />
      <path d="M169 140v15m101-15v15" stroke="var(--a-line)" />
    </g>
  </g>
</template>
