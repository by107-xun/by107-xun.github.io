<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import type { EssayItem } from "../lib/content";
import { playSoftChime } from "../lib/sound";

const props = defineProps<{
  essays: EssayItem[];
}>();

const activeEssay = ref<EssayItem | null>(null);
const readProgress = ref(0);
const readerBodyRef = ref<HTMLElement | null>(null);

function openEssay(essay: EssayItem) {
  activeEssay.value = essay;
  readProgress.value = 0;
  playSoftChime(523.25);
  document.body.style.overflow = "hidden";
}

function closeEssay() {
  activeEssay.value = null;
  document.body.style.overflow = "";
}

function onReaderScroll() {
  const el = readerBodyRef.value;
  if (!el) return;
  const max = Math.max(1, el.scrollHeight - el.clientHeight);
  readProgress.value = Math.min(1, Math.max(0, el.scrollTop / max));
}

function onKeyDown(e: KeyboardEvent) {
  if (e.key === "Escape" && activeEssay.value) {
    closeEssay();
  }
}

function onCardPointer(e: PointerEvent) {
  const el = e.currentTarget as HTMLElement;
  const rect = el.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width) * 100;
  const y = ((e.clientY - rect.top) / rect.height) * 100;
  el.style.setProperty("--mx", `${x.toFixed(1)}%`);
  el.style.setProperty("--my", `${y.toFixed(1)}%`);
}

onMounted(() => window.addEventListener("keydown", onKeyDown));
onBeforeUnmount(() => {
  window.removeEventListener("keydown", onKeyDown);
  document.body.style.overflow = "";
});
</script>

<template>
  <section id="essays" class="section-block">
    <div class="wrap">
      <div class="essays-head reveal-up">
        <div class="section-eyebrow">
          <span class="pulse-dot" />
          ESSAYS &amp; FIELD NOTES
        </div>
        <h2 class="section-title">长随笔与杂记</h2>
        <p class="section-lead">
          把偶尔想深了一点的念头慢慢展开。直接往 <code>content/essays/</code> 扔一个 Markdown 文件就会自动出现在这里。
        </p>
      </div>

      <div class="essay-grid">
        <button
          v-for="essay in props.essays"
          :key="essay.slug"
          type="button"
          class="kinetic-card essay-card reveal-up"
          @pointermove="onCardPointer"
          @click="openEssay(essay)"
        >
          <div class="essay-top">
            <span class="essay-tag">{{ essay.tag }}</span>
            <span class="essay-meta">{{ essay.date }} · 约 {{ essay.readMinutes }} 分钟</span>
          </div>
          <h3 class="essay-title">{{ essay.title }}</h3>
          <p class="essay-summary">{{ essay.summary }}</p>
          <span class="essay-read-more">
            进入阅读室 <span class="arrow" aria-hidden="true">→</span>
          </span>
        </button>
      </div>
    </div>

    <Teleport to="body">
      <Transition name="drawer-slide">
        <div
          v-if="activeEssay"
          class="reader-backdrop"
          role="dialog"
          aria-modal="true"
          :aria-label="activeEssay.title"
          @click.self="closeEssay"
        >
          <div class="reader-drawer">
            <div
              class="reader-progress"
              :style="{ transform: `scaleX(${readProgress})` }"
            />
            <header class="reader-header">
              <div class="reader-meta-row">
                <span class="essay-tag">{{ activeEssay.tag }}</span>
                <span class="essay-meta">
                  {{ activeEssay.date }} · 约 {{ activeEssay.readMinutes }} 分钟阅读
                </span>
              </div>
              <button
                type="button"
                class="pill-btn close-reader"
                @click="closeEssay"
              >
                收起 (Esc)
              </button>
            </header>

            <div
              ref="readerBodyRef"
              class="reader-scroll"
              @scroll="onReaderScroll"
            >
              <article class="reader-article">
                <h1 class="reader-title">{{ activeEssay.title }}</h1>
                <p class="reader-lead">{{ activeEssay.summary }}</p>
                <div class="reader-divider" />
                <div class="prose" v-html="activeEssay.html" />
              </article>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </section>
</template>

<style scoped>
.essays-head {
  margin-bottom: 34px;
}

.essays-head code {
  font-family: var(--font-mono);
  font-size: 0.9em;
  padding: 2px 6px;
  border-radius: 6px;
  background: var(--accent-soft);
  color: var(--accent-primary);
}

.essay-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
}

.essay-card {
  text-align: left;
  padding: 26px 28px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.essay-card:hover {
  transform: translateY(-4px);
}

.essay-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
}

.essay-tag {
  font-family: var(--font-mono);
  font-size: 11.5px;
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--accent-soft);
  color: var(--accent-primary);
}

.essay-meta {
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--ink-muted);
}

.essay-title {
  margin: 4px 0 0;
  font-family: var(--font-serif);
  font-size: 1.38rem;
  font-weight: 600;
  line-height: 1.42;
  color: var(--ink-primary);
}

.essay-summary {
  margin: 0;
  font-size: 14.5px;
  line-height: 1.78;
  color: var(--ink-muted);
  flex: 1;
}

.essay-read-more {
  margin-top: 8px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--accent-primary);
}

.essay-read-more .arrow {
  transition: transform 0.26s var(--ease-bounce);
}

.essay-card:hover .arrow {
  transform: translateX(6px);
}

/* Slide-over reading room */
.reader-backdrop {
  position: fixed;
  inset: 0;
  z-index: 90;
  background: rgba(5, 8, 14, 0.72);
  backdrop-filter: blur(10px);
  display: flex;
  justify-content: flex-end;
}

.reader-drawer {
  position: relative;
  width: min(760px, 100vw);
  height: 100%;
  background: var(--bg-void);
  border-left: 1px solid var(--border-subtle);
  display: flex;
  flex-direction: column;
  box-shadow: -20px 0 60px rgba(0, 0, 0, 0.45);
}

.reader-progress {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, var(--accent-primary), var(--accent-warm));
  transform-origin: left;
  z-index: 5;
}

.reader-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 18px 28px;
  border-bottom: 1px solid var(--border-subtle);
  background: var(--surface-strong);
  backdrop-filter: blur(16px);
}

.reader-meta-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.close-reader {
  height: 34px;
  padding: 0 14px;
  font-size: 12.5px;
}

.reader-scroll {
  flex: 1;
  overflow-y: auto;
  padding: 36px 28px 80px;
}

.reader-article {
  max-width: 64ch;
  margin: 0 auto;
}

.reader-title {
  margin: 0 0 14px;
  font-family: var(--font-serif);
  font-size: clamp(1.65rem, 3.2vw, 2.25rem);
  line-height: 1.32;
  color: var(--ink-primary);
}

.reader-lead {
  margin: 0;
  font-size: 15.5px;
  line-height: 1.78;
  color: var(--ink-muted);
}

.reader-divider {
  height: 1px;
  margin: 26px 0 28px;
  background: linear-gradient(90deg, var(--border-strong), var(--border-subtle), transparent);
}

.drawer-slide-enter-active,
.drawer-slide-leave-active {
  transition: opacity 0.28s ease;
}

.drawer-slide-enter-active .reader-drawer,
.drawer-slide-leave-active .reader-drawer {
  transition: transform 0.38s var(--ease-spring);
}

.drawer-slide-enter-from,
.drawer-slide-leave-to {
  opacity: 0;
}

.drawer-slide-enter-from .reader-drawer,
.drawer-slide-leave-to .reader-drawer {
  transform: translateX(48px);
}

@media (max-width: 820px) {
  .essay-grid {
    grid-template-columns: 1fr;
  }
  .reader-header {
    padding: 14px 18px;
  }
  .reader-scroll {
    padding: 24px 18px 64px;
  }
}
</style>
