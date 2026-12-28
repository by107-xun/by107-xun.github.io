<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import type { ThemeMode } from "./HudChrome.vue";

defineProps<{
  watermark: string;
  theme: ThemeMode;
}>();

const shift = ref({ x: 0, y: 0 });

function onMove(e: PointerEvent) {
  const nx = e.clientX / Math.max(1, window.innerWidth) - 0.5;
  const ny = e.clientY / Math.max(1, window.innerHeight) - 0.5;
  shift.value = { x: nx * -24, y: ny * -16 };
}

onMounted(() => window.addEventListener("pointermove", onMove, { passive: true }));
onBeforeUnmount(() => window.removeEventListener("pointermove", onMove));
</script>

<template>
  <div class="arch-bg" :class="`mode-${theme}`" aria-hidden="true">
    <!-- Subtle architectural grid -->
    <div class="arch-grid" />

    <!-- Soft ambient light veil (quiet depth, zero harsh glare) -->
    <div
      class="ambient-veil"
      :style="{ transform: `translate3d(${shift.x * 0.5}px, ${shift.y * 0.4}px, 0)` }"
    />

    <!-- BY107 original signature: slim left-edge houndstooth (千鸟格) tailor ribbon -->
    <svg class="houndstooth-edge" width="10" height="100%" preserveAspectRatio="none">
      <defs>
        <pattern id="by107-ht-edge" width="10" height="10" patternUnits="userSpaceOnUse">
          <path d="M0 0h5v5H0zM5 5h5v5H5z" fill="currentColor" opacity="0.18" />
          <path d="M2.5 0L5 2.5 2.5 5H0V2.5zM7.5 5L10 7.5 7.5 10H5V7.5z" fill="currentColor" opacity="0.42" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#by107-ht-edge)" />
    </svg>

    <!-- Single crisp oblique drafting line -->
    <div class="oblique-hairline" />

    <!-- Delicate corner orbital arc (quiet spatial motion anchor) -->
    <svg
      class="corner-arc"
      viewBox="0 0 440 440"
      fill="none"
      :style="{ transform: `translate3d(${shift.x * 0.35}px, ${shift.y * 0.35}px, 0)` }"
    >
      <circle cx="220" cy="220" r="204" stroke="currentColor" stroke-width="1" stroke-dasharray="3 11" />
      <circle cx="220" cy="220" r="142" stroke="currentColor" stroke-width="0.9" opacity="0.55" />
    </svg>

    <!-- Whisper-subtle architectural watermark -->
    <div
      class="bg-watermark display"
      :style="{ transform: `translate3d(${shift.x}px, ${shift.y}px, 0)` }"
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
.arch-bg {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  overflow: hidden;
}

.arch-grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(to right, var(--grid-color) 1px, transparent 1px),
    linear-gradient(to bottom, var(--grid-color) 1px, transparent 1px);
  background-size: 64px 64px;
}

.ambient-veil {
  position: absolute;
  top: -18vh;
  right: -8vw;
  width: 62vw;
  height: 70vh;
  border-radius: 50%;
  background: radial-gradient(circle, var(--accent-soft) 0%, transparent 68%);
  transition: transform 0.45s ease-out;
}

.houndstooth-edge {
  position: absolute;
  top: 52px;
  bottom: 26px;
  left: 0;
  width: 10px;
  color: var(--ink-dim);
  opacity: 0.4;
  border-right: 1px solid var(--line);
}

.oblique-hairline {
  position: absolute;
  top: -15%;
  right: 24%;
  width: 1px;
  height: 140%;
  background: var(--line);
  transform: rotate(14deg);
}

.corner-arc {
  position: absolute;
  left: -150px;
  bottom: -150px;
  width: 440px;
  height: 440px;
  color: var(--line-strong);
  opacity: 0.45;
  transition: transform 0.35s ease-out;
}

.bg-watermark {
  position: absolute;
  right: 2vw;
  bottom: -3vh;
  font-size: clamp(10rem, 24vw, 22rem);
  font-weight: 800;
  line-height: 0.78;
  letter-spacing: -0.02em;
  color: var(--watermark);
  user-select: none;
  transition: transform 0.38s ease-out;
}

.cross {
  position: absolute;
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--ink-dim);
  opacity: 0.45;
}

.c-tl { top: 64px; left: 22px; }
.c-tr { top: 64px; right: 18px; }
.c-bl { bottom: 38px; left: 22px; }
.c-br { bottom: 38px; right: 18px; }

@media (max-width: 760px) {
  .houndstooth-edge {
    display: none;
  }
}
</style>
