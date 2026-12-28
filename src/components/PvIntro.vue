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

  timers.push(window.setTimeout(() => { phase.value = "slash"; }, 230));
  timers.push(window.setTimeout(() => { phase.value = "split"; }, 690));
  timers.push(window.setTimeout(() => finish(), 1060));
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
    <div class="pv-half pv-top">
      <div class="pv-halftone" />
    </div>
    <div class="pv-half pv-bottom">
      <div class="pv-hazard-tape" />
    </div>

    <div class="pv-slash-white" aria-hidden="true" />
    <div class="pv-slash-ribbon" aria-hidden="true" />

    <div class="pv-center">
      <div class="pv-emblem-wrap">
        <By107Emblem :size="64" />
      </div>
      <div class="pv-meta mono">
        <span>TERM // {{ counter }}</span>
        <span class="pv-pip" />
        <span>SYNC</span>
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
  background: var(--cut-deep);
  transition: transform 0.44s var(--ease-cut);
  overflow: hidden;
}

.pv-top {
  top: 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.16);
}

.pv-bottom {
  bottom: 0;
  border-top: 1px solid rgba(255, 255, 255, 0.16);
}

.pv-halftone {
  position: absolute;
  inset: 0;
  background-image: radial-gradient(rgba(255, 255, 255, 0.14) 1px, transparent 1px);
  background-size: 14px 14px;
  opacity: 0.48;
}

.pv-hazard-tape {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 6px;
  background: repeating-linear-gradient(
    -45deg,
    var(--cut-pip),
    var(--cut-pip) 10px,
    transparent 10px,
    transparent 20px
  );
  opacity: 0.78;
}

.phase-split .pv-top { transform: translateY(-102%); }
.phase-split .pv-bottom { transform: translateY(102%); }

.pv-slash-white,
.pv-slash-ribbon {
  position: absolute;
  top: 50%;
  left: -15%;
  width: 130%;
  transform: translateY(-50%) skewY(-6deg) scaleX(0);
  transform-origin: left center;
}

.pv-slash-white {
  height: 142px;
  background: var(--cut-secondary);
  opacity: 0.92;
  transition: transform 0.34s var(--ease-snap), opacity 0.24s ease;
}

.pv-slash-ribbon {
  height: 116px;
  background: var(--cut-primary);
  transition: transform 0.36s var(--ease-snap) 45ms, opacity 0.24s ease;
}

.phase-slash .pv-slash-white,
.phase-slash .pv-slash-ribbon {
  transform: translateY(-50%) skewY(-6deg) scaleX(1);
}

.phase-split .pv-slash-white,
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
  color: var(--cut-ink);
  transition: opacity 0.22s ease, transform 0.3s var(--ease-snap);
}

.pv-emblem-wrap {
  color: var(--cut-ink);
  transform: scale(0.85) rotate(-15deg);
  transition: transform 0.42s var(--ease-snap);
}

.phase-slash .pv-emblem-wrap {
  transform: scale(1) rotate(0deg);
}

.phase-split .pv-center {
  opacity: 0;
  transform: scale(1.08);
}

.pv-meta {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 11px;
  letter-spacing: 0.26em;
  opacity: 0.85;
}

.pv-pip {
  width: 6px;
  height: 6px;
  background: var(--cut-pip);
}

.pv-word {
  font-size: clamp(4.2rem, 13vw, 8.8rem);
  font-weight: 800;
  line-height: 0.86;
  letter-spacing: 0.06em;
  transform: skewX(-8deg);
  text-shadow: 5px 5px 0 rgba(0, 0, 0, 0.32);
}

.pv-rule {
  width: 196px;
  height: 2px;
  background: var(--cut-ink);
  transform: scaleX(0.18);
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
  color: var(--cut-ink);
  opacity: 0.52;
  transition: opacity 0.2s ease;
}

.phase-split .pv-skip {
  opacity: 0;
}
</style>
