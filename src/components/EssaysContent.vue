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

const activeEssay = ref<EssayItem | null>(null);
const hoveredSlug = ref<string | null>(null);
const readerTitleRef = ref<HTMLElement | null>(null);

async function openEssay(essay: EssayItem, ev: MouseEvent) {
  const row = ev.currentTarget as HTMLElement | null;
  const titleEl = row?.querySelector<HTMLElement>(".essay-title") || null;
  captureSharedMorph("essay-reader-title", titleEl);

  activeEssay.value = essay;
  emit("reading-change", true);
  emit("tick");
  await nextTick();
  playSharedMorphLanding("essay-reader-title", readerTitleRef.value);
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

onMounted(() => window.addEventListener("keydown", onKeyDown));
onBeforeUnmount(() => {
  window.removeEventListener("keydown", onKeyDown);
  emit("reading-change", false);
});
</script>

<template>
  <section class="essays-stage" aria-label="长笺">
    <!-- Right-aligned monumental ultra-light essay index -->
    <div
      v-if="!activeEssay"
      class="essays-index clean-scroll"
      @mouseleave="hoveredSlug = null"
    >
      <div class="index-inner">
        <p class="index-caption mono">ALTAIR · 长笺 · 慢一点写下来的长句子</p>

        <template v-if="essays.length">
          <button
            v-for="(item, idx) in essays"
            :key="item.slug"
            type="button"
            class="essay-item"
            :class="{
              'is-hovered': hoveredSlug === item.slug,
              'is-dimmed': hoveredSlug !== null && hoveredSlug !== item.slug,
            }"
            :style="{ '--stagger': `${idx * 55}ms` }"
            @mouseenter="hoveredSlug = item.slug"
            @focus="hoveredSlug = item.slug"
            @click="openEssay(item, $event)"
          >
            <span class="essay-title-line">
              <span class="essay-arrow" aria-hidden="true">→</span>
              <span class="essay-title">{{ item.title }}</span>
            </span>
            <span class="essay-meta mono">
              {{ item.date }} / {{ item.tag }} / 约 {{ item.readMinutes }} 分钟
            </span>
            <span class="essay-summary">{{ item.summary }}</span>
          </button>
        </template>

        <div v-else class="empty-state">
          <p class="empty-title">尚无长笺。</p>
          <p class="empty-sub">之后写下来的长句子，会安静地收在这里。</p>
        </div>
      </div>
    </div>

    <!-- Calm long-form Noto Serif SC reading sheet inside the gallery frame -->
    <article v-else class="essay-reader clean-scroll">
      <div class="reader-inner">
        <button type="button" class="back-btn" @click="closeEssay">
          <span class="back-arrow" aria-hidden="true">←</span>
          <span>返回长笺目录</span>
        </button>

        <header class="reader-head">
          <p class="reader-meta mono">
            {{ activeEssay.date }} · {{ activeEssay.tag }} · 约 {{ activeEssay.readMinutes }} 分钟
          </p>
          <h1 ref="readerTitleRef" class="reader-title">{{ activeEssay.title }}</h1>
        </header>

        <div class="reader-body prose" v-html="activeEssay.html" />

        <footer class="reader-foot">
          <button type="button" class="back-btn" @click="closeEssay">
            <span class="back-arrow" aria-hidden="true">←</span>
            <span>回到全部长笺</span>
          </button>
        </footer>
      </div>
    </article>
  </section>
</template>

<style scoped>
.essays-stage {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: flex-end;
  pointer-events: none;
}

.essays-index {
  pointer-events: auto;
  width: min(58vw, 680px);
  height: 100%;
  overflow-y: auto;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding: clamp(48px, 8vh, 88px) clamp(28px, 4.5vw, 58px);
}

.index-inner {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: clamp(34px, 5.4vh, 52px);
}

.index-caption {
  margin: 0;
  font-size: 10.5px;
  letter-spacing: 0.14em;
  color: var(--ink-muted);
}

.empty-state {
  text-align: right;
}

.empty-title {
  margin: 0 0 10px;
  font-family: var(--font-serif);
  font-size: clamp(22px, 2.4vw, 30px);
  font-weight: 300;
  letter-spacing: 0.08em;
  color: var(--ink);
}

.empty-sub {
  margin: 0;
  font-family: var(--font-serif);
  font-size: 13.5px;
  font-weight: 300;
  letter-spacing: 0.04em;
  color: var(--ink-muted);
}

.essay-item {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
  max-width: 560px;
  text-align: right;
  padding: 4px 0;
  transition: opacity 0.24s ease, transform 0.28s var(--ease-snap);
  animation: itemIn 0.54s var(--ease-morph) var(--stagger) both;
}

.essay-item.is-hovered {
  transform: translateX(-8px);
}

.essay-item.is-dimmed {
  opacity: 0.34;
}

.essay-title-line {
  display: inline-flex;
  align-items: baseline;
  gap: 12px;
}

.essay-arrow {
  font-size: 18px;
  font-weight: 300;
  color: var(--accent);
  opacity: 0;
  transform: translateX(6px);
  transition: opacity 0.2s ease, transform 0.24s var(--ease-snap);
}

.essay-item.is-hovered .essay-arrow {
  opacity: 1;
  transform: translateX(0);
}

.essay-title {
  display: inline-block;
  font-family: var(--font-serif);
  font-size: clamp(25px, 2.9vw, 36px);
  font-weight: 300;
  line-height: 1.28;
  letter-spacing: 0.02em;
  color: var(--ink);
  transition: color 0.18s ease;
}

.essay-item.is-hovered .essay-title {
  color: var(--accent);
}

.essay-meta {
  font-size: 11px;
  letter-spacing: 0.05em;
  color: var(--ink-muted);
}

.essay-summary {
  font-size: 13.5px;
  line-height: 1.75;
  color: var(--ink-secondary);
}

@keyframes itemIn {
  from {
    opacity: 0;
    transform: translate3d(16px, 0, 0);
  }
  to {
    opacity: 1;
    transform: translate3d(0, 0, 0);
  }
}

/* Long-form reading sheet */
.essay-reader {
  pointer-events: auto;
  width: min(72vw, 820px);
  height: 100%;
  overflow-y: auto;
  padding: clamp(48px, 8vh, 80px) clamp(28px, 5vw, 72px) clamp(64px, 10vh, 104px);
  mask-image: linear-gradient(to bottom, transparent 0%, black 5%, black 92%, transparent 100%);
  -webkit-mask-image: linear-gradient(to bottom, transparent 0%, black 5%, black 92%, transparent 100%);
}

.reader-inner {
  max-width: 620px;
  margin-left: auto;
  animation: readerIn 0.36s var(--ease-morph) both;
}

@keyframes readerIn {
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
  font-size: 12.5px;
  color: var(--ink-muted);
  transition: color 0.15s ease;
}

.back-btn:hover {
  color: var(--accent);
}

.back-arrow {
  transition: transform 0.18s var(--ease-snap);
}

.back-btn:hover .back-arrow {
  transform: translateX(-3px);
}

.reader-head {
  margin: 24px 0 34px;
  padding-bottom: 22px;
  border-bottom: 1px solid var(--rule);
}

.reader-meta {
  margin: 0 0 12px;
  font-size: 11.5px;
  letter-spacing: 0.06em;
  color: var(--ink-muted);
}

.reader-title {
  margin: 0;
  display: inline-block;
  font-family: var(--font-serif);
  font-size: clamp(25px, 2.9vw, 35px);
  font-weight: 400;
  line-height: 1.36;
  letter-spacing: 0.02em;
  color: var(--ink);
}

.reader-body {
  font-family: var(--font-serif);
  font-size: 15.5px;
  font-weight: 300;
  line-height: 2.08;
  letter-spacing: 0.02em;
  color: var(--ink);
}

.reader-foot {
  margin-top: 48px;
  padding-top: 20px;
  border-top: 1px solid var(--rule);
}

@media (max-width: 820px) {
  .essays-index,
  .essay-reader {
    width: 100%;
    height: auto;
    overflow: visible;
    padding: 20px 20px 56px;
    mask-image: none;
    -webkit-mask-image: none;
  }
  .index-inner {
    align-items: flex-start;
  }
  .essay-item {
    align-items: flex-start;
    text-align: left;
  }
}
</style>
