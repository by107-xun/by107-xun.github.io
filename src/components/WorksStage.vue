<script setup lang="ts">
import { computed, ref } from "vue";
import type { WorkItem } from "../lib/content";
import { playTacticalClick } from "../lib/sound";
import BarcodeStrip from "./BarcodeStrip.vue";

const props = defineProps<{
  works: WorkItem[];
}>();

const selectedIdx = ref(0);
const slideIdx = ref(0);
const lightboxSrc = ref("");
const lightboxCap = ref("");

const nodeCoords = [
  { x: 22, y: 62 },
  { x: 52, y: 34 },
  { x: 80, y: 58 },
];

const selectedWork = computed(() => props.works[selectedIdx.value] ?? props.works[0]);
const activeSlide = computed(() => {
  const imgs = selectedWork.value?.images ?? [];
  return imgs[slideIdx.value] ?? imgs[0] ?? null;
});

function selectNode(idx: number) {
  if (selectedIdx.value === idx) return;
  selectedIdx.value = idx;
  slideIdx.value = 0;
  playTacticalClick(780 + idx * 80);
}

function selectSlide(idx: number) {
  slideIdx.value = idx;
  playTacticalClick(640 + idx * 60);
}
</script>

<template>
  <section class="stage-view">
    <div class="ops-wrap">
      <header class="stage-head stagger-in">
        <div>
          <div class="stage-kicker mono">STAGE 02 // OPERATIONS MAP</div>
          <h1 class="stage-h1">作品</h1>
        </div>
        <div class="head-right">
          <span class="stage-hint mono">COORD {{ nodeCoords[selectedIdx]?.x }}.0N · {{ nodeCoords[selectedIdx]?.y }}.0E</span>
          <span class="hazard-bar" aria-hidden="true" />
        </div>
      </header>

      <div class="ops-grid">
        <!-- Left: Arknights Topographic Stage Map -->
        <div class="ops-map stagger-in">
          <div class="map-hud-tl mono">SECTOR // BY107-MAIN</div>
          <div class="map-hud-tr mono">RADAR: LIVE</div>
          <div class="map-hud-bl mono">GRID 1:107</div>
          <div class="map-hud-br mono">
            NODE {{ String(selectedIdx + 1).padStart(2, "0") }} / {{ String(works.length).padStart(2, "0") }}
          </div>

          <!-- Topographic contour SVG + animated route vectors -->
          <svg class="route-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <!-- Topographic elevation contours -->
            <path d="M-5 74 C 18 52, 34 86, 62 66 S 88 42, 108 55" fill="none" stroke="var(--line)" stroke-width="0.25" />
            <path d="M-5 60 C 20 38, 38 72, 66 50 S 88 26, 108 38" fill="none" stroke="var(--line)" stroke-width="0.25" />
            <path d="M-5 44 C 24 22, 42 54, 72 34 S 92 14, 108 24" fill="none" stroke="var(--line)" stroke-width="0.22" opacity="0.6" />
            <ellipse cx="52" cy="34" rx="18" ry="11" fill="none" stroke="var(--line)" stroke-width="0.22" stroke-dasharray="1 1.5" />
            <ellipse cx="22" cy="62" rx="16" ry="10" fill="none" stroke="var(--line)" stroke-width="0.22" stroke-dasharray="1 1.5" />

            <!-- Stage route polyline -->
            <polyline
              points="22,62 52,34 80,58"
              fill="none"
              stroke="var(--line-strong)"
              stroke-width="0.45"
              stroke-dasharray="1.8 1.6"
              class="route-line"
            />
            <polyline
              v-if="selectedIdx >= 1"
              points="22,62 52,34"
              fill="none"
              stroke="var(--crimson)"
              stroke-width="0.7"
            />
            <polyline
              v-if="selectedIdx >= 2"
              points="52,34 80,58"
              fill="none"
              stroke="var(--crimson)"
              stroke-width="0.7"
            />
          </svg>

          <!-- Subtle diagonal radar scan sweep -->
          <div class="radar-sweep" aria-hidden="true" />

          <!-- Axis coordinate ticks -->
          <div class="ruler-top mono" aria-hidden="true">
            <span>00</span><span>20</span><span>40</span><span>60</span><span>80</span><span>100</span>
          </div>

          <!-- Rotating double-diamond reticle snapping onto selected stage -->
          <div
            class="lock-reticle"
            :style="{
              left: `${nodeCoords[selectedIdx]?.x ?? 22}%`,
              top: `${nodeCoords[selectedIdx]?.y ?? 62}%`,
            }"
            aria-hidden="true"
          />

          <button
            v-for="(w, idx) in works"
            :key="w.id"
            type="button"
            class="stage-node"
            :class="{ active: idx === selectedIdx }"
            :style="{
              left: `${nodeCoords[idx]?.x ?? 50}%`,
              top: `${nodeCoords[idx]?.y ?? 50}%`,
            }"
            @click="selectNode(idx)"
          >
            <span class="node-diamond">
              <span class="node-core" />
            </span>
            <span class="node-plate">
              <span class="node-plate-head">
                <span class="node-code mono">{{ w.code || `OP-0${idx + 1}` }}</span>
                <span class="node-pip" />
              </span>
              <span class="node-name display">{{ w.name }}</span>
              <span class="node-status mono">{{ w.status }}</span>
            </span>
          </button>
        </div>

        <!-- Right: Arknights Operation Briefing Panel -->
        <Transition name="brief-slide" mode="out-in">
          <article v-if="selectedWork" :key="selectedWork.id" class="brief-panel">
            <div class="brief-top">
              <span class="brief-code mono">{{ selectedWork.code || "OP" }} // {{ selectedWork.year }}</span>
              <span class="brief-status mono">
                <i class="status-pip" /> {{ selectedWork.status }}
              </span>
            </div>

            <h2 class="brief-title display">{{ selectedWork.name }}</h2>
            <p class="brief-sub">{{ selectedWork.subtitle }}</p>
            <p class="brief-desc">{{ selectedWork.description }}</p>

            <div v-if="activeSlide" class="brief-visual">
              <button
                type="button"
                class="visual-box"
                title="点击放大"
                @click="lightboxSrc = activeSlide.src; lightboxCap = activeSlide.caption"
              >
                <Transition name="fig-fade" mode="out-in">
                  <img
                    :key="activeSlide.src"
                    :src="activeSlide.src"
                    :alt="activeSlide.caption"
                    class="visual-img"
                  />
                </Transition>
              </button>
              <div class="visual-bar">
                <span class="mono visual-cap">{{ activeSlide.caption }}</span>
                <div class="visual-switches">
                  <button
                    v-for="(img, idx) in selectedWork.images"
                    :key="img.src"
                    type="button"
                    class="fig-btn mono"
                    :class="{ on: idx === slideIdx }"
                    @click="selectSlide(idx)"
                  >
                    0{{ idx + 1 }}
                  </button>
                </div>
              </div>
            </div>

            <div class="brief-chips">
              <span v-for="hl in selectedWork.highlights" :key="hl" class="brief-chip mono">
                {{ hl }}
              </span>
            </div>

            <div class="brief-foot">
              <BarcodeStrip :code="`${selectedWork.code || 'OP'}-${selectedWork.year}`" :height="14" />
              <a
                :href="selectedWork.repoUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="tac-btn accent deploy-btn"
              >
                <span>OPEN REPO</span>
                <span class="mono">↗</span>
              </a>
            </div>
          </article>
        </Transition>
      </div>
    </div>

    <Teleport to="body">
      <div
        v-if="lightboxSrc"
        class="lb-mask"
        role="dialog"
        aria-modal="true"
        @click.self="lightboxSrc = ''"
      >
        <div class="lb-box">
          <button type="button" class="lb-close mono" @click="lightboxSrc = ''">ESC / ✕</button>
          <img :src="lightboxSrc" :alt="lightboxCap" class="lb-img" />
          <div class="lb-cap mono">{{ lightboxCap }}</div>
        </div>
      </div>
    </Teleport>
  </section>
</template>

<style scoped>
.stage-view {
  min-height: calc(100vh - 52px);
  padding: 40px clamp(20px, 5vw, 64px) 100px;
}

.ops-wrap {
  width: min(1260px, 100%);
  margin: 0 auto;
}

.stage-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  padding-bottom: 18px;
  border-bottom: 2px solid var(--line-strong);
  margin-bottom: 24px;
}

.stage-kicker {
  font-size: 11px;
  letter-spacing: 0.22em;
  color: var(--crimson);
  margin-bottom: 6px;
}

.stage-h1 {
  margin: 0;
  font-size: clamp(2.1rem, 4vw, 3rem);
  font-weight: 900;
  line-height: 1;
}

.head-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
}

.stage-hint {
  font-size: 11px;
  letter-spacing: 0.16em;
  color: var(--ink-dim);
}

.hazard-bar {
  width: 96px;
  height: 6px;
  background: repeating-linear-gradient(
    -45deg,
    var(--hazard),
    var(--hazard) 6px,
    transparent 6px,
    transparent 12px
  );
}

.ops-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.08fr) minmax(350px, 0.92fr);
  gap: 24px;
  align-items: stretch;
}

/* Arknights Topographic Stage Map */
.ops-map {
  position: relative;
  min-height: 510px;
  border: 1px solid var(--line-strong);
  background:
    linear-gradient(to right, var(--grid-color) 1px, transparent 1px),
    linear-gradient(to bottom, var(--grid-color) 1px, transparent 1px),
    var(--surface);
  background-size: 36px 36px;
  overflow: hidden;
}

.map-hud-tl,
.map-hud-tr,
.map-hud-bl,
.map-hud-br {
  position: absolute;
  font-size: 10px;
  letter-spacing: 0.18em;
  color: var(--ink-dim);
  z-index: 2;
}

.map-hud-tl { top: 28px; left: 16px; }
.map-hud-tr { top: 28px; right: 16px; color: var(--crimson); }
.map-hud-bl { bottom: 12px; left: 16px; }
.map-hud-br { bottom: 12px; right: 16px; }

.ruler-top {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 20px;
  display: flex;
  justify-content: space-between;
  padding: 3px 16px;
  border-bottom: 1px solid var(--line);
  font-size: 9px;
  letter-spacing: 0.12em;
  color: var(--ink-dim);
  opacity: 0.65;
}

.radar-sweep {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    90deg,
    transparent 0%,
    var(--crimson-soft) 49%,
    var(--crimson) 50%,
    transparent 51.2%
  );
  opacity: 0.45;
  transform: translateX(-100%);
  animation: sweepPass 7s linear infinite;
  pointer-events: none;
}

@keyframes sweepPass {
  from { transform: translateX(-60%); }
  to { transform: translateX(120%); }
}

.route-svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.route-line {
  animation: routeFlow 14s linear infinite;
}

@keyframes routeFlow {
  from { stroke-dashoffset: 0; }
  to { stroke-dashoffset: -34; }
}

.lock-reticle {
  position: absolute;
  width: 74px;
  height: 74px;
  margin-left: -37px;
  margin-top: -37px;
  border: 1.5px solid var(--crimson);
  pointer-events: none;
  z-index: 2;
  transition: left 0.38s var(--ease-snap), top 0.38s var(--ease-snap);
  animation: reticleSpin 10s linear infinite;
}

.lock-reticle::before {
  content: "";
  position: absolute;
  inset: 6px;
  border: 1px dashed var(--hazard);
  opacity: 0.8;
}

@keyframes reticleSpin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.stage-node {
  position: absolute;
  transform: translate(-50%, -50%);
  border: 0;
  background: transparent;
  padding: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  z-index: 4;
}

.node-diamond {
  width: 26px;
  height: 26px;
  border: 2px solid var(--ink);
  background: var(--bg);
  transform: rotate(45deg);
  display: grid;
  place-items: center;
  transition: transform 0.22s var(--ease-snap), border-color 0.2s ease, background-color 0.2s ease;
}

.node-core {
  width: 8px;
  height: 8px;
  background: var(--ink-dim);
  transition: background-color 0.2s ease;
}

.stage-node:hover .node-diamond {
  transform: rotate(45deg) scale(1.18);
  border-color: var(--crimson);
}

.stage-node.active .node-diamond {
  border-color: var(--crimson);
  background: var(--crimson);
}

.stage-node.active .node-core {
  background: #f0efe9;
}

.node-plate {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  padding: 6px 12px;
  border: 1px solid var(--line-strong);
  background: var(--bg);
  min-width: 132px;
  box-shadow: var(--shadow-hard);
  transition: border-color 0.18s ease, background-color 0.18s ease;
}

.node-plate-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}

.node-pip {
  width: 6px;
  height: 6px;
  background: var(--hazard);
}

.stage-node.active .node-plate {
  border-color: var(--contrast);
  background: var(--contrast);
  color: var(--contrast-ink);
}

.node-code {
  font-size: 10px;
  letter-spacing: 0.16em;
  color: var(--crimson);
  font-weight: 700;
}

.node-name {
  font-size: 17px;
  font-weight: 800;
  letter-spacing: 0.05em;
  line-height: 1.15;
  text-align: left;
}

.node-status {
  font-size: 9.5px;
  letter-spacing: 0.14em;
  opacity: 0.7;
  text-align: left;
}

/* Briefing panel */
.brief-panel {
  border: 1px solid var(--line-strong);
  border-top: 4px solid var(--crimson);
  background: var(--surface);
  padding: 22px 24px;
  display: flex;
  flex-direction: column;
}

.brief-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.brief-code {
  font-size: 11px;
  letter-spacing: 0.18em;
  color: var(--ink-dim);
}

.brief-status {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  letter-spacing: 0.14em;
  color: var(--ink);
}

.status-pip {
  width: 7px;
  height: 7px;
  background: var(--hazard);
  display: inline-block;
}

.brief-title {
  margin: 0 0 4px;
  font-size: clamp(2.1rem, 3.6vw, 2.7rem);
  font-weight: 800;
  letter-spacing: 0.04em;
  line-height: 0.96;
}

.brief-sub {
  margin: 0 0 10px;
  font-size: 14.5px;
  font-weight: 600;
  color: var(--ink);
}

.brief-desc {
  margin: 0 0 16px;
  font-size: 13.8px;
  line-height: 1.78;
  color: var(--ink-secondary);
}

.brief-visual {
  margin-bottom: 16px;
}

.visual-box {
  width: 100%;
  aspect-ratio: 16 / 9.5;
  border: 1px solid var(--line);
  background: #f8f8f5;
  padding: 6px;
  display: grid;
  place-items: center;
  overflow: hidden;
  transition: border-color 0.2s ease;
}

.visual-box:hover {
  border-color: var(--crimson);
}

.visual-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
}

.visual-bar {
  margin-top: 8px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.visual-cap {
  font-size: 11px;
  color: var(--ink-dim);
}

.visual-switches {
  display: flex;
  gap: 4px;
}

.fig-btn {
  border: 1px solid var(--line);
  background: transparent;
  color: var(--ink-dim);
  padding: 2px 8px;
  font-size: 11px;
}

.fig-btn.on {
  border-color: var(--crimson);
  background: var(--crimson);
  color: #f0efe9;
}

.brief-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 20px;
}

.brief-chip {
  font-size: 11.5px;
  padding: 4px 9px;
  border: 1px solid var(--line);
  background: var(--bg);
  color: var(--ink-secondary);
}

.brief-foot {
  margin-top: auto;
  padding-top: 14px;
  border-top: 1px solid var(--line);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
}

.deploy-btn {
  height: 42px;
  padding: 0 22px;
  font-size: 13px;
  letter-spacing: 0.1em;
}

/* Lightbox */
.lb-mask {
  position: fixed;
  inset: 0;
  z-index: 180;
  background: rgba(8, 9, 11, 0.9);
  display: grid;
  place-items: center;
  padding: 24px;
}

.lb-box {
  position: relative;
  max-width: min(1140px, 94vw);
  background: var(--bg);
  border: 1px solid var(--line-strong);
  padding: 16px;
}

.lb-close {
  position: absolute;
  top: 10px;
  right: 10px;
  border: 1px solid var(--line-strong);
  background: var(--bg);
  color: var(--ink);
  padding: 4px 10px;
  font-size: 11px;
}

.lb-img {
  max-width: 100%;
  max-height: 78vh;
  display: block;
  background: #ffffff;
}

.lb-cap {
  margin-top: 10px;
  font-size: 11.5px;
  color: var(--ink-dim);
  text-align: center;
}

.brief-slide-enter-active,
.brief-slide-leave-active {
  transition: opacity 0.2s ease, transform 0.26s var(--ease-snap);
}

.brief-slide-enter-from {
  opacity: 0;
  transform: translateX(18px);
}

.brief-slide-leave-to {
  opacity: 0;
  transform: translateX(-12px);
}

.fig-fade-enter-active,
.fig-fade-leave-active {
  transition: opacity 0.18s ease;
}

.fig-fade-enter-from,
.fig-fade-leave-to {
  opacity: 0;
}

@media (max-width: 940px) {
  .ops-grid {
    grid-template-columns: 1fr;
  }
  .ops-map {
    min-height: 320px;
  }
}
</style>
