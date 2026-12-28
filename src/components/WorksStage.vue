<script setup lang="ts">
import { computed, ref } from "vue";
import type { WorkItem } from "../lib/content";
import { playTacticalClick } from "../lib/sound";

const props = defineProps<{
  works: WorkItem[];
}>();

const selectedIdx = ref(0);
const slideIdx = ref(0);
const lightboxSrc = ref("");
const lightboxCap = ref("");

// Tactical Arknights stage coordinates (percentage inside SVG map)
const nodeCoords = [
  { x: 20, y: 62 },
  { x: 52, y: 34 },
  { x: 82, y: 58 },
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
        <span class="stage-hint mono">SELECT NODE TO INSPECT</span>
      </header>

      <div class="ops-grid">
        <!-- Left: Arknights Stage-Select Route Map -->
        <div class="ops-map stagger-in">
          <div class="map-hud-tl mono">SECTOR // BY107-MAIN</div>
          <div class="map-hud-br mono">
            NODE {{ String(selectedIdx + 1).padStart(2, "0") }} / {{ String(works.length).padStart(2, "0") }}
          </div>

          <svg class="route-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <polyline
              points="20,62 52,34 82,58"
              fill="none"
              stroke="var(--line-strong)"
              stroke-width="0.45"
              stroke-dasharray="1.8 1.6"
              class="route-line"
            />
            <polyline
              v-if="selectedIdx >= 1"
              points="20,62 52,34"
              fill="none"
              stroke="var(--crimson)"
              stroke-width="0.65"
            />
            <polyline
              v-if="selectedIdx >= 2"
              points="52,34 82,58"
              fill="none"
              stroke="var(--crimson)"
              stroke-width="0.65"
            />
          </svg>

          <!-- Animated rotating reticle snapping onto selected stage -->
          <div
            class="lock-reticle"
            :style="{
              left: `${nodeCoords[selectedIdx]?.x ?? 20}%`,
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
              <span class="node-code mono">{{ w.code || `OP-0${idx + 1}` }}</span>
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

            <div class="brief-actions">
              <a
                :href="selectedWork.repoUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="tac-btn accent deploy-btn"
              >
                <span>OPEN REPOSITORY</span>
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
  padding: 44px clamp(20px, 5vw, 64px) 110px;
}

.ops-wrap {
  width: min(1240px, 100%);
  margin: 0 auto;
}

.stage-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  padding-bottom: 20px;
  border-bottom: 2px solid var(--line-strong);
  margin-bottom: 28px;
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

.stage-hint {
  font-size: 11px;
  letter-spacing: 0.16em;
  color: var(--ink-dim);
}

.ops-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(340px, 0.95fr);
  gap: 24px;
  align-items: stretch;
}

/* Arknights Stage Map */
.ops-map {
  position: relative;
  min-height: 490px;
  border: 1px solid var(--line-strong);
  background:
    linear-gradient(to right, var(--grid-color) 1px, transparent 1px),
    linear-gradient(to bottom, var(--grid-color) 1px, transparent 1px),
    var(--surface);
  background-size: 36px 36px;
  overflow: hidden;
}

.map-hud-tl,
.map-hud-br {
  position: absolute;
  font-size: 10.5px;
  letter-spacing: 0.18em;
  color: var(--ink-dim);
  z-index: 2;
}

.map-hud-tl { top: 14px; left: 16px; }
.map-hud-br { bottom: 14px; right: 16px; }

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
  width: 68px;
  height: 68px;
  margin-left: -34px;
  margin-top: -34px;
  border: 1.5px solid var(--crimson);
  pointer-events: none;
  z-index: 2;
  transition: left 0.38s var(--ease-snap), top 0.38s var(--ease-snap);
  animation: reticleSpin 10s linear infinite;
}

.lock-reticle::before,
.lock-reticle::after {
  content: "";
  position: absolute;
  inset: 6px;
  border: 1px dashed var(--hazard);
  opacity: 0.7;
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
  transform: rotate(45deg) scale(1.16);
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
  align-items: center;
  padding: 6px 12px;
  border: 1px solid var(--line);
  background: var(--bg);
  min-width: 122px;
  box-shadow: var(--shadow-hard);
  transition: border-color 0.18s ease, background-color 0.18s ease;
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

.stage-node.active .node-code {
  color: var(--crimson);
}

.node-name {
  font-size: 17px;
  font-weight: 800;
  letter-spacing: 0.05em;
  line-height: 1.15;
}

.node-status {
  font-size: 9.5px;
  letter-spacing: 0.14em;
  opacity: 0.72;
}

/* Briefing panel */
.brief-panel {
  border: 1px solid var(--line-strong);
  border-top: 4px solid var(--crimson);
  background: var(--surface);
  padding: 24px 26px;
  display: flex;
  flex-direction: column;
}

.brief-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.brief-code {
  font-size: 11.5px;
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
  font-size: clamp(2.1rem, 3.6vw, 2.8rem);
  font-weight: 800;
  letter-spacing: 0.04em;
  line-height: 0.96;
}

.brief-sub {
  margin: 0 0 12px;
  font-size: 14.5px;
  font-weight: 600;
  color: var(--ink);
}

.brief-desc {
  margin: 0 0 18px;
  font-size: 14px;
  line-height: 1.78;
  color: var(--ink-secondary);
}

.brief-visual {
  margin-bottom: 18px;
}

.visual-box {
  width: 100%;
  aspect-ratio: 16 / 9.6;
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
  margin-bottom: 22px;
}

.brief-chip {
  font-size: 11.5px;
  padding: 4px 9px;
  border: 1px solid var(--line);
  background: var(--bg);
  color: var(--ink-secondary);
}

.brief-actions {
  margin-top: auto;
}

.deploy-btn {
  width: 100%;
  height: 44px;
  font-size: 13.5px;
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
    min-height: 300px;
  }
}
</style>
