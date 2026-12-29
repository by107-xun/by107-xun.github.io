<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from "vue";
import type { WorkItem } from "../lib/content";
import { captureSharedMorph, playSharedMorphLanding } from "../lib/flip";
import type { SilkMode } from "../lib/silkParticles";

const props = defineProps<{
  works: WorkItem[];
}>();

const emit = defineEmits<{
  (e: "silk-change", mode: SilkMode): void;
  (e: "tick"): void;
}>();

const WORK_SILK: Record<string, SilkMode> = {
  partita: "work-partita",
  "by107-j4": "work-j4",
  "by107-site": "work-site",
};

const activeWork = ref<WorkItem | null>(null);
const hoveredId = ref<string | null>(null);
const imageIndex = ref(0);
const detailTitleRef = ref<HTMLElement | null>(null);

function silkFor(work: WorkItem | null): SilkMode {
  if (!work) return "work-partita";
  return WORK_SILK[work.id] || "work-partita";
}

function onRowHover(work: WorkItem) {
  hoveredId.value = work.id;
  if (!activeWork.value) {
    emit("silk-change", silkFor(work));
  }
}

function onListLeave() {
  hoveredId.value = null;
}

async function openWork(work: WorkItem, ev: MouseEvent) {
  const row = ev.currentTarget as HTMLElement | null;
  const titleEl = row?.querySelector<HTMLElement>(".work-title") || null;
  captureSharedMorph("work-detail-title", titleEl);

  activeWork.value = work;
  imageIndex.value = 0;
  emit("tick");
  emit("silk-change", work.images.length ? "work-detail" : silkFor(work));

  await nextTick();
  playSharedMorphLanding("work-detail-title", detailTitleRef.value);
}

function closeWork() {
  const prev = activeWork.value;
  activeWork.value = null;
  emit("tick");
  emit("silk-change", silkFor(prev));
}

function stepImage(delta: number) {
  const imgs = activeWork.value?.images || [];
  if (imgs.length <= 1) return;
  imageIndex.value = (imageIndex.value + delta + imgs.length) % imgs.length;
  emit("tick");
}

function onKeyDown(e: KeyboardEvent) {
  if (!activeWork.value) return;
  if (e.key === "Escape") {
    e.preventDefault();
    closeWork();
  } else if (e.key === "ArrowRight") {
    e.preventDefault();
    stepImage(1);
  } else if (e.key === "ArrowLeft") {
    e.preventDefault();
    stepImage(-1);
  }
}

onMounted(() => {
  emit("silk-change", silkFor(props.works[0] || null));
  window.addEventListener("keydown", onKeyDown);
});

onBeforeUnmount(() => {
  window.removeEventListener("keydown", onKeyDown);
});
</script>

<template>
  <section class="works-stage" aria-label="造物">
    <!-- Right-aligned monumental ultra-light project index (zero cards, zero dividers) -->
    <div
      v-if="!activeWork"
      class="works-index clean-scroll"
      @mouseleave="onListLeave"
    >
      <div class="index-inner">
        <p class="index-caption mono">VEGA · 造物 · 悬停预览 · 点击展开</p>

        <button
          v-for="(item, idx) in works"
          :key="item.id"
          type="button"
          class="work-item"
          :class="{
            'is-hovered': hoveredId === item.id,
            'is-dimmed': hoveredId !== null && hoveredId !== item.id,
          }"
          :style="{ '--stagger': `${idx * 55}ms` }"
          @mouseenter="onRowHover(item)"
          @focus="onRowHover(item)"
          @click="openWork(item, $event)"
        >
          <span class="work-title-line">
            <span class="work-arrow" aria-hidden="true">↗</span>
            <span class="work-title">{{ item.name }}</span>
          </span>
          <span class="work-sub">{{ item.subtitle }}</span>
          <span class="work-meta mono">
            {{ item.year }} · {{ item.status }}
          </span>
        </button>
      </div>
    </div>

    <!-- Unboxed Editorial Project Dossier inside the gallery frame -->
    <article v-else class="work-dossier clean-scroll">
      <div class="dossier-inner">
        <button type="button" class="back-btn" @click="closeWork">
          <span class="back-arrow" aria-hidden="true">←</span>
          <span>返回造物</span>
        </button>

        <header class="dossier-head">
          <p class="dossier-kicker mono">
            {{ activeWork.year }} · {{ activeWork.status }}
          </p>
          <h1 ref="detailTitleRef" class="dossier-title">{{ activeWork.name }}</h1>
          <p class="dossier-sub">{{ activeWork.subtitle }}</p>
          <p class="dossier-meta mono">
            {{ activeWork.highlights.join("  ·  ") }}
          </p>
        </header>

        <p class="dossier-desc">{{ activeWork.description }}</p>

        <div class="dossier-links">
          <a
            v-if="activeWork.repoUrl"
            class="ext-link"
            :href="activeWork.repoUrl"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>访问 GitHub 仓库</span>
            <span class="ext-arrow" aria-hidden="true">↗</span>
          </a>
        </div>

        <figure v-if="activeWork.images.length" class="dossier-gallery">
          <img
            :src="activeWork.images[imageIndex].src"
            :alt="activeWork.images[imageIndex].caption"
            class="dossier-img"
            @click="stepImage(1)"
          />
          <figcaption class="gallery-bar">
            <span class="gallery-caption">{{ activeWork.images[imageIndex].caption }}</span>
            <span v-if="activeWork.images.length > 1" class="gallery-nav mono">
              <button type="button" class="gal-btn" aria-label="上一张" @click="stepImage(-1)">←</button>
              <span>{{ String(imageIndex + 1).padStart(2, "0") }} / {{ String(activeWork.images.length).padStart(2, "0") }}</span>
              <button type="button" class="gal-btn" aria-label="下一张" @click="stepImage(1)">→</button>
            </span>
          </figcaption>
        </figure>
      </div>
    </article>
  </section>
</template>

<style scoped>
.works-stage {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: flex-end;
  pointer-events: none;
}

.works-index {
  pointer-events: auto;
  width: min(56vw, 680px);
  height: 100%;
  overflow-y: auto;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding: clamp(56px, 9vh, 96px) clamp(28px, 4.5vw, 58px);
}

.index-inner {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: clamp(32px, 5.2vh, 54px);
}

.index-caption {
  margin: 0 0 4px;
  font-size: 10.5px;
  letter-spacing: 0.14em;
  color: var(--ink-muted);
}

.work-item {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
  text-align: right;
  padding: 6px 0;
  transition: opacity 0.24s ease, transform 0.28s var(--ease-snap);
  animation: titleIn 0.56s var(--ease-morph) var(--stagger) both;
}

.work-item.is-hovered {
  transform: translateX(-8px);
}

.work-item.is-dimmed {
  opacity: 0.34;
}

.work-title-line {
  display: inline-flex;
  align-items: baseline;
  gap: 14px;
}

.work-arrow {
  font-size: 20px;
  font-weight: 300;
  color: var(--accent);
  opacity: 0;
  transform: translate(6px, 4px);
  transition: opacity 0.2s ease, transform 0.24s var(--ease-snap);
}

.work-item.is-hovered .work-arrow {
  opacity: 1;
  transform: translate(0, 0);
}

/* Literary exhibition display typography pairing Cormorant Garamond + Noto Serif SC */
.work-title {
  display: inline-block;
  font-family: var(--font-literary);
  font-size: clamp(42px, 5vw, 66px);
  font-weight: 300;
  font-variant-numeric: lining-nums;
  line-height: 1.06;
  letter-spacing: -0.012em;
  color: var(--ink);
  transition: color 0.18s ease;
}

.work-item.is-hovered .work-title {
  color: var(--accent);
}

.work-sub {
  font-family: var(--font-serif);
  font-size: 13.5px;
  font-weight: 300;
  line-height: 1.65;
  letter-spacing: 0.04em;
  color: var(--ink-secondary);
}

.work-meta {
  font-size: 10.5px;
  font-weight: 400;
  letter-spacing: 0.1em;
  color: var(--ink-muted);
}

@keyframes titleIn {
  from {
    opacity: 0;
    transform: translate3d(18px, 0, 0);
  }
  to {
    opacity: 1;
    transform: translate3d(0, 0, 0);
  }
}

/* Unboxed Project Dossier */
.work-dossier {
  pointer-events: auto;
  width: min(68vw, 820px);
  height: 100%;
  overflow-y: auto;
  padding: clamp(32px, 5vh, 52px) clamp(28px, 4.5vw, 58px) clamp(44px, 6vh, 64px);
  mask-image: linear-gradient(to bottom, transparent 0%, black 3%, black 97%, transparent 100%);
  -webkit-mask-image: linear-gradient(to bottom, transparent 0%, black 3%, black 97%, transparent 100%);
}

.dossier-inner {
  max-width: 700px;
  margin-left: auto;
  animation: dossierFade 0.36s var(--ease-morph) both;
}

@keyframes dossierFade {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.back-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 4px 8px 4px 0;
  margin-bottom: 18px;
  font-family: var(--font-serif);
  font-size: 12.5px;
  font-weight: 300;
  letter-spacing: 0.06em;
  color: var(--ink-muted);
  transition: color 0.15s ease;
}

.back-btn:hover {
  color: var(--accent);
}

.back-arrow {
  display: inline-block;
  transition: transform 0.18s var(--ease-snap);
}

.back-btn:hover .back-arrow {
  transform: translateX(-3px);
}

.dossier-head {
  margin-bottom: 24px;
  padding-bottom: 18px;
  border-bottom: 1px solid var(--rule);
}

.dossier-kicker {
  margin: 0 0 10px;
  font-size: 11px;
  font-weight: 400;
  letter-spacing: 0.1em;
  color: var(--ink-muted);
}

.dossier-title {
  margin: 0 0 10px;
  display: inline-block;
  font-family: var(--font-literary);
  font-size: clamp(40px, 4.5vw, 56px);
  font-weight: 400;
  font-variant-numeric: lining-nums;
  line-height: 1.06;
  letter-spacing: -0.012em;
  color: var(--ink);
}

.dossier-sub {
  margin: 0 0 12px;
  font-family: var(--font-serif);
  font-size: 16px;
  font-weight: 300;
  letter-spacing: 0.03em;
  color: var(--ink-secondary);
}

.dossier-meta {
  margin: 0;
  font-size: 11px;
  font-weight: 400;
  letter-spacing: 0.06em;
  color: var(--ink-muted);
}

.dossier-desc {
  margin: 0 0 22px;
  max-width: 580px;
  font-family: var(--font-serif);
  font-size: 15px;
  font-weight: 300;
  line-height: 2;
  letter-spacing: 0.025em;
  color: var(--ink-secondary);
}

.dossier-links {
  margin-bottom: 22px;
}

.ext-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding-bottom: 4px;
  font-family: var(--font-serif);
  font-size: 13.5px;
  font-weight: 400;
  letter-spacing: 0.04em;
  color: var(--accent);
  border-bottom: 1px solid var(--accent-soft);
  transition: border-color 0.16s ease;
}

.ext-link:hover {
  border-bottom-color: var(--accent);
}

.ext-arrow {
  transition: transform 0.18s var(--ease-snap);
}

.ext-link:hover .ext-arrow {
  transform: translate(2px, -2px);
}

.dossier-gallery {
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.dossier-img {
  display: block;
  width: 100%;
  max-height: 38vh;
  object-fit: contain;
  cursor: pointer;
  border-radius: 2px;
  filter: drop-shadow(0 20px 36px rgba(15, 24, 38, 0.16));
}

.gallery-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 10px;
  border-top: 1px solid var(--rule);
  font-size: 12px;
  color: var(--ink-muted);
}

.gallery-caption {
  font-family: var(--font-serif);
  font-weight: 300;
  letter-spacing: 0.04em;
}

.gallery-nav {
  display: inline-flex;
  align-items: center;
  gap: 12px;
}

.gal-btn {
  padding: 2px 6px;
  color: var(--ink-secondary);
  transition: color 0.14s ease;
}

.gal-btn:hover {
  color: var(--accent);
}

@media (max-width: 820px) {
  .works-index,
  .work-dossier {
    width: 100%;
    height: auto;
    overflow: visible;
    padding: 24px 20px 44px;
    mask-image: none;
    -webkit-mask-image: none;
  }
  .index-inner {
    align-items: flex-start;
  }
  .work-item {
    align-items: flex-start;
    text-align: left;
  }
  .work-title {
    font-size: 34px;
  }
}
</style>
