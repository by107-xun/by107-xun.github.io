<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";

defineProps<{
  watermark: string;
}>();

const shift = ref({ x: 0, y: 0 });

function onMove(e: PointerEvent) {
  const nx = e.clientX / Math.max(1, window.innerWidth) - 0.5;
  const ny = e.clientY / Math.max(1, window.innerHeight) - 0.5;
  shift.value = { x: nx * -26, y: ny * -16 };
}

onMounted(() => window.addEventListener("pointermove", onMove, { passive: true }));
onBeforeUnmount(() => window.removeEventListener("pointermove", onMove));
</script>

<template>
  <div class="tactical-bg" aria-hidden="true">
    <div class="draft-grid" />
    <div class="diag-accent" />

    <!-- Subtle rotating Arknights drafting compass ring -->
    <svg class="compass-ring" viewBox="0 0 420 420" fill="none">
      <circle cx="210" cy="210" r="196" stroke="currentColor" stroke-width="1" stroke-dasharray="4 10" />
      <circle cx="210" cy="210" r="142" stroke="currentColor" stroke-width="1" opacity="0.55" />
      <path d="M210 4v26M210 390v26M4 210h26M390 210h26" stroke="currentColor" stroke-width="1" />
    </svg>

    <div
      class="bg-watermark display"
      :style="{ transform: `translate3d(${shift.x}px, ${shift.y}px, 0) skewX(-8deg)` }"
    >
      {{ watermark }}
    </div>

    <!-- Architectural viewport corner crosshairs -->
    <span class="cross c-tl">+</span>
    <span class="cross c-tr">+</span>
    <span class="cross c-bl">+</span>
    <span class="cross c-br">+</span>
  </div>
</template>

<style scoped>
.tactical-bg {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  overflow: hidden;
}

.draft-grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(to right, var(--grid-color) 1px, transparent 1px),
    linear-gradient(to bottom, var(--grid-color) 1px, transparent 1px);
  background-size: 56px 56px;
}

.diag-accent {
  position: absolute;
  top: -18%;
  right: 14%;
  width: 1px;
  height: 150%;
  background: var(--line);
  transform: rotate(14deg);
}

.compass-ring {
  position: absolute;
  left: -130px;
  bottom: -130px;
  width: 420px;
  height: 420px;
  color: var(--line);
  animation: slowSpin 72s linear infinite;
}

@keyframes slowSpin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.bg-watermark {
  position: absolute;
  right: 4vw;
  bottom: -2vh;
  font-size: clamp(10rem, 26vw, 24rem);
  font-weight: 800;
  line-height: 0.8;
  color: var(--watermark);
  user-select: none;
  transition: transform 0.35s ease-out;
  will-change: transform;
}

.cross {
  position: absolute;
  font-family: var(--font-mono);
  font-size: 13px;
  color: var(--ink-dim);
  opacity: 0.55;
}

.c-tl { top: 64px; left: 16px; }
.c-tr { top: 64px; right: 16px; }
.c-bl { bottom: 38px; left: 16px; }
.c-br { bottom: 38px; right: 16px; }
</style>
