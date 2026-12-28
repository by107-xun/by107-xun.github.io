<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";

defineProps<{
  watermark: string;
  theme: "dark" | "light";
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
  <div class="tactical-bg" :class="`mode-${theme}`" aria-hidden="true">
    <div class="draft-grid" />
    <div class="halftone-corner" />

    <!-- P3R Luminous Aquatic Light Shards & Diagonal Glass Beams (Bright Mode) -->
    <div v-if="theme === 'light'" class="p3r-atmosphere">
      <div class="p3r-beam beam-a" />
      <div class="p3r-beam beam-b" />
      <div
        class="p3r-shard shard-1"
        :style="{ transform: `translate3d(${shift.x * 0.5}px, ${shift.y * 0.5}px, 0)` }"
      />
      <div
        class="p3r-shard shard-2"
        :style="{ transform: `translate3d(${shift.x * -0.4}px, ${shift.y * -0.4}px, 0)` }"
      />
      <div
        class="p3r-shard shard-3"
        :style="{ transform: `translate3d(${shift.x * 0.7}px, ${shift.y * 0.3}px, 0)` }"
      />
    </div>

    <!-- Signature Houndstooth (千鸟格) architectural vertical ribbon -->
    <svg class="houndstooth-rail" width="14" height="100%" preserveAspectRatio="none">
      <defs>
        <pattern id="bg-ht" width="12" height="12" patternUnits="userSpaceOnUse">
          <path d="M0 0h6v6H0zM6 6h6v6H6z" fill="currentColor" opacity="0.22" />
          <path d="M3 0l3 3-3 3H0V3zM9 6l3 3-3 3H6V9z" fill="currentColor" opacity="0.48" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#bg-ht)" />
    </svg>

    <div class="vertical-rail mono">
      {{ theme === "light" ? "BY107 // HOUR 25:00 · COBALT ARCHIVE" : "BY107 // PERSONAL ARCHIVE · 2026" }}
    </div>

    <div class="diag-slash-line" />

    <!-- Rotating drafting compass / P3R Dark-Hour clock arc -->
    <svg class="compass-ring" viewBox="0 0 420 420" fill="none">
      <circle cx="210" cy="210" r="196" stroke="currentColor" stroke-width="1" stroke-dasharray="4 10" />
      <circle cx="210" cy="210" r="142" stroke="currentColor" stroke-width="1" opacity="0.55" />
      <circle cx="210" cy="210" r="88" stroke="var(--crimson)" stroke-width="1.1" stroke-dasharray="14 22" opacity="0.5" />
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
  width: 44vw;
  height: 48vh;
  background-image: radial-gradient(var(--line-strong) 1.15px, transparent 1.15px);
  background-size: 12px 12px;
  mask-image: radial-gradient(ellipse 90% 85% at 100% 0%, #000 10%, transparent 72%);
  opacity: 0.6;
}

/* P3R Bright Mode Crystalline Glass Shards & Water Light Beams */
.p3r-atmosphere {
  position: absolute;
  inset: 0;
  overflow: hidden;
}

.p3r-beam {
  position: absolute;
  top: -20%;
  height: 150%;
  transform: rotate(18deg);
}

.beam-a {
  left: 34%;
  width: 18vw;
  background: linear-gradient(180deg, rgba(0, 216, 255, 0.14), rgba(0, 87, 255, 0.04), transparent);
}

.beam-b {
  right: 12%;
  width: 9vw;
  background: linear-gradient(180deg, rgba(0, 87, 255, 0.1), rgba(0, 216, 255, 0.08), transparent);
}

.p3r-shard {
  position: absolute;
  transition: transform 0.35s ease-out;
  will-change: transform;
}

.shard-1 {
  top: 12%;
  left: 26%;
  width: 240px;
  height: 160px;
  background: linear-gradient(135deg, rgba(0, 216, 255, 0.22), rgba(0, 87, 255, 0.05));
  clip-path: polygon(18% 0%, 100% 14%, 82% 100%, 0% 76%);
}

.shard-2 {
  bottom: 14%;
  right: 28%;
  width: 280px;
  height: 190px;
  background: linear-gradient(135deg, rgba(0, 87, 255, 0.16), rgba(0, 224, 255, 0.04));
  clip-path: polygon(0% 24%, 88% 0%, 100% 78%, 14% 100%);
}

.shard-3 {
  top: 56%;
  left: 8%;
  width: 120px;
  height: 120px;
  background: rgba(0, 216, 255, 0.18);
  clip-path: polygon(50% 0%, 100% 42%, 62% 100%, 0% 56%);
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
  opacity: 0.62;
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
  color: var(--line-strong);
  opacity: 0.55;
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
  opacity: 0.6;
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
