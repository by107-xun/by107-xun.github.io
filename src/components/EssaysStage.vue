<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import type { EssayItem } from "../lib/content";
import { playTacticalClick } from "../lib/sound";

defineProps<{
  essays: EssayItem[];
}>();

const activeEssay = ref<EssayItem | null>(null);
const progress = ref(0);
const scrollRef = ref<HTMLElement | null>(null);

function openEssay(essay: EssayItem) {
  activeEssay.value = essay;
  progress.value = 0;
  playTacticalClick(720);
}

function closeEssay() {
  activeEssay.value = null;
}

function onScroll() {
  const el = scrollRef.value;
  if (!el) return;
  const max = Math.max(1, el.scrollHeight - el.clientHeight);
  progress.value = Math.min(1, Math.max(0, el.scrollTop / max));
}

function onKey(e: KeyboardEvent) {
  if (e.key === "Escape" && activeEssay.value) closeEssay();
}

onMounted(() => window.addEventListener("keydown", onKey));
onBeforeUnmount(() => window.removeEventListener("keydown", onKey));
</script>

<template>
  <section class="stage-view">
    <div class="doc-wrap">
      <header class="stage-head stagger-in">
        <div>
          <div class="stage-kicker mono">STAGE 03 // ARCHIVES</div>
          <h1 class="stage-h1">随笔</h1>
        </div>
        <span class="mono doc-count">{{ String(essays.length).padStart(2, "0") }} RECORDS</span>
      </header>

      <div class="doc-list">
        <button
          v-for="(essay, idx) in essays"
          :key="essay.slug"
          type="button"
          class="doc-row stagger-in"
          :style="{ animationDelay: `${idx * 65}ms` }"
          @click="openEssay(essay)"
        >
          <span class="doc-code display">DOC-{{ String(idx + 1).padStart(2, "0") }}</span>
          <span class="doc-main">
            <span class="doc-title">{{ essay.title }}</span>
            <span class="doc-summary">{{ essay.summary }}</span>
          </span>
          <span class="doc-meta mono">
            <span>{{ essay.tag }}</span>
            <span>{{ essay.date }}</span>
            <span>{{ essay.readMinutes }} MIN</span>
          </span>
          <span class="doc-arrow mono">→</span>
        </button>
      </div>
    </div>

    <Teleport to="body">
      <Transition name="reader-cut">
        <div
          v-if="activeEssay"
          class="reader-mask"
          role="dialog"
          aria-modal="true"
          :aria-label="activeEssay.title"
          @click.self="closeEssay"
        >
          <div class="reader-sheet">
            <div class="reader-bar" :style="{ transform: `scaleX(${progress})` }" />
            <header class="reader-top">
              <div class="mono reader-meta">
                <span>{{ activeEssay.tag }}</span>
                <span>/</span>
                <span>{{ activeEssay.date }}</span>
                <span>/</span>
                <span>{{ activeEssay.readMinutes }} MIN</span>
              </div>
              <button type="button" class="tac-btn close-btn" @click="closeEssay">
                关闭 (ESC)
              </button>
            </header>

            <div ref="scrollRef" class="reader-body" @scroll="onScroll">
              <article class="reader-inner">
                <h1 class="article-h1">{{ activeEssay.title }}</h1>
                <p class="article-lead">{{ activeEssay.summary }}</p>
                <div class="article-rule" />
                <div class="prose article-prose" v-html="activeEssay.html" />
              </article>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </section>
</template>

<style scoped>
.stage-view {
  min-height: calc(100vh - 52px);
  padding: 44px clamp(20px, 5vw, 64px) 110px;
}

.doc-wrap {
  width: min(1060px, 100%);
  margin: 0 auto;
}

.stage-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  padding-bottom: 20px;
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

.doc-count {
  font-size: 11.5px;
  letter-spacing: 0.16em;
  color: var(--ink-dim);
}

.doc-list {
  display: flex;
  flex-direction: column;
  border-top: 1px solid var(--line);
}

.doc-row {
  display: grid;
  grid-template-columns: 104px minmax(0, 1fr) auto 28px;
  gap: 20px;
  align-items: center;
  padding: 24px 18px;
  border: 0;
  border-bottom: 1px solid var(--line);
  background: transparent;
  text-align: left;
  transition: background-color 0.16s ease, color 0.16s ease, padding-left 0.24s var(--ease-overshoot);
}

.doc-row:hover {
  background: var(--contrast);
  color: var(--contrast-ink);
  padding-left: 26px;
}

.doc-code {
  font-size: 1.55rem;
  font-weight: 800;
  letter-spacing: 0.05em;
  color: var(--crimson);
}

.doc-main {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.doc-title {
  font-size: 1.24rem;
  font-weight: 700;
  line-height: 1.35;
}

.doc-summary {
  font-size: 14px;
  color: var(--ink-dim);
  line-height: 1.6;
}

.doc-row:hover .doc-summary,
.doc-row:hover .doc-meta {
  color: inherit;
  opacity: 0.78;
}

.doc-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 3px;
  font-size: 11px;
  letter-spacing: 0.1em;
  color: var(--ink-dim);
}

.doc-arrow {
  font-size: 18px;
  font-weight: 700;
  color: var(--crimson);
}

/* Quiet Editorial Reader */
.reader-mask {
  position: fixed;
  inset: 0;
  z-index: 170;
  background: rgba(8, 9, 11, 0.78);
  display: flex;
  justify-content: flex-end;
}

.reader-sheet {
  position: relative;
  width: min(760px, 100vw);
  height: 100%;
  background: var(--bg);
  border-left: 2px solid var(--crimson);
  display: flex;
  flex-direction: column;
}

.reader-bar {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: var(--crimson);
  transform-origin: left;
  z-index: 4;
}

.reader-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 28px;
  border-bottom: 1px solid var(--line);
}

.reader-meta {
  display: flex;
  gap: 8px;
  font-size: 11.5px;
  letter-spacing: 0.1em;
  color: var(--ink-dim);
}

.close-btn {
  height: 32px;
  padding: 0 12px;
  font-size: 12px;
}

.reader-body {
  flex: 1;
  overflow-y: auto;
  padding: 38px 28px 80px;
}

.reader-inner {
  max-width: 62ch;
  margin: 0 auto;
}

.article-h1 {
  margin: 0 0 12px;
  font-family: var(--font-serif);
  font-size: clamp(1.6rem, 3vw, 2.15rem);
  line-height: 1.32;
}

.article-lead {
  margin: 0;
  font-size: 15px;
  color: var(--ink-dim);
  line-height: 1.7;
}

.article-rule {
  height: 1px;
  background: var(--line-strong);
  margin: 24px 0 28px;
}

.article-prose {
  font-family: var(--font-serif);
}

.reader-cut-enter-active {
  transition: opacity 0.22s ease;
}
.reader-cut-leave-active {
  transition: opacity 0.14s ease;
}
.reader-cut-enter-active .reader-sheet {
  transition: transform 0.34s var(--ease-overshoot);
}
.reader-cut-leave-active .reader-sheet {
  transition: transform 0.16s var(--ease-exit);
}

.reader-cut-enter-from,
.reader-cut-leave-to {
  opacity: 0;
}

.reader-cut-enter-from .reader-sheet,
.reader-cut-leave-to .reader-sheet {
  transform: translateX(48px);
}

@media (max-width: 760px) {
  .doc-row {
    grid-template-columns: 1fr;
    gap: 8px;
    padding: 18px 10px;
  }
  .doc-meta {
    flex-direction: row;
    gap: 10px;
  }
  .doc-arrow {
    display: none;
  }
}
</style>
