<script setup lang="ts">
defineProps<{
  size?: number;
}>();
</script>

<template>
  <!-- Original BY-107 Geometric Cat-Crest Tactical Seal -->
  <svg
    :width="size ?? 56"
    :height="size ?? 56"
    viewBox="0 0 80 80"
    fill="none"
    class="by107-emblem"
    aria-hidden="true"
  >
    <polygon
      points="40,3 77,40 40,77 3,40"
      stroke="currentColor"
      stroke-width="1.6"
    />
    <polygon
      points="40,10 70,40 40,70 10,40"
      stroke="currentColor"
      stroke-width="0.9"
      stroke-dasharray="3 3"
      opacity="0.55"
    />
    <!-- Stylized geometric black-cat silhouette crest -->
    <path
      d="M27 46 L27 32 L34 38 L46 38 L53 32 L53 46 C53 53 47 57 40 57 C33 57 27 53 27 46 Z"
      fill="currentColor"
    />
    <!-- Eyes & crimson nose pip -->
    <rect x="33" y="44" width="3.5" height="3.5" fill="var(--bg)" />
    <rect x="43.5" y="44" width="3.5" height="3.5" fill="var(--bg)" />
    <polygon points="40,48 42,50 40,52 38,50" fill="var(--crimson)" />
    <!-- Registration ticks -->
    <path d="M40 0v6M40 74v6M0 40h6M74 40h6" stroke="var(--crimson)" stroke-width="1.5" />
  </svg>
</template>

<style scoped>
.by107-emblem {
  display: block;
  flex: none;
}
</style>
