<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";

const props = defineProps<{
  show: boolean;
}>();

const emit = defineEmits<{
  (e: "done"): void;
}>();

const phase = ref<"boot" | "slash" | "split">("boot");
const counter = ref("000");
const timers: number[] = [];

function finish() {
  for (const t of timers) window.clearTimeout(t);
  timers.length = 0;
  emit("done");
}

function runSequence() {
  phase.value = "boot";
  counter.value = "000";
  const start = performance.now();
  const tickCount = () => {
    const p = Math.min(1, (performance.now() - start) / 420);
    const val = Math.round(p * 107);
    counter.value = String(val).padStart(3, "0");
    if (p < 1 && props.show) requestAnimationFrame(tickCount);
  };
  requestAnimationFrame(tickCount);

  timers.push(window.setTimeout(() => { phase.value = "slash"; }, 340));
  timers.push(window.setTimeout(() => { phase.value = "split"; }, 880));
  timers.push(window.setTimeout(() => finish(), 1320));
}

onMounted(() => {
  if (props.show) runSequence();
});

onBeforeUnmount(() => {
  for (const t of timers) window.clearTimeout(t);
});
</script>

<template>
  <div
    v-if="show"
    class="pv-intro"
    :class="`phase-${phase}`"
    role="presentation"
    title="点击跳过"
    @click="finish"
  >
    <div class="pv-half pv-top" />
    <div class="pv-half pv-bottom" />

    <div class="pv-slash-ribbon" aria-hidden="true" />

    <div class="pv-center">
      <div class="pv-meta mono">
        <span>TERM // {{ counter }}</span>
        <span class="pv-pip" />
        <span>CONNECT</span>
      </div>
      <div class="pv-word display">BY107</div>
      <div class="pv-rule" />
    </div>

    <span class="pv-skip mono">CLICK TO SKIP</span>
  </div>
</template>

<style scoped>
.pv-intro {
  position: fixed;
  inset: 0;
  z-index: 200;
  cursor: pointer;
  overflow: hidden;
  user-select: none;
}

.pv-half {
  position: absolute;
  left: 0;
  right: 0;
  height: 50.5%;
  background: #0d0e10;
  transition: transform 0.44s var(--ease-cut);
}

.pv-top {
  top: 0;
  border-bottom: 1px solid rgba(240, 239, 233, 0.14);
}

.pv-bottom {
  bottom: 0;
  border-top: 1px solid rgba(240, 239, 233, 0.14);
}

.phase-split .pv-top {
  transform: translateY(-102%);
}

.phase-split .pv-bottom {
  transform: translateY(102%);
}

.pv-slash-ribbon {
  position: absolute;
  top: 50%;
  left: -15%;
  width: 130%;
  height: 112px;
  background: var(--crimson);
  transform: translateY(-50%) skewY(-6deg) scaleX(0);
  transform-origin: left center;
  transition:
    transform 0.36s var(--ease-snap),
    opacity 0.28s ease;
}

.phase-slash .pv-slash-ribbon {
  transform: translateY(-50%) skewY(-6deg) scaleX(1);
}

.phase-split .pv-slash-ribbon {
  transform: translateY(-50%) skewY(-6deg) scaleX(0);
  transform-origin: right center;
  opacity: 0;
}

.pv-center {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: #f0efe9;
  transition: opacity 0.24s ease, transform 0.32s var(--ease-snap);
}

.phase-split .pv-center {
  opacity: 0;
  transform: scale(1.06);
}

.pv-meta {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 11px;
  letter-spacing: 0.24em;
  color: rgba(240, 239, 233, 0.72);
}

.pv-pip {
  width: 6px;
  height: 6px;
  background: var(--hazard);
}

.pv-word {
  font-size: clamp(4.2rem, 13vw, 8.8rem);
  font-weight: 800;
  line-height: 0.88;
  letter-spacing: 0.06em;
  transform: skewX(-8deg);
  text-shadow: 4px 4px 0 rgba(0, 0, 0, 0.35);
}

.pv-rule {
  width: 180px;
  height: 2px;
  background: #f0efe9;
  transform: scaleX(0.2);
  transition: transform 0.4s var(--ease-snap);
}

.phase-slash .pv-rule {
  transform: scaleX(1);
}

.pv-skip {
  position: absolute;
  right: 24px;
  bottom: 20px;
  font-size: 10.5px;
  letter-spacing: 0.2em;
  color: rgba(240, 239, 233, 0.45);
  transition: opacity 0.2s ease;
}

.phase-split .pv-skip {
  opacity: 0;
}
</style>
