<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from "vue";
import type { EssayItem } from "../lib/content";
import { captureSharedMorph, playSharedMorphLanding } from "../lib/flip";

defineProps<{
  essays: EssayItem[];
}>();

const emit = defineEmits<{
  (e: "reading-change", reading: boolean): void;
  (e: "tick"): void;
}>();

const headingRef = ref<HTMLElement | null>(null);
const articleTitleRef = ref<HTMLElement | null>(null);
const activeEssay = ref<EssayItem | null>(null);

async function openEssay(essay: EssayItem, ev: MouseEvent) {
  const row = ev.currentTarget as HTMLElement | null;
  const titleEl = row?.querySelector<HTMLElement>(".essay-row-title") || null;
  captureSharedMorph("essay-title", titleEl);
  activeEssay.value = essay;
  emit("reading-change", true);
  emit("tick");
  window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  await nextTick();
  playSharedMorphLanding("essay-title", articleTitleRef.value);
}

function closeEssay() {
  activeEssay.value = null;
  emit("reading-change", false);
  emit("tick");
}

function onKeyDown(e: KeyboardEvent) {
  if (e.key === "Escape" && activeEssay.value) {
    e.preventDefault();
    closeEssay();
  }
}

onMounted(() => {
  playSharedMorphLanding("essays", headingRef.value);
  window.addEventListener("keydown", onKeyDown);
});

onBeforeUnmount(() => {
  window.removeEventListener("keydown", onKeyDown);
  emit("reading-change", false);
});
</script>

<template>
  <section class="essays-canvas" :class="{ reading: Boolean(activeEssay) }" aria-label="随笔">
    <!-- List Mode -->
    <div v-if="!activeEssay" class="essays-index">
      <header class="section-head">
        <div class="head-top">
          <h1 ref="headingRef" class="section-title">随笔</h1>
          <span class="section-count mono">{{ String(essays.length).padStart(2, "0") }}</span>
        </div>
        <p class="section-sub">慢一点写下来的长句子。</p>
      </header>

      <div class="essay-list">
        <button
          v-for="(item, idx) in essays"
          :key="item.slug"
          type="button"
          class="essay-row"
          :style="{ '--stagger': `${idx * 45}ms` }"
          @click="openEssay(item, $event)"
        >
          <span class="essay-date mono">{{ item.date }}</span>
          <span class="essay-content">
            <span class="essay-row-title">{{ item.title }}</span>
            <span class="essay-summary">{{ item.summary }}</span>
            <span class="essay-meta mono">{{ item.tag }} · 约 {{ item.readMinutes }} 分钟</span>
          </span>
          <span class="essay-arrow" aria-hidden="true">→</span>
        </button>
      </div>
    </div>

    <!-- Quiet Long-form Reading Sheet -->
    <article v-else class="essay-reader">
      <button type="button" class="back-list" @click="closeEssay">
        <span class="back-icon" aria-hidden="true">←</span>
        <span>返回随笔目录</span>
      </button>

      <header class="reader-head">
        <p class="reader-meta mono">
          <span>{{ activeEssay.date }}</span>
          <span>·</span>
          <span>{{ activeEssay.tag }}</span>
          <span>·</span>
          <span>约 {{ activeEssay.readMinutes }} 分钟</span>
        </p>
        <h1 ref="articleTitleRef" class="reader-title">{{ activeEssay.title }}</h1>
      </header>

      <div class="reader-body prose" v-html="activeEssay.html" />

      <footer class="reader-foot">
        <button type="button" class="back-list" @click="closeEssay">
          <span class="back-icon" aria-hidden="true">←</span>
          <span>回到全部随笔</span>
        </button>
      </footer>
    </article>
  </section>
</template>

<style scoped>
.essays-canvas {
  position: relative;
  min-height: 100vh;
  padding: 112px clamp(28px, 6vw, 88px) 104px;
}

.essays-index {
  max-width: 780px;
}

.section-head {
  margin-bottom: clamp(32px, 5.5vh, 52px);
}

.head-top {
  display: flex;
  align-items: baseline;
  gap: 14px;
  margin-bottom: 10px;
}

.section-title {
  margin: 0;
  display: inline-block;
  font-size: clamp(36px, 4.2vw, 52px);
  font-weight: 900;
  line-height: 1.08;
  letter-spacing: -0.025em;
  color: var(--ink);
}

.section-count {
  font-size: 12px;
  letter-spacing: 0.14em;
  color: var(--ink-muted);
}

.section-sub {
  margin: 0;
  font-size: 14px;
  color: var(--ink-muted);
}

.essay-list {
  display: flex;
  flex-direction: column;
  border-top: 1px solid var(--rule);
}

.essay-row {
  display: grid;
  grid-template-columns: 106px minmax(0, 1fr) auto;
  gap: 24px;
  align-items: start;
  width: 100%;
  text-align: left;
  padding: 28px 16px 28px 6px;
  border-bottom: 1px solid var(--rule);
  border-radius: 2px;
  transition: background-color 0.16s ease;
  animation: rowUp 0.4s var(--ease-morph) var(--stagger) both;
}

@keyframes rowUp {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.essay-row:hover {
  background: var(--surface-hover);
}

.essay-date {
  padding-top: 5px;
  font-size: 12px;
  color: var(--ink-muted);
}

.essay-content {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.essay-row-title {
  display: inline-block;
  font-size: clamp(20px, 2.2vw, 25px);
  font-weight: 800;
  line-height: 1.3;
  letter-spacing: -0.015em;
  color: var(--ink);
  transition: color 0.14s ease;
}

.essay-row:hover .essay-row-title {
  color: var(--accent);
}

.essay-summary {
  font-size: 14px;
  line-height: 1.72;
  color: var(--ink-secondary);
}

.essay-meta {
  font-size: 11.5px;
  color: var(--ink-muted);
}

.essay-arrow {
  padding-top: 5px;
  font-size: 18px;
  color: var(--ink-muted);
  opacity: 0.6;
  transition: transform 0.2s var(--ease-snap), color 0.15s ease, opacity 0.15s ease;
}

.essay-row:hover .essay-arrow {
  color: var(--accent);
  opacity: 1;
  transform: translateX(6px);
}

/* Serene Long-Form Reading Column */
.essay-reader {
  max-width: 660px;
  margin: 0 auto;
  animation: readerFade 0.34s var(--ease-morph) both;
}

@keyframes readerFade {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.back-list {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 10px 6px 2px;
  font-size: 13px;
  font-weight: 600;
  color: var(--ink-muted);
  border-radius: 3px;
  transition: color 0.14s ease, background-color 0.14s ease;
}

.back-list:hover {
  color: var(--accent);
  background: var(--surface-hover);
}

.back-icon {
  display: inline-block;
  transition: transform 0.18s var(--ease-snap);
}

.back-list:hover .back-icon {
  transform: translateX(-3px);
}

.reader-head {
  margin: 28px 0 38px;
  padding-bottom: 24px;
  border-bottom: 1px solid var(--rule);
}

.reader-meta {
  margin: 0 0 12px;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  font-size: 12px;
  color: var(--ink-muted);
}

.reader-title {
  margin: 0;
  display: inline-block;
  font-size: clamp(28px, 3.6vw, 40px);
  font-weight: 900;
  line-height: 1.24;
  letter-spacing: -0.02em;
  color: var(--ink);
}

.reader-body {
  font-family: var(--font-serif);
  font-size: 16.5px;
  line-height: 1.98;
  color: var(--ink);
}

.reader-foot {
  margin-top: 56px;
  padding-top: 24px;
  border-top: 1px solid var(--rule);
}

@media (max-width: 680px) {
  .essays-canvas {
    padding: 88px 20px 72px;
  }
  .essay-row {
    grid-template-columns: 1fr auto;
    gap: 8px 14px;
    padding: 22px 6px;
  }
  .essay-date {
    grid-column: 1 / -1;
    padding-top: 0;
  }
}
</style>
