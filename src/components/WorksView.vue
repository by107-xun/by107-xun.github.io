<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import type { WorkItem } from "../lib/content";
import { playSharedMorphLanding } from "../lib/flip";
import type { SculptureKey } from "../lib/particleShapes";

const props = defineProps<{
  works: WorkItem[];
}>();

const emit = defineEmits<{
  (e: "sculpture-change", key: SculptureKey): void;
  (e: "detail-toggle", open: boolean): void;
  (e: "tick"): void;
}>();

const SCULPTURE_MAP: Record<string, { key: SculptureKey; legend: string }> = {
  partita: { key: "work-partita", legend: "三端陪伴轨道 · PC / 手机 / 手表" },
  "by107-iki": { key: "work-iki", legend: "骨骼动态丝带 · 关节节点拓扑" },
  "by107-site": { key: "work-site", legend: "错落建筑平面 · 连续空间原型" },
};

const headingRef = ref<HTMLElement | null>(null);
const selectedIndex = ref(0);
const detailOpen = ref(false);
const imageIndex = ref(0);

const activeWork = computed(() => props.works[selectedIndex.value] || props.works[0]);
const activeSculptureMeta = computed(
  () => SCULPTURE_MAP[activeWork.value?.id] || { key: "work-partita" as SculptureKey, legend: "抽象三维雕塑" },
);

function syncSculpture() {
  if (detailOpen.value && activeWork.value?.images.length) {
    emit("sculpture-change", "work-detail");
  } else {
    emit("sculpture-change", activeSculptureMeta.value.key);
  }
}

function selectWork(idx: number) {
  if (idx === selectedIndex.value) return;
  selectedIndex.value = idx;
  imageIndex.value = 0;
  // Close gallery if newly selected project has no images
  if (detailOpen.value && !props.works[idx]?.images.length) {
    detailOpen.value = false;
    emit("detail-toggle", false);
  }
  emit("tick");
  syncSculpture();
}

function openGallery() {
  if (!activeWork.value?.images.length) return;
  detailOpen.value = true;
  imageIndex.value = 0;
  emit("detail-toggle", true);
  emit("tick");
  syncSculpture();
}

function closeGallery() {
  if (!detailOpen.value) return;
  detailOpen.value = false;
  emit("detail-toggle", false);
  emit("tick");
  syncSculpture();
}

function stepImage(delta: number) {
  const imgs = activeWork.value?.images || [];
  if (imgs.length <= 1) return;
  imageIndex.value = (imageIndex.value + delta + imgs.length) % imgs.length;
  emit("tick");
}

function onKeyDown(e: KeyboardEvent) {
  const tag = (e.target as HTMLElement | null)?.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA") return;

  if (detailOpen.value) {
    if (e.key === "Escape") {
      e.preventDefault();
      closeGallery();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      stepImage(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      stepImage(-1);
    }
    return;
  }

  if (e.key === "ArrowDown" || e.key === "j") {
    e.preventDefault();
    selectWork((selectedIndex.value + 1) % props.works.length);
  } else if (e.key === "ArrowUp" || e.key === "k") {
    e.preventDefault();
    selectWork((selectedIndex.value - 1 + props.works.length) % props.works.length);
  }
}

watch(selectedIndex, () => syncSculpture());

onMounted(() => {
  playSharedMorphLanding("works", headingRef.value);
  syncSculpture();
  window.addEventListener("keydown", onKeyDown);
});

onBeforeUnmount(() => {
  window.removeEventListener("keydown", onKeyDown);
  emit("detail-toggle", false);
});
</script>

<template>
  <section class="works-canvas" aria-label="作品陈列">
    <!-- Left column: unboxed typographic index (zero cards, zero military stage nodes) -->
    <div class="works-index">
      <header class="section-head">
        <h1 ref="headingRef" class="section-title">作品</h1>
        <p class="section-kicker mono">SELECTED WORKS · {{ String(works.length).padStart(2, "0") }}</p>
      </header>

      <div class="work-list" role="tablist" aria-label="作品列表">
        <article
          v-for="(item, idx) in works"
          :key="item.id"
          class="work-entry"
          :class="{ active: idx === selectedIndex }"
        >
          <button
            type="button"
            class="work-trigger"
            role="tab"
            :aria-selected="idx === selectedIndex"
            @click="selectWork(idx)"
          >
            <span class="lead-tick" aria-hidden="true" />
            <span class="work-code display-num">{{ item.code || String(idx + 1).padStart(2, "0") }}</span>
            <span class="work-titles">
              <span class="work-name">{{ item.name }}</span>
              <span class="work-sub">{{ item.subtitle }}</span>
            </span>
            <span class="work-meta mono">{{ item.year }} · {{ item.status }}</span>
          </button>

          <!-- Clean inline expansion directly on canvas (no drawer box!) -->
          <div v-if="idx === selectedIndex" class="work-body">
            <p class="work-desc">{{ item.description }}</p>

            <p class="work-specs mono">
              <template v-for="(tag, tIdx) in item.highlights" :key="tag">
                <span>{{ tag }}</span>
                <span v-if="tIdx < item.highlights.length - 1" class="spec-dot" aria-hidden="true">·</span>
              </template>
            </p>

            <div class="work-actions">
              <button
                v-if="item.images.length && !detailOpen"
                type="button"
                class="action-link primary"
                @click="openGallery"
              >
                <span>查看图文（{{ item.images.length }}）</span>
                <span class="act-arrow" aria-hidden="true">→</span>
              </button>

              <button
                v-else-if="detailOpen"
                type="button"
                class="action-link primary"
                @click="closeGallery"
              >
                <span class="act-arrow-back" aria-hidden="true">←</span>
                <span>回到粒子雕塑</span>
              </button>

              <a
                v-if="item.repoUrl"
                class="action-link"
                :href="item.repoUrl"
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>GitHub 仓库</span>
                <span class="act-arrow" aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </article>
      </div>
    </div>

    <!-- Right open space: either live 3D particle sculpture OR frameless screenshot showcase -->
    <div class="works-exhibit">
      <Transition name="exhibit-fade" mode="out-in">
        <div
          v-if="!detailOpen || !activeWork.images.length"
          key="sculpture-caption"
          class="sculpture-footnote"
        >
          <p class="sculpture-label">{{ activeWork.name }}</p>
          <p class="sculpture-note mono">{{ activeSculptureMeta.legend }}</p>
        </div>

        <div
          v-else
          key="gallery-stage"
          class="gallery-stage"
        >
          <figure class="gallery-figure">
            <img
              :src="activeWork.images[imageIndex].src"
              :alt="activeWork.images[imageIndex].caption"
              class="gallery-img"
              @click="stepImage(1)"
            />
            <figcaption class="gallery-bar">
              <span class="gallery-cap mono">{{ activeWork.images[imageIndex].caption }}</span>
              <div class="gallery-controls mono">
                <button
                  v-if="activeWork.images.length > 1"
                  type="button"
                  class="gal-btn"
                  aria-label="上一张"
                  @click="stepImage(-1)"
                >
                  ←
                </button>
                <span class="gal-count">
                  {{ String(imageIndex + 1).padStart(2, "0") }} / {{ String(activeWork.images.length).padStart(2, "0") }}
                </span>
                <button
                  v-if="activeWork.images.length > 1"
                  type="button"
                  class="gal-btn"
                  aria-label="下一张"
                  @click="stepImage(1)"
                >
                  →
                </button>
                <button
                  type="button"
                  class="gal-close"
                  @click="closeGallery"
                >
                  关闭 ×
                </button>
              </div>
            </figcaption>
          </figure>
        </div>
      </Transition>
    </div>
  </section>
</template>

<style scoped>
.works-canvas {
  position: relative;
  min-height: 100vh;
  display: grid;
  grid-template-columns: minmax(320px, 0.92fr) minmax(0, 1.08fr);
  align-items: center;
  gap: clamp(24px, 4vw, 64px);
  padding: 108px clamp(28px, 5.5vw, 76px) 64px;
  pointer-events: none;
}

.works-index {
  pointer-events: auto;
  align-self: center;
  max-width: 520px;
}

.section-head {
  margin-bottom: clamp(28px, 4.5vh, 44px);
}

.section-title {
  margin: 0 0 6px;
  display: inline-block;
  font-size: clamp(36px, 4.2vw, 52px);
  font-weight: 900;
  line-height: 1.08;
  letter-spacing: -0.025em;
  color: var(--ink);
}

.section-kicker {
  margin: 0;
  font-size: 11px;
  letter-spacing: 0.16em;
  color: var(--ink-muted);
}

.work-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.work-entry {
  position: relative;
  padding-bottom: 6px;
  border-bottom: 1px solid var(--rule);
}

.work-entry:last-child {
  border-bottom: 0;
}

.work-trigger {
  position: relative;
  width: 100%;
  display: grid;
  grid-template-columns: 28px 1fr auto;
  align-items: baseline;
  gap: 14px;
  text-align: left;
  padding: 16px 12px 16px 18px;
  border-radius: 3px;
  transition: background-color 0.14s ease, opacity 0.16s ease;
}

.work-trigger:hover {
  background: var(--surface-hover);
}

.lead-tick {
  position: absolute;
  left: 0;
  top: 16px;
  bottom: 16px;
  width: 2.5px;
  background: var(--accent);
  transform: scaleY(0);
  transform-origin: center;
  transition: transform 0.2s var(--ease-snap);
}

.work-entry.active .lead-tick {
  transform: scaleY(1);
}

.work-code {
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: var(--ink-muted);
}

.work-entry.active .work-code {
  color: var(--accent);
}

.work-titles {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.work-name {
  font-size: clamp(20px, 2.2vw, 26px);
  font-weight: 800;
  letter-spacing: -0.015em;
  color: var(--ink-muted);
  transition: color 0.14s ease;
}

.work-entry.active .work-name,
.work-trigger:hover .work-name {
  color: var(--ink);
}

.work-sub {
  font-size: 13px;
  color: var(--ink-muted);
}

.work-meta {
  font-size: 11px;
  color: var(--ink-muted);
  white-space: nowrap;
}

.work-body {
  padding: 2px 12px 20px 60px;
  animation: bodyUnfold 0.24s var(--ease-morph) both;
}

@keyframes bodyUnfold {
  from {
    opacity: 0;
    transform: translateY(-4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.work-desc {
  margin: 0 0 12px;
  font-size: 14px;
  line-height: 1.78;
  color: var(--ink-secondary);
}

.work-specs {
  margin: 0 0 16px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-size: 11.5px;
  color: var(--ink-muted);
}

.spec-dot {
  opacity: 0.45;
}

.work-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 20px;
}

/* Unboxed text action links with crisp Don Norman signifiers */
.action-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 8px 5px 0;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--ink-secondary);
  border-bottom: 1px solid var(--rule-strong);
  transition: color 0.14s ease, border-color 0.14s ease;
}

.action-link.primary {
  color: var(--accent);
  border-bottom-color: var(--accent);
}

.action-link:hover {
  color: var(--accent);
  border-bottom-color: var(--accent);
}

.act-arrow,
.act-arrow-back {
  display: inline-block;
  transition: transform 0.18s var(--ease-snap);
}

.action-link:hover .act-arrow {
  transform: translateX(3px);
}

.action-link:hover .act-arrow-back {
  transform: translateX(-3px);
}

/* Right sculptural exhibit / frameless gallery */
.works-exhibit {
  position: relative;
  min-height: min(68vh, 620px);
  display: flex;
  align-items: flex-end;
  justify-content: flex-end;
  pointer-events: none;
}

.sculpture-footnote {
  text-align: right;
  padding-bottom: 8px;
}

.sculpture-label {
  margin: 0 0 4px;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: var(--ink-secondary);
}

.sculpture-note {
  margin: 0;
  font-size: 11px;
  letter-spacing: 0.08em;
  color: var(--ink-muted);
}

.gallery-stage {
  pointer-events: auto;
  width: 100%;
  align-self: center;
}

.gallery-figure {
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.gallery-img {
  display: block;
  width: 100%;
  max-height: 62vh;
  object-fit: contain;
  cursor: pointer;
  border-radius: 2px;
  box-shadow: 0 24px 56px -28px rgba(15, 23, 38, 0.24);
  transition: transform 0.24s var(--ease-morph);
}

.gallery-img:hover {
  transform: translateY(-2px);
}

.gallery-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding-top: 8px;
  border-top: 1px solid var(--rule);
  font-size: 12px;
  color: var(--ink-muted);
}

.gallery-controls {
  display: inline-flex;
  align-items: center;
  gap: 12px;
}

.gal-btn,
.gal-close {
  padding: 4px 8px;
  border-radius: 2px;
  color: var(--ink-secondary);
  transition: color 0.14s ease, background-color 0.14s ease;
}

.gal-btn:hover,
.gal-close:hover {
  color: var(--accent);
  background: var(--surface-hover);
}

.exhibit-fade-enter-active,
.exhibit-fade-leave-active {
  transition: opacity 0.28s var(--ease-morph), transform 0.28s var(--ease-morph);
}

.exhibit-fade-enter-from,
.exhibit-fade-leave-to {
  opacity: 0;
  transform: translateY(8px);
}

@media (max-width: 900px) {
  .works-canvas {
    grid-template-columns: 1fr;
    padding: 88px 20px 48px;
    align-items: start;
  }
  .works-index {
    max-width: 100%;
  }
  .work-body {
    padding-left: 18px;
  }
  .works-exhibit {
    min-height: 220px;
    align-items: flex-start;
    justify-content: flex-start;
  }
  .sculpture-footnote {
    text-align: left;
  }
}
</style>
