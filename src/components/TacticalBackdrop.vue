<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";

defineProps<{
  watermark: string;
}>();

const shift = ref({ x: 0, y: 0 });

function onMove(e: PointerEvent) {
  const nx = e.clientX / Math.max(1, window.innerWidth) - 0.5;
  const ny = e.clientY / Math.max(1, window.innerHeight) - 0.5;
  shift.value = { x: nx * -28, y: ny * -18 };
}

onMounted(() => window.addEventListener("pointermove", onMove, { passive: true }));
onBeforeUnmount(() => window.removeEventListener("pointermove", onMove));
</script>

<template>
  <div class="tactical-bg" aria-hidden="true">
    <div class="draft-grid" />
    <div class="halftone-corner" />

    <!-- Signature Houndstooth (千鸟格) architectural vertical ribbon -->
    <svg class="houndstooth-rail" width="18" height="100%" preserveAspectRatio="none">
      <defs>
        <pattern id="bg-ht" width="12" height="12" patternUnits="userSpaceOnUse">
          <path d="M0 0h6v6H0zM6 6h6v6H6z" fill="currentColor" opacity="0.22" />
          <path d="M3 0l3 3-3 3H0V3zM9 6l3 3-3 3H6V9z" fill="currentColor" opacity="0.45" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#bg-ht)" />
    </svg>

    <div class="vertical-rail mono">BY107 // PERSONAL ARCHIVE · 2026</div>

    <div class="diag-slash-line" />

    <!-- Subtle rotating Arknights drafting compass ring -->
    <svg class="compass-ring" viewBox="0 0 420 420" fill="none">
      <circle cx="210" cy="210" r="196" stroke="currentColor" stroke-width="1" stroke-dasharray="4 10" />
      <circle cx="210" cy="210" r="142" stroke="currentColor" stroke-width="1" opacity="0.55" />
      <circle cx="210" cy="210" r="88" stroke="var(--crimson)" stroke-width="0.9" stroke-dasharray="14 22" opacity="0.4" />
      <path d="M210 4v26M210 390v26M4 210h26M390 210h26" stroke="currentColor" stroke-width="1" />
    </svg>

    <div
      class="bg-watermark display"
      :style="{ transform: `translate3d(${shift.x}px, ${shift.y}px, 0) skewX(-8deg)` }"
    >
      {{ watermark }}
    </div>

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
  background-size: 52px 52px;
}

.halftone-corner {
  position: absolute;
  top: 52px;
  right: 0;
  width: 42vw;
  height: 46vh;
  background-image: radial-gradient(var(--line) 1.15px, transparent 1.15px);
  background-size: 12px 12px;
  mask-image: radial-gradient(ellipse 90% 85% at 100% 0%, #000 10%, transparent 72%);
  opacity: 0.7;
}

.houndstooth-rail {
  position: absolute;
  top: 52px;
  bottom: 28px;
  left: 0;
  width: 12px;
  color: var(--ink-dim);
  opacity: 0.45;
  border-right: 1px solid var(--line);
}

.vertical-rail {
  position: absolute;
  left: 20px;
  top: 110px;
  writing-mode: vertical-rl;
  font-size: 9.5px;
  letter-spacing: 0.28em;
  color: var(--ink-dim);
  opacity: 0.52;
}

.diag-slash-line {
  position: absolute;
  top: -18%;
  right: 22%;
  width: 1px;
  height: 150%;
  background: var(--line);
  transform: rotate(14deg);
}

.compass-ring {
  position: absolute;
  left: -130px;
  bottom: -120px;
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
  right: 3vw;
  bottom: -2vh;
  font-size: clamp(11rem, 26vw, 24rem);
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

.c-tl { top: 62px; left: 22px; }
.c-tr { top: 62px; right: 16px; }
.c-bl { bottom: 38px; left: 22px; }
.c-br { bottom: 38px; right: 16px; }

@media (max-width: 760px) {
  .vertical-rail,
  .houndstooth-rail {
    display: none;
  }
}
</style>
