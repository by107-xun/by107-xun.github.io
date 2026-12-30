<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from "vue";
import type { EssayItem } from "../lib/content";
import { captureSharedMorph, playSharedMorphLanding } from "../lib/flip";
import type { SilkMode } from "../lib/silkParticles";

defineProps<{
  essays: EssayItem[];
}>();

const emit = defineEmits<{
  (e: "reading-change", reading: boolean): void;
  (e: "silk-change", mode: SilkMode | null): void;
  (e: "pulse", payload: { x: number; y: number }): void;
  (e: "tick"): void;
}>();

const activeEssay = ref<EssayItem | null>(null);
const hoveredSlug = ref<string | null>(null);
const readerTitleRef = ref<HTMLElement | null>(null);
const readerScrollRef = ref<HTMLElement | null>(null);
const readerBodyRef = ref<HTMLElement | null>(null);
const activeStageIdx = ref(0);

let scrollRaf = 0;

const activeMovement = computed(() => {
  const moves = activeEssay.value?.movements;
  if (!moves || !moves.length) return null;
  return moves[Math.min(activeStageIdx.value, moves.length - 1)] ?? null;
});

function syncStageFromScroll() {
  const essay = activeEssay.value;
  if (!essay || !essay.movements.length) return;
  const bodyEl = readerBodyRef.value;
  const scrollEl = readerScrollRef.value;
  if (!bodyEl || !scrollEl) return;

  const marks = Array.from(bodyEl.querySelectorAll<HTMLElement>(".essay-stage-mark[data-stage]"));
  if (!marks.length) return;

  const isMobile = window.innerWidth <= 820;
  let triggerY: number;
  let nearBottom = false;

  if (isMobile) {
    triggerY = window.innerHeight * 0.42;
    nearBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 48;
  } else {
    const rect = scrollEl.getBoundingClientRect();
    triggerY = rect.top + rect.height * 0.4;
    nearBottom = scrollEl.scrollTop + scrollEl.clientHeight >= scrollEl.scrollHeight - 44;
  }

  let nextIdx = 0;
  if (nearBottom) {
    nextIdx = marks.length - 1;
  } else {
    for (let i = 0; i < marks.length; i++) {
      if (marks[i].getBoundingClientRect().top <= triggerY) {
        nextIdx = i;
      }
    }
  }

  if (nextIdx !== activeStageIdx.value) {
    activeStageIdx.value = nextIdx;
    const targetStage = essay.movements[nextIdx]?.stage ?? null;
    emit("silk-change", targetStage);
  }
}

function onReaderScroll() {
  if (scrollRaf) return;
  scrollRaf = window.requestAnimationFrame(() => {
    scrollRaf = 0;
    syncStageFromScroll();
  });
}

function jumpToMovement(idx: number) {
  const essay = activeEssay.value;
  if (!essay || !essay.movements[idx]) return;
  activeStageIdx.value = idx;
  emit("silk-change", essay.movements[idx].stage);
  emit("tick");

  const bodyEl = readerBodyRef.value;
  const marks = bodyEl?.querySelectorAll<HTMLElement>(".essay-stage-mark[data-stage]");
  const target = marks?.[idx];
  if (target) {
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function onBodyClick(ev: MouseEvent) {
  const target = ev.target as HTMLElement | null;
  if (target?.closest("blockquote")) {
    emit("pulse", { x: ev.clientX, y: ev.clientY });
    emit("tick");
  }
}

function onEssayHover(item: EssayItem) {
  hoveredSlug.value = item.slug;
  if (!activeEssay.value && item.movements.length > 0) {
    emit("silk-change", item.movements[0].stage);
  }
}

function onListLeave() {
  hoveredSlug.value = null;
  if (!activeEssay.value) {
    emit("silk-change", null);
  }
}

async function openEssay(essay: EssayItem, ev: MouseEvent) {
  const row = ev.currentTarget as HTMLElement | null;
  const titleEl = row?.querySelector<HTMLElement>(".essay-title") || null;
  captureSharedMorph("essay-reader-title", titleEl);

  activeEssay.value = essay;
  activeStageIdx.value = 0;
  emit("reading-change", true);
  emit("silk-change", essay.movements[0]?.stage ?? null);
  emit("tick");

  await nextTick();
  playSharedMorphLanding("essay-reader-title", readerTitleRef.value);
  syncStageFromScroll();
}

function closeEssay() {
  activeEssay.value = null;
  activeStageIdx.value = 0;
  emit("reading-change", false);
  emit("silk-change", null);
  emit("tick");
}

function onKeyDown(e: KeyboardEvent) {
  if (e.key === "Escape" && activeEssay.value) {
    e.preventDefault();
    closeEssay();
  }
}

onMounted(() => {
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("scroll", onReaderScroll, { passive: true });
});

onBeforeUnmount(() => {
  window.cancelAnimationFrame(scrollRaf);
  window.removeEventListener("keydown", onKeyDown);
  window.removeEventListener("scroll", onReaderScroll);
  emit("reading-change", false);
  emit("silk-change", null);
});
</script>

<template>
  <section class="essays-stage" aria-label="长笺">
    <!-- Right-aligned monumental ultra-light essay index -->
    <div
      v-if="!activeEssay"
      class="essays-index clean-scroll"
      @mouseleave="onListLeave"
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
            @mouseenter="onEssayHover(item)"
            @focus="onEssayHover(item)"
            @click="openEssay(item, $event)"
          >
            <span class="essay-title-line">
              <span class="essay-arrow" aria-hidden="true">→</span>
              <span class="essay-title">{{ item.title }}</span>
            </span>
            <span class="essay-meta mono">
              {{ item.date }} / {{ item.tag }} / 约 {{ item.readMinutes }} 分钟
              <template v-if="item.movements.length"> / {{ item.movements.length }} 乐章粒子</template>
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

    <!-- Calm long-form Noto Serif SC reading sheet + left-void sculptural movement score -->
    <template v-else>
      <aside
        v-if="activeEssay.movements.length"
        class="movement-score"
        aria-label="粒子乐章导航"
      >
        <p class="score-kicker mono">PARTITA · 粒子随读</p>
        <Transition name="movement-label" mode="out-in">
          <p :key="activeMovement?.stage" class="score-current">
            {{ activeMovement?.label }}
          </p>
        </Transition>
        <div class="score-ticks" role="tablist" aria-label="切换粒子乐章">
          <button
            v-for="(mv, idx) in activeEssay.movements"
            :key="mv.stage"
            type="button"
            class="score-tick"
            :class="{ active: idx === activeStageIdx }"
            :title="mv.label"
            :aria-label="mv.label"
            :aria-selected="idx === activeStageIdx"
            @click="jumpToMovement(idx)"
          >
            <span class="tick-bar" />
          </button>
        </div>
      </aside>

      <article
        ref="readerScrollRef"
        class="essay-reader clean-scroll"
        @scroll.passive="onReaderScroll"
      >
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

          <div
            ref="readerBodyRef"
            class="reader-body prose"
            v-html="activeEssay.html"
            @click="onBodyClick"
          />

          <footer class="reader-foot">
            <button type="button" class="back-btn" @click="closeEssay">
              <span class="back-arrow" aria-hidden="true">←</span>
              <span>回到全部长笺</span>
            </button>
          </footer>
        </div>
      </article>
    </template>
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

/* Whisper-quiet sculptural movement score anchored bottom-left below nav */
.movement-score {
  position: absolute;
  left: clamp(26px, 4.2vw, 54px);
  bottom: clamp(54px, 6.5vh, 74px);
  z-index: 18;
  pointer-events: auto;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  animation: readerIn 0.5s var(--ease-morph) 0.12s both;
}

.score-kicker {
  margin: 0;
  font-size: 9.5px;
  letter-spacing: 0.16em;
  color: var(--ink-muted);
}

.score-current {
  margin: 0;
  font-family: var(--font-serif);
  font-size: 14px;
  font-weight: 300;
  letter-spacing: 0.14em;
  color: var(--ink);
}

.score-ticks {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 2px;
}

.score-tick {
  display: inline-flex;
  align-items: center;
  padding: 6px 0;
}

.tick-bar {
  display: block;
  width: 14px;
  height: 1.5px;
  background: var(--rule-strong);
  transition: width 0.28s var(--ease-snap), background-color 0.2s ease;
}

.score-tick:hover .tick-bar {
  background: var(--ink);
}

.score-tick.active .tick-bar {
  width: 28px;
  background: var(--accent);
}

.movement-label-enter-active,
.movement-label-leave-active {
  transition: opacity 0.24s ease, transform 0.26s var(--ease-morph);
}

.movement-label-enter-from {
  opacity: 0;
  transform: translateY(5px);
}

.movement-label-leave-to {
  opacity: 0;
  transform: translateY(-5px);
}

/* Long-form reading sheet */
.essay-reader {
  pointer-events: auto;
  width: min(56vw, 720px);
  height: 100%;
  overflow-y: auto;
  padding: clamp(48px, 8vh, 80px) clamp(28px, 5vw, 68px) clamp(88px, 14vh, 136px);
  mask-image: linear-gradient(to bottom, transparent 0%, black 5%, black 92%, transparent 100%);
  -webkit-mask-image: linear-gradient(to bottom, transparent 0%, black 5%, black 92%, transparent 100%);
}

.reader-inner {
  max-width: 580px;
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
  margin: 24px 0 38px;
  padding-bottom: 24px;
  border-bottom: 1px solid var(--rule);
}

.reader-meta {
  margin: 0 0 12px;
  font-size: 11px;
  letter-spacing: 0.08em;
  color: var(--ink-muted);
}

.reader-title {
  margin: 0;
  display: inline-block;
  font-family: var(--font-serif);
  font-size: clamp(25px, 2.85vw, 35px);
  font-weight: 400;
  line-height: 1.38;
  letter-spacing: 0.03em;
  color: var(--ink);
}

.reader-body {
  font-family: var(--font-serif);
  font-size: 15.5px;
  font-weight: 300;
  line-height: 2.15;
  letter-spacing: 0.028em;
  color: var(--ink);
}

.reader-body :deep(p) {
  margin: 0 0 1.55em;
  text-align: justify;
  text-justify: inter-ideograph;
}

.reader-body :deep(.essay-stage-mark) {
  scroll-margin-top: 44px;
  margin: 3.1em 0 1.35em;
  display: flex;
  align-items: center;
  gap: 12px;
}

.reader-body :deep(.essay-stage-mark:first-child) {
  margin-top: 0;
}

.reader-body :deep(.essay-stage-mark::before) {
  content: attr(data-label);
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 400;
  letter-spacing: 0.16em;
  color: var(--ink-muted);
  opacity: 0.78;
}

.reader-body :deep(.essay-stage-mark::after) {
  content: "";
  flex: 0 0 28px;
  height: 1px;
  background: var(--rule);
}

.reader-body :deep(blockquote) {
  position: relative;
  margin: 2em 0 1.4em;
  padding: 0.25em 0 0.25em 1.35em;
  border-left: 1.5px solid var(--accent);
  cursor: pointer;
  transition: border-color 0.2s ease, transform 0.24s var(--ease-snap);
}

.reader-body :deep(blockquote p) {
  margin: 0;
  text-align: left;
  font-family: var(--font-literary);
  font-style: italic;
  font-size: clamp(22px, 2.2vw, 27px);
  font-weight: 300;
  line-height: 1.5;
  letter-spacing: 0.02em;
  color: var(--ink);
  transition: color 0.2s ease;
}

.reader-body :deep(blockquote::after) {
  content: "· 轻点激起涟漪";
  display: block;
  margin-top: 6px;
  font-family: var(--font-mono);
  font-size: 9.5px;
  font-style: normal;
  letter-spacing: 0.12em;
  color: var(--ink-muted);
  opacity: 0;
  transform: translateX(-4px);
  transition: opacity 0.22s ease, transform 0.24s var(--ease-snap);
}

.reader-body :deep(blockquote:hover p) {
  color: var(--accent);
}

.reader-body :deep(blockquote:hover::after) {
  opacity: 0.72;
  transform: translateX(0);
}

/* Architectural breathing pause (fermata) */
.reader-body :deep(.prose-pause) {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  margin: 2.1em 0 2.3em;
}

.reader-body :deep(.prose-pause::before),
.reader-body :deep(.prose-pause::after) {
  content: "";
  width: 24px;
  height: 1px;
  background: var(--rule-strong);
  opacity: 0.55;
}

.reader-body :deep(.prose-pause span) {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--accent);
  opacity: 0.72;
}

.reader-body :deep(.prose-rule) {
  border: 0;
  height: 1px;
  width: 42px;
  margin: 2.6em 0;
  background: var(--rule-strong);
}

/* Quiet wry coda set apart after deliberate silence */
.reader-body :deep(.prose-coda) {
  margin-top: 3.4em;
  padding-top: 1.5em;
  border-top: 1px solid var(--rule);
  text-align: right;
  font-size: 14.5px;
  letter-spacing: 0.08em;
  color: var(--ink-secondary);
}

.reader-foot {
  margin-top: 52px;
  padding-top: 20px;
  border-top: 1px solid var(--rule);
}

@media (max-width: 820px) {
  .movement-score {
    display: none;
  }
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
  .reader-body :deep(p) {
    text-align: left;
  }
}
</style>
