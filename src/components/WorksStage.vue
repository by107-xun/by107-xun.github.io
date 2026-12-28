<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import type { WorkItem } from "../lib/content";
import { useScramble } from "../lib/scramble";
import { playTacticalClick } from "../lib/sound";
import BarcodeStrip from "./BarcodeStrip.vue";

const props = defineProps<{
  works: WorkItem[];
}>();

const selectedIdx = ref(0);
const slideIdx = ref(0);
const drawerOpen = ref(true);
const walking = ref(false);
const lightboxSrc = ref("");
const lightboxCap = ref("");
const pointer = ref({ x: 0, y: 0 });
let walkTimer = 0;

// Smoothly re-distribute nodes across the open area when briefing drawer opens/closes
const openPositions = [15, 34, 52];
const widePositions = [20, 50, 78];

const nodeLefts = computed(() => (drawerOpen.value ? openPositions : widePositions));
const walkerLeft = computed(() => nodeLefts.value[selectedIdx.value] ?? 20);

const selectedWork = computed(() => props.works[selectedIdx.value] ?? props.works[0]);
const activeSlide = computed(() => {
  const imgs = selectedWork.value?.images ?? [];
  return imgs[slideIdx.value] ?? imgs[0] ?? null;
});

const rawCoord = computed(() => {
  const w = selectedWork.value;
  return `${w?.code || "OP-01"} // TRACK 0${selectedIdx.value + 1} · ${w?.year || "2026"}`;
});
const scrambledCoord = useScramble(rawCoord, 165);

// Multi-plane parallax camera shift (Arknights spatial feel without cosplay props)
const cameraShiftX = computed(() => selectedIdx.value * -42);

function selectNode(idx: number) {
  const changed = selectedIdx.value !== idx;
  selectedIdx.value = idx;
  if (changed) {
    slideIdx.value = 0;
    walking.value = true;
    window.clearTimeout(walkTimer);
    walkTimer = window.setTimeout(() => { walking.value = false; }, 540);
  }
  drawerOpen.value = true;
  playTacticalClick(740 + idx * 80);
}

function selectSlide(idx: number) {
  slideIdx.value = idx;
  playTacticalClick(640 + idx * 65);
}

function onPointer(e: PointerEvent) {
  pointer.value = {
    x: e.clientX / Math.max(1, window.innerWidth) - 0.5,
    y: e.clientY / Math.max(1, window.innerHeight) - 0.5,
  };
}

function onKey(e: KeyboardEvent) {
  if (e.key === "Escape") {
    if (lightboxSrc.value) lightboxSrc.value = "";
    else if (drawerOpen.value) drawerOpen.value = false;
  } else if (e.key === "ArrowRight") {
    selectNode((selectedIdx.value + 1) % props.works.length);
  } else if (e.key === "ArrowLeft") {
    selectNode((selectedIdx.value - 1 + props.works.length) % props.works.length);
  }
}

onMounted(() => window.addEventListener("keydown", onKey));
onBeforeUnmount(() => {
  window.removeEventListener("keydown", onKey);
  window.clearTimeout(walkTimer);
});
</script>

<template>
  <section class="works-stage" @pointermove="onPointer" @click.self="drawerOpen = false">
    <!-- PLANE 0 (0.15x Parallax): Topographic contour lines + subtle radar scan sweep -->
    <div
      class="plane-far"
      :style="{
        transform: `translate3d(${cameraShiftX * 0.2 + pointer.x * -14}px, ${pointer.y * -8}px, 0)`,
      }"
      aria-hidden="true"
    >
      <svg class="contour-svg" viewBox="0 0 1440 900" preserveAspectRatio="none" fill="none">
        <path d="M-80 680 C 260 490, 560 760, 960 540 S 1340 340, 1560 460" stroke="var(--line)" stroke-width="1" />
        <path d="M-80 560 C 280 380, 580 640, 980 420 S 1360 220, 1560 340" stroke="var(--line)" stroke-width="1" opacity="0.7" />
        <circle cx="340" cy="480" r="220" stroke="var(--line)" stroke-width="1" stroke-dasharray="4 10" />
        <circle cx="960" cy="440" r="170" stroke="var(--line)" stroke-width="1" stroke-dasharray="2 8" />
      </svg>
      <div class="far-word display">OPERATIONS</div>
    </div>

    <div class="radar-sweep" aria-hidden="true" />

    <!-- Header -->
    <header class="works-header stagger-in">
      <div class="wh-kicker mono">{{ scrambledCoord }}</div>
      <div class="wh-title-row">
        <h1 class="wh-title">作品</h1>
        <span class="wh-hazard" aria-hidden="true" />
        <span class="wh-hint mono">← / → 切换 · 点击节点查看简报</span>
      </div>
    </header>

    <!-- PLANE 1: Clean Full-Bleed Architectural Horizontal Rail + Nodes -->
    <div class="rail-zone" @click.self="drawerOpen = false">
      <!-- Architectural tick ruler above rail -->
      <div class="rail-ruler mono" aria-hidden="true">
        <span>00</span><span>20</span><span>40</span><span>60</span><span>80</span><span>100</span>
      </div>

      <!-- Hairline full-bleed stage rail -->
      <div class="mainline-rail" aria-hidden="true" />
      <div class="mainline-glow" :style="{ width: `${walkerLeft}%` }" aria-hidden="true" />

      <!-- Rotating tactical double-diamond lock reticle tracking the active node -->
      <div
        class="lock-reticle"
        :style="{ left: `${walkerLeft}%` }"
        aria-hidden="true"
      />

      <!-- Minimal Chamfered Stage Nodes -->
      <button
        v-for="(w, idx) in works"
        :key="w.id"
        type="button"
        class="route-node"
        :class="{ active: idx === selectedIdx }"
        :style="{ left: `${nodeLefts[idx] ?? 50}%` }"
        @click.stop="selectNode(idx)"
      >
        <span class="node-diamond" aria-hidden="true">
          <span class="node-core" />
        </span>

        <span class="node-plate">
          <span class="node-top">
            <span class="node-code mono">{{ w.code || `OP-0${idx + 1}` }}</span>
            <span class="node-status mono">{{ w.status }}</span>
          </span>
          <span class="node-title display">{{ w.name }}</span>
        </span>
      </button>

      <!-- Lower Walker Hairline + BY107 Signature Trotting Cat Silhouette -->
      <div class="walker-track" aria-hidden="true">
        <div class="walker-progress" :style="{ width: `${walkerLeft}%` }" />
        <div
          class="walker-cat"
          :class="{ trotting: walking }"
          :style="{ left: `${walkerLeft}%` }"
        >
          <svg viewBox="0 0 46 38" width="34" height="28" fill="currentColor">
            <path d="M12 24 C10 17, 13 12, 19 12 L25 12 L27 5 L31 10 L36 10 L39 5 L40 13 C42 15, 42 20, 39 22 L37 33 L33 33 L34 25 L23 25 L21 33 L17 33 L18 25 C12 26, 7 22, 4 15 C3 12, 6 10, 8 13 C9 16, 11 19, 13 20 Z" />
          </svg>
        </div>
      </div>

      <!-- Reopen button when drawer is collapsed -->
      <button
        v-if="!drawerOpen"
        type="button"
        class="tac-btn accent reopen-btn mono"
        @click.stop="drawerOpen = true"
      >
        <span>展开详情 // {{ selectedWork?.name }}</span>
        <span>→</span>
      </button>
    </div>

    <!-- RIGHT SLIDE-OVER BRIEFING DRAWER (Clean Gallery Surface + Spring Motion) -->
    <Transition name="drawer-snap">
      <aside v-if="drawerOpen && selectedWork" class="op-drawer" @click.stop>
        <div class="drawer-head">
          <div>
            <div class="drawer-kicker mono">{{ selectedWork.code }} // {{ selectedWork.year }}</div>
            <h2 class="drawer-title display">{{ selectedWork.name }}</h2>
          </div>
          <button
            type="button"
            class="drawer-close mono"
            title="收起面板 (ESC)"
            @click="drawerOpen = false"
          >
            ✕
          </button>
        </div>

        <Transition name="brief-swap" mode="out-in">
          <div :key="selectedWork.id" class="drawer-scroll">
            <div class="drawer-meta-row mono">
              <span class="meta-badge">{{ selectedWork.status }}</span>
              <span>NODE 0{{ selectedIdx + 1 }} / 0{{ works.length }}</span>
            </div>

            <p class="drawer-sub">{{ selectedWork.subtitle }}</p>
            <p class="drawer-desc">{{ selectedWork.description }}</p>

            <div v-if="activeSlide" class="drawer-visual">
              <button
                type="button"
                class="visual-frame"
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
                <span class="visual-cap mono">{{ activeSlide.caption }}</span>
                <div class="visual-tabs">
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

            <div class="drawer-chips">
              <span v-for="hl in selectedWork.highlights" :key="hl" class="drawer-chip mono">
                {{ hl }}
              </span>
            </div>

            <div class="drawer-barcode">
              <BarcodeStrip :code="`${selectedWork.code || 'OP'}-${selectedWork.year}`" :height="13" />
            </div>
          </div>
        </Transition>

        <div class="drawer-cta-bar">
          <button type="button" class="cta-left mono" @click="drawerOpen = false">
            收起视野
          </button>
          <a
            :href="selectedWork.repoUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="cta-right"
          >
            <span class="cta-main display">OPEN REPO</span>
            <span class="mono">↗</span>
          </a>
        </div>
      </aside>
    </Transition>

    <!-- Fullscreen Lightbox -->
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
.works-stage {
  position: relative;
  width: 100%;
  min-height: calc(100vh - 52px);
  overflow: hidden;
}

.radar-sweep {
  position: absolute;
  inset: 0;
  z-index: 2;
  background: linear-gradient(
    90deg,
    transparent 0%,
    var(--crimson-soft) 48.8%,
    var(--crimson) 50%,
    transparent 50.3%
  );
  opacity: 0.26;
  transform: translateX(-60%);
  animation: sweepPass 8s linear infinite;
  pointer-events: none;
}

@keyframes sweepPass {
  from { transform: translateX(-60%); }
  to { transform: translateX(120%); }
}

.wh-hazard {
  width: 68px;
  height: 7px;
  background: repeating-linear-gradient(
    -45deg,
    var(--hazard),
    var(--hazard) 6px,
    transparent 6px,
    transparent 12px
  );
}

.lock-reticle {
  position: absolute;
  top: 54%;
  width: 74px;
  height: 74px;
  margin-left: -37px;
  margin-top: -78px;
  border: 1.5px solid var(--crimson);
  pointer-events: none;
  z-index: 4;
  transition: left 0.48s var(--ease-overshoot);
  animation: reticleSpin 12s linear infinite;
}

.lock-reticle::before {
  content: "";
  position: absolute;
  inset: 7px;
  border: 1px dashed var(--hazard);
  opacity: 0.85;
}

@keyframes reticleSpin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.plane-far {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 1;
  transition: transform 0.55s var(--ease-snap);
}

.contour-svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.far-word {
  position: absolute;
  left: 6vw;
  bottom: 12vh;
  font-size: clamp(7rem, 16vw, 15rem);
  font-weight: 800;
  line-height: 0.8;
  color: var(--watermark);
  user-select: none;
}

.works-header {
  position: relative;
  z-index: 6;
  padding: 32px clamp(24px, 5vw, 64px) 0;
  pointer-events: none;
}

.wh-kicker {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.2em;
  color: var(--accent);
  margin-bottom: 6px;
}

.wh-title-row {
  display: flex;
  align-items: baseline;
  gap: 18px;
  flex-wrap: wrap;
}

.wh-title {
  margin: 0;
  font-size: clamp(2.2rem, 4vw, 3.1rem);
  font-weight: 900;
  line-height: 1;
}

.wh-hint {
  font-size: 11px;
  letter-spacing: 0.14em;
  color: var(--ink-dim);
}

/* Full-Bleed Architectural Rail */
.rail-zone {
  position: absolute;
  inset: 0;
  z-index: 5;
}

.rail-ruler {
  position: absolute;
  left: 4vw;
  right: 4vw;
  top: calc(54% - 62px);
  display: flex;
  justify-content: space-between;
  font-size: 9.5px;
  letter-spacing: 0.14em;
  color: var(--ink-dim);
  opacity: 0.55;
  pointer-events: none;
}

.mainline-rail {
  position: absolute;
  left: 0;
  right: 0;
  top: 54%;
  height: 1px;
  background: var(--line-strong);
}

.mainline-glow {
  position: absolute;
  left: 0;
  top: 54%;
  height: 2px;
  background: var(--accent);
  transition: width 0.5s var(--ease-overshoot);
}

.route-node {
  position: absolute;
  top: 54%;
  transform: translate(-50%, -50%);
  border: 0;
  background: transparent;
  padding: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  z-index: 8;
  transition:
    left 0.48s var(--ease-overshoot),
    transform 0.24s var(--ease-overshoot);
}

.route-node:hover {
  transform: translate(-50%, -54%) scale(1.04);
  z-index: 12;
}

.route-node.active {
  transform: translate(-50%, -52%) scale(1.06);
  z-index: 14;
}

.node-diamond {
  width: 22px;
  height: 22px;
  border: 1.5px solid var(--ink);
  background: var(--bg);
  transform: rotate(45deg);
  display: grid;
  place-items: center;
  transition: border-color 0.18s ease, background-color 0.18s ease, transform 0.24s var(--ease-overshoot);
}

.node-core {
  width: 6px;
  height: 6px;
  background: var(--ink-dim);
  transition: background-color 0.18s ease;
}

.route-node:hover .node-diamond {
  border-color: var(--accent);
  transform: rotate(45deg) scale(1.15);
}

.route-node.active .node-diamond {
  border-color: var(--accent);
  background: var(--accent);
}

.route-node.active .node-core {
  background: var(--accent-ink);
}

.node-plate {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 152px;
  padding: 9px 14px;
  border: 1px solid var(--line-strong);
  background: var(--surface-solid);
  box-shadow: var(--shadow-hard);
  text-align: left;
  transition: border-color 0.18s ease, background-color 0.18s ease, color 0.18s ease;
}

.route-node.active .node-plate {
  border-color: var(--contrast);
  background: var(--contrast);
  color: var(--contrast-ink);
}

.node-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.node-code {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.14em;
  color: var(--accent);
}

.route-node.active .node-code {
  color: var(--cut-pip);
}

.node-status {
  font-size: 9px;
  letter-spacing: 0.12em;
  opacity: 0.65;
}

.node-title {
  font-size: 19px;
  font-weight: 800;
  line-height: 1.05;
  letter-spacing: 0.04em;
}

/* Walker track + minimalist cat silhouette */
.walker-track {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 104px;
  height: 1px;
  background: var(--line);
  pointer-events: none;
}

.walker-progress {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  height: 1.5px;
  background: var(--accent);
  opacity: 0.65;
  transition: width 0.54s var(--ease-overshoot);
}

.walker-cat {
  position: absolute;
  bottom: 3px;
  transform: translateX(-50%);
  color: var(--ink);
  opacity: 0.85;
  transition: left 0.54s var(--ease-overshoot);
}

.walker-cat.trotting svg {
  animation: catTrot 0.16s ease-in-out infinite alternate;
}

@keyframes catTrot {
  from { transform: translateY(0) rotate(-3deg); }
  to { transform: translateY(-5px) rotate(3deg); }
}

.reopen-btn {
  position: absolute;
  right: 28px;
  bottom: 48px;
  z-index: 12;
  height: 40px;
  padding: 0 18px;
  font-size: 12px;
  letter-spacing: 0.1em;
}

/* Right Slide-Over Briefing Drawer */
.op-drawer {
  position: fixed;
  top: 52px;
  right: 0;
  bottom: 28px;
  z-index: 35;
  width: min(464px, 94vw);
  background: var(--drawer-bg);
  border-left: 1px solid var(--line-strong);
  border-top: 4px solid var(--crimson);
  backdrop-filter: blur(16px);
  display: flex;
  flex-direction: column;
  box-shadow: var(--shadow-soft);
}

.drawer-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 18px 24px 14px;
  border-bottom: 1px solid var(--line);
}

.drawer-kicker {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.2em;
  color: var(--accent);
}

.drawer-title {
  margin: 2px 0 0;
  font-size: 2rem;
  font-weight: 800;
  line-height: 0.96;
  color: var(--ink);
}

.drawer-close {
  width: 32px;
  height: 32px;
  border: 1px solid var(--line-strong);
  background: transparent;
  color: var(--ink);
  font-size: 13px;
  transition: all 0.15s ease;
}

.drawer-close:hover {
  background: var(--contrast);
  color: var(--contrast-ink);
  border-color: var(--contrast);
}

.drawer-scroll {
  flex: 1;
  overflow-y: auto;
  padding: 18px 24px 20px;
}

.drawer-meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 10.5px;
  letter-spacing: 0.14em;
  color: var(--ink-dim);
  margin-bottom: 12px;
}

.meta-badge {
  padding: 2px 8px;
  background: var(--accent-soft);
  color: var(--accent);
  font-weight: 700;
}

.drawer-sub {
  margin: 0 0 8px;
  font-size: 15px;
  font-weight: 700;
  color: var(--ink);
}

.drawer-desc {
  margin: 0 0 16px;
  font-size: 13.5px;
  line-height: 1.78;
  color: var(--ink-secondary);
}

.drawer-visual {
  margin-bottom: 16px;
}

.visual-frame {
  width: 100%;
  aspect-ratio: 16 / 9.5;
  border: 1px solid var(--line-strong);
  background: #f9fafc;
  padding: 5px;
  display: grid;
  place-items: center;
  overflow: hidden;
  transition: border-color 0.16s ease;
}

.visual-frame:hover {
  border-color: var(--accent);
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
  font-size: 10.5px;
  color: var(--ink-dim);
}

.visual-tabs {
  display: flex;
  gap: 4px;
}

.fig-btn {
  border: 1px solid var(--line);
  background: transparent;
  color: var(--ink-dim);
  padding: 2px 8px;
  font-size: 11px;
  font-weight: 600;
}

.fig-btn.on {
  border-color: var(--accent);
  background: var(--accent);
  color: var(--accent-ink);
}

.drawer-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 16px;
}

.drawer-chip {
  font-size: 11px;
  padding: 4px 9px;
  border: 1px solid var(--line);
  background: var(--bg);
  color: var(--ink-secondary);
}

.drawer-barcode {
  padding-top: 12px;
  border-top: 1px solid var(--line);
  color: var(--ink-dim);
}

.drawer-cta-bar {
  display: grid;
  grid-template-columns: 112px 1fr;
  height: 50px;
  border-top: 1px solid var(--line);
}

.cta-left {
  border: 0;
  border-right: 1px solid var(--line);
  background: transparent;
  color: var(--ink-secondary);
  font-size: 12px;
  font-weight: 600;
  transition: background-color 0.14s ease, color 0.14s ease;
}

.cta-left:hover {
  background: var(--bg-alt);
  color: var(--ink);
}

.cta-right {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  background: var(--accent);
  color: var(--accent-ink);
  font-weight: 700;
  transition: background-color 0.16s ease, color 0.16s ease;
}

.cta-right:hover {
  background: var(--contrast);
  color: var(--contrast-ink);
}

.cta-main {
  font-size: 1.4rem;
  letter-spacing: 0.08em;
}

/* Asymmetric spring drawer animations */
.drawer-snap-enter-active {
  transition: transform 0.34s var(--ease-overshoot), opacity 0.2s ease;
}
.drawer-snap-leave-active {
  transition: transform 0.16s var(--ease-exit), opacity 0.14s ease;
}
.drawer-snap-enter-from,
.drawer-snap-leave-to {
  transform: translateX(100%);
  opacity: 0.4;
}

.brief-swap-enter-active {
  transition: opacity 0.2s ease, transform 0.26s var(--ease-overshoot);
}
.brief-swap-leave-active {
  transition: opacity 0.12s ease, transform 0.12s var(--ease-exit);
}
.brief-swap-enter-from {
  opacity: 0;
  transform: translateX(16px);
}
.brief-swap-leave-to {
  opacity: 0;
  transform: translateX(-12px);
}

.fig-fade-enter-active,
.fig-fade-leave-active {
  transition: opacity 0.16s ease;
}
.fig-fade-enter-from,
.fig-fade-leave-to {
  opacity: 0;
}

/* Lightbox */
.lb-mask {
  position: fixed;
  inset: 0;
  z-index: 180;
  background: rgba(8, 12, 22, 0.86);
  display: grid;
  place-items: center;
  padding: 24px;
}

.lb-box {
  position: relative;
  max-width: min(1140px, 94vw);
  background: var(--surface-solid);
  border: 1px solid var(--line-strong);
  padding: 16px;
}

.lb-close {
  position: absolute;
  top: 10px;
  right: 10px;
  border: 1px solid var(--line-strong);
  background: var(--surface-solid);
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

@media (max-width: 980px) {
  .route-node {
    top: 32%;
  }
  .mainline-rail,
  .mainline-glow {
    top: 32%;
  }
  .node-plate {
    min-width: 104px;
    padding: 6px 10px;
  }
  .node-title {
    font-size: 15px;
  }
  .op-drawer {
    top: auto;
    left: 0;
    right: 0;
    width: 100%;
    height: 46vh;
    border-left: 0;
    border-top: 1px solid var(--line-strong);
  }
  .rail-ruler,
  .walker-track {
    display: none;
  }
}
</style>
