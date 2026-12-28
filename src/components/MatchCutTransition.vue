<script setup lang="ts">
import By107Emblem from "./By107Emblem.vue";
import type { StageId } from "./HudChrome.vue";

export type MorphKind = "diamond" | "iris" | "aperture" | "folio" | "starburst";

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
    class="mc-root"
    :class="[`kind-${kind}`, { active }]"
    :style="{ '--ox': `${originX}%`, '--oy': `${originY}%` }"
    aria-hidden="true"
  >
    <!-- 1. DIAMOND MATCH-CUT (Menu Diamond -> Fullscreen Rhombus Portal -> Ops Map Reticle!) -->
    <template v-if="kind === 'diamond'">
      <div class="mc-layer mc-diamond-crimson" />
      <div class="mc-layer mc-diamond-paper" />
      <div class="mc-layer mc-diamond-ink">
        <div class="mc-diamond-reticle">
          <div class="reticle-outer" />
          <div class="reticle-inner" />
          <div class="mc-center-stamp">
            <span class="mc-code mono">{{ code }}</span>
            <span class="mc-title display">{{ label }}</span>
          </div>
        </div>
      </div>
    </template>

    <!-- 2. HORIZONTAL APERTURE MATCH-CUT (Crimson Slash -> Expanding Lens Shutter -> Log Spine!) -->
    <template v-else-if="kind === 'aperture'">
      <div class="mc-layer mc-ap-crimson" />
      <div class="mc-layer mc-ap-ink">
        <div class="mc-ap-halftone" />
        <div class="mc-center-stamp">
          <span class="mc-code mono">{{ code }}</span>
          <span class="mc-title display">{{ label }}</span>
          <div class="mc-ap-bar" />
        </div>
      </div>
    </template>

    <!-- 3. SPLIT-FOLIO MATCH-CUT (5 Staggered Graphic Poster Columns -> Archive Dossier!) -->
    <template v-else-if="kind === 'folio'">
      <div class="mc-folio-cols">
        <div v-for="i in 5" :key="i" class="folio-col" :style="{ '--ci': i - 1 }">
          <span v-if="i === 3" class="folio-stamp display">{{ label }}</span>
        </div>
      </div>
    </template>

    <!-- 4. CONCENTRIC IRIS MATCH-CUT (Compass Circle -> Radial Wipe -> MSR Vinyl Ring!) -->
    <template v-else-if="kind === 'iris'">
      <div class="mc-layer mc-iris-crimson" />
      <div class="mc-layer mc-iris-ink">
        <svg class="mc-iris-rings" viewBox="0 0 320 320" fill="none">
          <circle cx="160" cy="160" r="142" stroke="var(--crimson)" stroke-width="1.5" stroke-dasharray="12 8" />
          <circle cx="160" cy="160" r="106" stroke="#f0efe9" stroke-width="1" opacity="0.45" />
          <circle cx="160" cy="160" r="68" stroke="var(--hazard)" stroke-width="1.4" stroke-dasharray="4 6" />
        </svg>
        <div class="mc-center-stamp">
          <By107Emblem :size="48" class="mc-emblem" />
          <span class="mc-code mono">{{ code }}</span>
          <span class="mc-title display">{{ label }}</span>
        </div>
      </div>
    </template>

    <!-- 5. P5R JAGGED STARBURST MATCH-CUT (Return to Main Lobby!) -->
    <template v-else>
      <div class="mc-layer mc-star-crimson" />
      <div class="mc-layer mc-star-paper" />
      <div class="mc-layer mc-star-ink">
        <div class="mc-center-stamp">
          <By107Emblem :size="54" class="mc-emblem" />
          <span class="mc-code mono">{{ code }}</span>
          <span class="mc-title display">{{ label }}</span>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.mc-root {
  position: fixed;
  inset: 0;
  z-index: 165;
  pointer-events: none;
  overflow: hidden;
  visibility: hidden;
}

.mc-root.active {
  visibility: visible;
}

.mc-layer {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  will-change: clip-path, transform, opacity;
}

.mc-center-stamp {
  position: relative;
  z-index: 4;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  color: #f0efe9;
}

.mc-emblem {
  color: #f0efe9;
}

.mc-code {
  font-size: 11.5px;
  letter-spacing: 0.3em;
  color: var(--hazard);
}

.mc-title {
  font-size: clamp(3.2rem, 9.5vw, 6.8rem);
  font-weight: 800;
  letter-spacing: 0.08em;
  line-height: 0.9;
  transform: skewX(-8deg);
}

/* ===== 1. DIAMOND MATCH-CUT (Rhombus expands from click, morphs into target reticle!) ===== */
.mc-diamond-crimson {
  background: var(--crimson);
  clip-path: polygon(var(--ox) var(--oy), var(--ox) var(--oy), var(--ox) var(--oy), var(--ox) var(--oy));
}

.mc-diamond-paper {
  background: #f0efe9;
  clip-path: polygon(var(--ox) var(--oy), var(--ox) var(--oy), var(--ox) var(--oy), var(--ox) var(--oy));
}

.mc-diamond-ink {
  background: #0d0e10;
  clip-path: polygon(var(--ox) var(--oy), var(--ox) var(--oy), var(--ox) var(--oy), var(--ox) var(--oy));
}

.mc-root.active .mc-diamond-crimson {
  animation: diamondMorph 0.62s var(--ease-cut) 0ms both;
}

.mc-root.active .mc-diamond-paper {
  animation: diamondMorph 0.62s var(--ease-cut) 35ms both;
}

.mc-root.active .mc-diamond-ink {
  animation: diamondMorphInOut 0.68s var(--ease-cut) 68ms both;
}

.mc-diamond-reticle {
  position: relative;
  display: grid;
  place-items: center;
}

.reticle-outer {
  position: absolute;
  width: 240px;
  height: 240px;
  border: 2px solid var(--crimson);
  transform: rotate(45deg);
  animation: reticlePop 0.68s var(--ease-snap) both;
}

.reticle-inner {
  position: absolute;
  width: 184px;
  height: 184px;
  border: 1px dashed var(--hazard);
  transform: rotate(45deg);
  animation: reticlePopRev 0.68s var(--ease-snap) both;
}

@keyframes reticlePop {
  0% { transform: rotate(0deg) scale(0.35); opacity: 0; }
  45% { transform: rotate(45deg) scale(1); opacity: 1; }
  100% { transform: rotate(135deg) scale(0.18); opacity: 0; }
}

@keyframes reticlePopRev {
  0% { transform: rotate(90deg) scale(1.6); opacity: 0; }
  45% { transform: rotate(45deg) scale(1); opacity: 0.9; }
  100% { transform: rotate(-45deg) scale(0.18); opacity: 0; }
}

@keyframes diamondMorph {
  0% {
    clip-path: polygon(var(--ox) var(--oy), var(--ox) var(--oy), var(--ox) var(--oy), var(--ox) var(--oy));
  }
  44% {
    clip-path: polygon(50% -70%, 170% 50%, 50% 170%, -70% 50%);
  }
  62% {
    clip-path: polygon(50% -70%, 170% 50%, 50% 170%, -70% 50%);
  }
  100% {
    clip-path: polygon(22% 58%, 22% 58%, 22% 58%, 22% 58%);
  }
}

@keyframes diamondMorphInOut {
  0% {
    clip-path: polygon(var(--ox) var(--oy), var(--ox) var(--oy), var(--ox) var(--oy), var(--ox) var(--oy));
  }
  42% {
    clip-path: polygon(50% -70%, 170% 50%, 50% 170%, -70% 50%);
  }
  62% {
    clip-path: polygon(50% -70%, 170% 50%, 50% 170%, -70% 50%);
  }
  100% {
    clip-path: polygon(22% 58%, 22% 58%, 22% 58%, 22% 58%);
  }
}

/* ===== 2. HORIZONTAL APERTURE MATCH-CUT (Slash -> Vertical Open -> Collapse to Left Spine!) ===== */
.mc-ap-crimson {
  background: var(--crimson);
}

.mc-ap-ink {
  background: #0d0e10;
}

.mc-ap-halftone {
  position: absolute;
  inset: 0;
  background-image: radial-gradient(rgba(240, 239, 233, 0.14) 1px, transparent 1px);
  background-size: 14px 14px;
  opacity: 0.45;
}

.mc-ap-bar {
  width: 240px;
  height: 3px;
  background: var(--crimson);
}

.mc-root.active .mc-ap-crimson {
  animation: apertureCrimson 0.62s var(--ease-cut) both;
}

.mc-root.active .mc-ap-ink {
  animation: apertureInk 0.66s var(--ease-cut) 40ms both;
}

@keyframes apertureCrimson {
  0% { clip-path: inset(49% 100% 49% 0); }
  26% { clip-path: inset(48% 0 48% 0); }
  48% { clip-path: inset(0 0 0 0); }
  66% { clip-path: inset(0 0 0 0); }
  100% { clip-path: inset(0 99.2% 0 0); }
}

@keyframes apertureInk {
  0% { clip-path: inset(50% 0 50% 0); }
  44% { clip-path: inset(0 0 0 0); }
  64% { clip-path: inset(0 0 0 0); }
  100% { clip-path: inset(0 100% 0 0); }
}

/* ===== 3. SPLIT-FOLIO MATCH-CUT (5 Editorial Columns) ===== */
.mc-folio-cols {
  position: absolute;
  inset: 0;
  display: grid;
  grid-template-columns: repeat(5, 1fr);
}

.folio-col {
  background: #0d0e10;
  border-right: 1px solid rgba(240, 239, 233, 0.14);
  display: grid;
  place-items: center;
  transform: scaleY(0);
  transform-origin: top center;
}

.folio-col:nth-child(2) {
  background: var(--crimson);
}

.folio-col:nth-child(4) {
  background: #f0efe9;
}

.folio-stamp {
  color: #f0efe9;
  font-size: clamp(2rem, 5vw, 4rem);
  font-weight: 800;
  letter-spacing: 0.14em;
  writing-mode: vertical-rl;
}

.mc-root.active .folio-col {
  animation: folioSwipe 0.62s var(--ease-cut) calc(var(--ci) * 34ms) both;
}

@keyframes folioSwipe {
  0% { transform: scaleY(0); transform-origin: top center; }
  42% { transform: scaleY(1); transform-origin: top center; }
  56% { transform: scaleY(1); transform-origin: bottom center; }
  100% { transform: scaleY(0); transform-origin: bottom center; }
}

/* ===== 4. CONCENTRIC IRIS MATCH-CUT (Compass Circle -> Vinyl Dial!) ===== */
.mc-iris-crimson {
  background: var(--crimson);
}

.mc-iris-ink {
  background: #0d0e10;
}

.mc-iris-rings {
  position: absolute;
  width: 320px;
  height: 320px;
  animation: irisRingSpin 0.72s linear both;
}

@keyframes irisRingSpin {
  from { transform: rotate(0deg) scale(0.45); opacity: 0; }
  45% { transform: rotate(90deg) scale(1.05); opacity: 1; }
  100% { transform: rotate(210deg) scale(0.3); opacity: 0; }
}

.mc-root.active .mc-iris-crimson {
  animation: irisMorph 0.64s var(--ease-cut) both;
}

.mc-root.active .mc-iris-ink {
  animation: irisMorph 0.66s var(--ease-cut) 45ms both;
}

@keyframes irisMorph {
  0% { clip-path: circle(0% at var(--ox) var(--oy)); }
  45% { clip-path: circle(140% at 50% 50%); }
  62% { clip-path: circle(140% at 50% 50%); }
  100% { clip-path: circle(0% at 74% 38%); }
}

/* ===== 5. P5R JAGGED STARBURST MATCH-CUT (Return to Main!) ===== */
.mc-star-crimson { background: var(--crimson); }
.mc-star-paper { background: #f0efe9; }
.mc-star-ink { background: #0d0e10; }

.mc-root.active .mc-star-crimson {
  animation: starCut 0.6s var(--ease-cut) 0ms both;
}

.mc-root.active .mc-star-paper {
  animation: starCut 0.6s var(--ease-cut) 32ms both;
}

.mc-root.active .mc-star-ink {
  animation: starCut 0.64s var(--ease-cut) 64ms both;
}

@keyframes starCut {
  0% {
    clip-path: polygon(100% 0, 100% 0, 100% 0, 100% 100%, 100% 100%, 100% 100%);
  }
  44% {
    clip-path: polygon(-20% 0, 120% 0, 120% 100%, -20% 100%, -20% 60%, -20% 40%);
  }
  60% {
    clip-path: polygon(-20% 0, 120% 0, 120% 100%, -20% 100%, -20% 60%, -20% 40%);
  }
  100% {
    clip-path: polygon(-20% 0, -20% 0, -20% 45%, -20% 100%, -20% 100%, -20% 55%);
  }
}
</style>
