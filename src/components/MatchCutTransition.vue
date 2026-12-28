<script setup lang="ts">
import By107Emblem from "./By107Emblem.vue";
import type { StageId } from "./HudChrome.vue";

export type MorphKind = "aperture" | "diamond" | "folio" | "iris" | "slice";

defineProps<{
  active: boolean;
  kind: MorphKind;
  originX: number;
  originY: number;
  code: string;
  label: string;
  targetStage: StageId;
}>();
</script>

<template>
  <div
    class="cut-root"
    :class="[`kind-${kind}`, { active }]"
    :style="{ '--ox': `${originX}%`, '--oy': `${originY}%` }"
    aria-hidden="true"
  >
    <!-- 1. HORIZONTAL APERTURE WIPE (01 碎碎念) -->
    <template v-if="kind === 'aperture'">
      <div class="mc-layer ap-accent" />
      <div class="mc-layer ap-deep" />
      <div class="cut-stamp">
        <span class="cut-code mono">{{ code }}</span>
        <span class="cut-title display">{{ label }}</span>
        <span class="cut-bar" />
      </div>
    </template>

    <!-- 2. OPTICAL DIAMOND SHUTTER (02 作品 — expands from pointer, folds cleanly into rail) -->
    <template v-else-if="kind === 'diamond'">
      <div class="mc-layer dm-accent" />
      <div class="mc-layer dm-paper" />
      <div class="mc-layer dm-deep">
        <div class="dm-reticle">
          <span class="dm-box outer" />
          <span class="dm-box inner" />
        </div>
      </div>
      <div class="cut-stamp">
        <span class="cut-code mono">{{ code }}</span>
        <span class="cut-title display">{{ label }}</span>
      </div>
    </template>

    <!-- 3. EDITORIAL 5-COLUMN FOLIO WIPE (03 随笔) -->
    <template v-else-if="kind === 'folio'">
      <div class="folio-grid">
        <div v-for="i in 5" :key="i" class="folio-col" :style="{ '--ci': i - 1 }" />
      </div>
      <div class="cut-stamp">
        <span class="cut-code mono">{{ code }}</span>
        <span class="cut-title display">{{ label }}</span>
      </div>
    </template>

    <!-- 4. CONCENTRIC IRIS APERTURE (04 此刻 — opens straight onto vinyl platter) -->
    <template v-else-if="kind === 'iris'">
      <div class="mc-layer ir-accent" />
      <div class="mc-layer ir-deep" />
      <svg class="ir-rings" viewBox="0 0 360 360" fill="none">
        <circle cx="180" cy="180" r="160" stroke="var(--cut-primary)" stroke-width="1.6" stroke-dasharray="18 10" />
        <circle cx="180" cy="180" r="112" stroke="var(--cut-ink)" stroke-width="1" opacity="0.45" />
      </svg>
      <div class="cut-stamp">
        <By107Emblem :size="44" class="cut-emblem" />
        <span class="cut-code mono">{{ code }}</span>
        <span class="cut-title display">{{ label }}</span>
      </div>
    </template>

    <!-- 5. CLEAN DIAGONAL BLADE RETURN (00 主屏) -->
    <template v-else>
      <div class="sl-slab sl-1" />
      <div class="sl-slab sl-2" />
      <div class="sl-slab sl-3" />
      <div class="cut-stamp">
        <By107Emblem :size="46" class="cut-emblem" />
        <span class="cut-code mono">{{ code }}</span>
        <span class="cut-title display">{{ label }}</span>
      </div>
    </template>
  </div>
</template>

<style scoped>
.cut-root {
  position: fixed;
  inset: 0;
  z-index: 165;
  pointer-events: none;
  overflow: hidden;
  visibility: hidden;
}

.cut-root.active {
  visibility: visible;
}

.mc-layer {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  will-change: clip-path, transform;
}

.cut-stamp {
  position: absolute;
  inset: 0;
  z-index: 6;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: var(--cut-ink);
  opacity: 0;
}

.cut-root.active .cut-stamp {
  animation: stampClean 0.5s var(--ease-snap) both;
}

@keyframes stampClean {
  0% { opacity: 0; transform: scale(0.9) translateY(8px); }
  28% { opacity: 1; transform: scale(1.02) translateY(0); }
  66% { opacity: 1; transform: scale(1) translateY(0); }
  100% { opacity: 0; transform: scale(1.06) translateY(-8px); }
}

.cut-emblem {
  color: var(--cut-ink);
}

.cut-code {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.28em;
  color: var(--cut-pip);
}

.cut-title {
  font-size: clamp(3rem, 8.5vw, 6.2rem);
  font-weight: 800;
  line-height: 0.88;
  letter-spacing: 0.08em;
}

.cut-bar {
  width: 140px;
  height: 2px;
  background: var(--cut-primary);
}

/* 1. HORIZONTAL APERTURE */
.ap-accent { background: var(--cut-primary); }
.ap-deep { background: var(--cut-deep); }

.cut-root.active .ap-accent { animation: apAccent 0.5s var(--ease-cut) both; }
.cut-root.active .ap-deep { animation: apDeep 0.52s var(--ease-cut) 32ms both; }

@keyframes apAccent {
  0% { clip-path: inset(49% 100% 49% 0); }
  28% { clip-path: inset(48.5% 0 48.5% 0); }
  48% { clip-path: inset(0 0 0 0); }
  64% { clip-path: inset(0 0 0 0); }
  100% { clip-path: inset(0 100% 0 0); }
}

@keyframes apDeep {
  0% { clip-path: inset(50% 0 50% 0); }
  46% { clip-path: inset(0 0 0 0); }
  64% { clip-path: inset(0 0 0 0); }
  100% { clip-path: inset(0 100% 0 0); }
}

/* 2. OPTICAL DIAMOND SHUTTER */
.dm-accent { background: var(--cut-primary); }
.dm-paper { background: var(--cut-secondary); }
.dm-deep { background: var(--cut-deep); }

.cut-root.active .dm-accent { animation: dmMorph 0.5s var(--ease-cut) 0ms both; }
.cut-root.active .dm-paper { animation: dmMorph 0.5s var(--ease-cut) 26ms both; }
.cut-root.active .dm-deep { animation: dmMorph 0.54s var(--ease-cut) 52ms both; }

@keyframes dmMorph {
  0% { clip-path: polygon(var(--ox) var(--oy), var(--ox) var(--oy), var(--ox) var(--oy), var(--ox) var(--oy)); }
  44% { clip-path: polygon(50% -72%, 172% 50%, 50% 172%, -72% 50%); }
  60% { clip-path: polygon(50% -72%, 172% 50%, 50% 172%, -72% 50%); }
  100% { clip-path: polygon(18% 54%, 18% 54%, 18% 54%, 18% 54%); }
}

.dm-reticle {
  position: relative;
  display: grid;
  place-items: center;
}

.dm-box {
  position: absolute;
  transform: rotate(45deg);
}

.dm-box.outer {
  width: 220px;
  height: 220px;
  border: 1.5px solid var(--cut-primary);
  animation: dmSpin 0.54s var(--ease-snap) both;
}

.dm-box.inner {
  width: 164px;
  height: 164px;
  border: 1px dashed var(--cut-pip);
  animation: dmSpinRev 0.54s var(--ease-snap) both;
}

@keyframes dmSpin {
  0% { transform: rotate(0deg) scale(0.4); opacity: 0; }
  45% { transform: rotate(45deg) scale(1); opacity: 1; }
  100% { transform: rotate(90deg) scale(0.35); opacity: 0; }
}

@keyframes dmSpinRev {
  0% { transform: rotate(90deg) scale(1.3); opacity: 0; }
  45% { transform: rotate(45deg) scale(1); opacity: 0.85; }
  100% { transform: rotate(0deg) scale(0.35); opacity: 0; }
}

/* 3. EDITORIAL FOLIO COLUMNS */
.folio-grid {
  position: absolute;
  inset: 0;
  display: grid;
  grid-template-columns: repeat(5, 1fr);
}

.folio-col {
  background: var(--cut-deep);
  border-right: 1px solid rgba(255, 255, 255, 0.08);
  transform: scaleY(0);
}

.folio-col:nth-child(3) {
  background: var(--cut-primary);
}

.cut-root.active .folio-col {
  animation: folioPass 0.5s var(--ease-cut) calc(var(--ci) * 26ms) both;
}

@keyframes folioPass {
  0% { transform: scaleY(0); transform-origin: top center; }
  42% { transform: scaleY(1); transform-origin: top center; }
  58% { transform: scaleY(1); transform-origin: bottom center; }
  100% { transform: scaleY(0); transform-origin: bottom center; }
}

/* 4. CONCENTRIC IRIS */
.ir-accent { background: var(--cut-primary); }
.ir-deep { background: var(--cut-deep); }

.cut-root.active .ir-accent { animation: irMorph 0.5s var(--ease-cut) both; }
.cut-root.active .ir-deep { animation: irMorph 0.52s var(--ease-cut) 34ms both; }

@keyframes irMorph {
  0% { clip-path: circle(0% at var(--ox) var(--oy)); }
  45% { clip-path: circle(138% at 50% 50%); }
  60% { clip-path: circle(138% at 50% 50%); }
  100% { clip-path: circle(0% at 72% 40%); }
}

.ir-rings {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 360px;
  height: 360px;
  margin-left: -180px;
  margin-top: -180px;
  z-index: 5;
  opacity: 0;
}

.cut-root.active .ir-rings {
  animation: irRingSpin 0.54s var(--ease-snap) both;
}

@keyframes irRingSpin {
  0% { opacity: 0; transform: rotate(0deg) scale(0.5); }
  45% { opacity: 0.9; transform: rotate(75deg) scale(1); }
  100% { opacity: 0; transform: rotate(150deg) scale(0.45); }
}

/* 5. CLEAN DIAGONAL BLADE RETURN */
.sl-slab {
  position: absolute;
  top: -12vh;
  left: -34vw;
  width: 168vw;
  height: 124vh;
  transform: translateX(158vw) skewX(-12deg);
  will-change: transform;
}

.sl-1 { background: var(--cut-primary); }
.sl-2 { background: var(--cut-secondary); }
.sl-3 { background: var(--cut-deep); }

.cut-root.active .sl-1 { animation: slPass 0.48s var(--ease-cut) 0ms both; }
.cut-root.active .sl-2 { animation: slPass 0.48s var(--ease-cut) 26ms both; }
.cut-root.active .sl-3 { animation: slPass 0.52s var(--ease-cut) 52ms both; }

@keyframes slPass {
  0% { transform: translateX(155vw) skewX(-12deg); }
  44% { transform: translateX(0) skewX(-12deg); }
  58% { transform: translateX(0) skewX(-12deg); }
  100% { transform: translateX(-155vw) skewX(-12deg); }
}
</style>
