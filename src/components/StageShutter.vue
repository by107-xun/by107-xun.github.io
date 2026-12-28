<script setup lang="ts">
defineProps<{
  active: boolean;
  code: string;
  label: string;
}>();
</script>

<template>
  <div class="shutter-root" :class="{ active }" aria-hidden="true">
    <div class="blade blade-crimson" />
    <div class="blade blade-white" />
    <div class="blade blade-ink">
      <div class="blade-stamp">
        <span class="stamp-code mono">{{ code }}</span>
        <span class="stamp-label display">{{ label }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.shutter-root {
  position: fixed;
  inset: 0;
  z-index: 160;
  pointer-events: none;
  overflow: hidden;
}

.blade {
  position: absolute;
  top: -10%;
  left: -18%;
  width: 136%;
  height: 120%;
  transform: translate3d(-115%, 0, 0) skewX(-14deg);
  will-change: transform;
}

.blade-crimson {
  background: var(--crimson);
}

.blade-white {
  background: #f0efe9;
}

.blade-ink {
  background: #0d0e10;
  display: grid;
  place-items: center;
}

.blade-stamp {
  transform: skewX(14deg);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  color: #f0efe9;
}

.stamp-code {
  font-size: 12px;
  letter-spacing: 0.28em;
  color: var(--hazard);
}

.stamp-label {
  font-size: clamp(3rem, 9vw, 6.2rem);
  font-weight: 800;
  letter-spacing: 0.08em;
  line-height: 0.95;
}

.shutter-root.active .blade-crimson {
  animation: bladeSweep 0.48s var(--ease-cut) 0ms both;
}

.shutter-root.active .blade-white {
  animation: bladeSweep 0.48s var(--ease-cut) 36ms both;
}

.shutter-root.active .blade-ink {
  animation: bladeSweep 0.52s var(--ease-cut) 72ms both;
}

@keyframes bladeSweep {
  0% {
    transform: translate3d(-115%, 0, 0) skewX(-14deg);
  }
  42% {
    transform: translate3d(0%, 0, 0) skewX(-14deg);
  }
  58% {
    transform: translate3d(0%, 0, 0) skewX(-14deg);
  }
  100% {
    transform: translate3d(115%, 0, 0) skewX(-14deg);
  }
}
</style>
