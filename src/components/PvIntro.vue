<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import By107Emblem from "./By107Emblem.vue";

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
    const p = Math.min(1, (performance.now() - start) / 300);
    counter.value = String(Math.round(p * 107)).padStart(3, "0");
    if (p < 1 && props.show) requestAnimationFrame(tickCount);
  };
  requestAnimationFrame(tickCount);

  timers.push(window.setTimeout(() => { phase.value = "slash"; }, 220));
  timers.push(window.setTimeout(() => { phase.value = "split"; }, 660));
  timers.push(window.setTimeout(() => finish(), 1020));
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

    <div class="pv-blade" aria-hidden="true" />

    <div class="pv-center">
      <div class="pv-emblem-wrap">
        <By107Emblem :size="56" />
      </div>
      <div class="pv-meta mono">INDEX // {{ counter }}</div>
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
  background: var(--cut-deep);
  transition: transform 0.36s var(--ease-cut);
}

.pv-top {
  top: 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.12);
}

.pv-bottom {
  bottom: 0;
  border-top: 1px solid rgba(255, 255, 255, 0.12);
}

.phase-split .pv-top { transform: translateY(-102%); }
.phase-split .pv-bottom { transform: translateY(102%); }

.pv-blade {
  position: absolute;
  top: 50%;
  left: -10%;
  width: 120%;
  height: 2px;
  background: var(--cut-primary);
  transform: translateY(-50%) scaleX(0);
  transform-origin: left center;
  transition: transform 0.28s var(--ease-snap), opacity 0.2s ease;
}

.phase-slash .pv-blade {
  transform: translateY(-50%) scaleX(1);
}

.phase-split .pv-blade {
  transform: translateY(-50%) scaleX(0);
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
  color: var(--cut-ink);
  transition: opacity 0.18s ease, transform 0.26s var(--ease-snap);
}

.pv-emblem-wrap {
  color: var(--cut-ink);
  transform: scale(0.86);
  transition: transform 0.32s var(--ease-overshoot);
}

.phase-slash .pv-emblem-wrap {
  transform: scale(1);
}

.phase-split .pv-center {
  opacity: 0;
  transform: scale(1.05);
}

.pv-meta {
  font-size: 11px;
  letter-spacing: 0.28em;
  color: var(--cut-pip);
}

.pv-word {
  font-size: clamp(3.8rem, 11vw, 7.6rem);
  font-weight: 800;
  line-height: 0.86;
  letter-spacing: 0.08em;
}

.pv-rule {
  width: 140px;
  height: 2px;
  background: var(--cut-primary);
  transform: scaleX(0.18);
  transition: transform 0.32s var(--ease-overshoot);
}

.phase-slash .pv-rule {
  transform: scaleX(1);
}

.pv-skip {
  position: absolute;
  right: 22px;
  bottom: 18px;
  font-size: 10px;
  letter-spacing: 0.2em;
  color: var(--cut-ink);
  opacity: 0.48;
}
</style>
