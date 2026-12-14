<script setup lang="ts">
defineProps<{ motion?: boolean }>()
</script>

<template>
  <g id="reporting-dashboard">
    <path d="M11 0h249l12 12v81l-11 11H11L0 93V11Z" fill="var(--a-rail)" />
    <path d="M11 0h249l12 12v77l-11 11H11L0 89V11Z" fill="var(--a-surface)" stroke="var(--a-line)" />
    <path d="M11 0h249l12 12v22H0V11Z" fill="var(--a-ice)" />
    <path d="M0 34h272M104 45v43" stroke="var(--a-line)" />
    <path d="M68 0h10" stroke="var(--a-brand)" stroke-width="3" />
    <path d="M131 0h10m58 0h10" stroke="var(--a-mid)" stroke-width="2" />
    <g v-if="motion" id="motion-report-highlight" opacity="0" aria-hidden="true">
      <path d="M11 0h249l12 12v22H0V11Z" fill="var(--a-pale)" />
    </g>
    <text x="15" y="23" fill="var(--a-ink)" font-size="17.5" font-weight="650">Reporting &amp; visibility</text>
    <g id="reporting-event-ledger" fill="none" stroke-linecap="round">
      <path d="M17 51h62" stroke="var(--a-brand)" stroke-width="1.6" />
      <path d="M17 65h63m-63 14h63" stroke="var(--a-mid)" stroke-dasharray="2 4" />
      <circle cx="20" cy="51" r="2.5" fill="var(--a-brand)" />
      <circle cx="20" cy="65" r="2.5" fill="var(--a-surface)" stroke="var(--a-mid)" />
      <circle cx="20" cy="79" r="2.5" fill="var(--a-surface)" stroke="var(--a-mid)" />
      <g id="reporting-confirmation" transform="translate(82 51)">
        <circle r="7" fill="var(--a-brand)" />
        <path d="m-3 0 2 2 4-4" stroke="var(--a-surface)" stroke-width="1.4" />
      </g>
      <g v-if="motion" id="motion-ledger" opacity="0" aria-hidden="true">
        <path d="M17 0h64" stroke="var(--a-brand)" stroke-width="1.6" />
        <circle cx="20" r="2.5" fill="var(--a-brand)" />
        <circle cx="82" r="7" fill="var(--a-brand)" />
        <path d="m79 0 2 2 4-4" stroke="var(--a-surface)" stroke-width="1.4" />
      </g>
    </g>
    <text x="116" y="60" fill="var(--a-ink)" font-size="15" font-weight="650">Delivery activity</text>
    <text x="116" y="81" fill="var(--a-muted)" font-size="13">Across selected channels</text>
  </g>
</template>
