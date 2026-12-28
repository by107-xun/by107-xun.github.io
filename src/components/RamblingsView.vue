<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import type { RamblingItem } from "../lib/content";
import { playSharedMorphLanding } from "../lib/flip";

const props = defineProps<{
  ramblings: RamblingItem[];
  moods: string[];
}>();

const emit = defineEmits<{
  (e: "pulse", payload: { x: number; y: number }): void;
  (e: "tick"): void;
}>();

const RESONANCE_KEY = "by107.resonance.v8";
const headingRef = ref<HTMLElement | null>(null);
const activeMood = ref("全部");
const counts = ref<Record<string, number>>(loadCounts());
const justClicked = ref<string | null>(null);

function loadCounts(): Record<string, number> {
  try {
    const raw = localStorage.getItem(RESONANCE_KEY);
    if (raw) return JSON.parse(raw) as Record<string, number>;
  } catch { /* noop */ }
  return {};
}

const filtered = computed(() => {
  if (activeMood.value === "全部") return props.ramblings;
  return props.ramblings.filter((r) => r.mood === activeMood.value);
});

function selectMood(mood: string) {
  if (mood === activeMood.value) return;
  activeMood.value = mood;
  emit("tick");
}

function formatDate(raw: string): { day: string; time: string } {
  const parts = raw.trim().split(/\s+/);
  const d = parts[0] || "";
  const shortDay = d.length >= 10 ? d.slice(5).replace("-", ".") : d;
  return { day: shortDay, time: parts[1] || "" };
}

function resonate(id: string, ev: MouseEvent) {
  counts.value = { ...counts.value, [id]: (counts.value[id] || 0) + 1 };
  justClicked.value = id;
  try {
    localStorage.setItem(RESONANCE_KEY, JSON.stringify(counts.value));
  } catch { /* noop */ }
  emit("pulse", { x: ev.clientX, y: ev.clientY });
  emit("tick");
  window.setTimeout(() => {
    if (justClicked.value === id) justClicked.value = null;
  }, 420);
}

onMounted(() => {
  playSharedMorphLanding("ramblings", headingRef.value);
});
</script>

<template>
  <section class="ramblings-canvas" aria-label="碎碎念">
    <div class="stream-column">
      <header class="section-head">
        <div class="head-top">
          <h1 ref="headingRef" class="section-title">碎碎念</h1>
          <span class="section-count mono">{{ String(filtered.length).padStart(2, "0") }}</span>
        </div>

        <div class="mood-bar" role="tablist" aria-label="按心境筛选">
          <button
            v-for="mood in moods"
            :key="mood"
            type="button"
            class="mood-btn"
            role="tab"
            :aria-selected="activeMood === mood"
            :class="{ active: activeMood === mood }"
            @click="selectMood(mood)"
          >
            <span>{{ mood }}</span>
            <span class="mood-dot" aria-hidden="true" />
          </button>
        </div>
      </header>

      <div class="stream-list">
        <article
          v-for="(item, idx) in filtered"
          :key="item.id"
          class="stream-entry"
          :style="{ '--stagger': `${Math.min(idx, 8) * 32}ms` }"
        >
          <div class="entry-gutter mono">
            <span class="entry-day">{{ formatDate(item.date).day }}</span>
            <span v-if="formatDate(item.date).time" class="entry-time">{{ formatDate(item.date).time }}</span>
          </div>

          <div class="entry-main">
            <div class="entry-meta mono">
              <span>{{ item.mood }}</span>
              <span class="meta-sep" aria-hidden="true">/</span>
              <span>{{ item.tag }}</span>
            </div>

            <div class="entry-body prose" v-html="item.html" />

            <div class="entry-foot">
              <button
                type="button"
                class="resonate-btn mono"
                :class="{
                  'has-count': (counts[item.id] || 0) > 0,
                  pop: justClicked === item.id,
                }"
                @click="resonate(item.id, $event)"
              >
                <span class="res-dot" aria-hidden="true" />
                <span>{{ (counts[item.id] || 0) > 0 ? `同感 · ${counts[item.id]}` : "同感" }}</span>
              </button>
            </div>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped>
.ramblings-canvas {
  position: relative;
  min-height: 100vh;
  padding: 112px clamp(28px, 6vw, 88px) 96px;
}

.stream-column {
  max-width: 720px;
}

.section-head {
  margin-bottom: clamp(36px, 6vh, 56px);
}

.head-top {
  display: flex;
  align-items: baseline;
  gap: 14px;
  margin-bottom: 20px;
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

/* Unboxed word filter bar with Don Norman cobalt-dot signifier */
.mood-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 20px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--rule);
}

.mood-btn {
  position: relative;
  padding: 4px 2px 10px;
  font-size: 13.5px;
  font-weight: 500;
  color: var(--ink-muted);
  transition: color 0.14s ease;
}

.mood-btn:hover {
  color: var(--ink);
}

.mood-btn.active {
  color: var(--ink);
  font-weight: 700;
}

.mood-dot {
  position: absolute;
  left: 50%;
  bottom: 0;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--accent);
  transform: translateX(-50%) scale(0);
  opacity: 0;
  transition: transform 0.18s var(--ease-snap), opacity 0.15s ease;
}

.mood-btn.active .mood-dot {
  transform: translateX(-50%) scale(1);
  opacity: 1;
}

/* Open-air vertical stream — zero rectangular card boxes */
.stream-list {
  display: flex;
  flex-direction: column;
  gap: 44px;
}

.stream-entry {
  display: grid;
  grid-template-columns: 78px minmax(0, 1fr);
  gap: 24px;
  align-items: start;
  animation: entryIn 0.36s var(--ease-morph) var(--stagger) both;
}

@keyframes entryIn {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.entry-gutter {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding-top: 3px;
  text-align: right;
}

.entry-day {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--ink-secondary);
}

.entry-time {
  font-size: 11px;
  color: var(--ink-muted);
}

.entry-main {
  padding-left: 24px;
  border-left: 1px solid var(--rule);
}

.entry-meta {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 8px;
  font-size: 11px;
  letter-spacing: 0.06em;
  color: var(--ink-muted);
}

.meta-sep {
  opacity: 0.45;
}

.entry-body {
  font-size: 15.5px;
  line-height: 1.82;
  color: var(--ink);
}

.entry-foot {
  margin-top: 12px;
}

.resonate-btn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 4px 8px 4px 2px;
  font-size: 11.5px;
  color: var(--ink-muted);
  border-radius: 2px;
  transition: color 0.14s ease, background-color 0.14s ease, transform 0.16s var(--ease-snap);
}

.resonate-btn:hover {
  color: var(--accent);
  background: var(--surface-hover);
}

.resonate-btn.has-count {
  color: var(--accent);
}

.resonate-btn.pop {
  transform: scale(1.06);
}

.res-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: currentColor;
  opacity: 0.65;
}

.resonate-btn.has-count .res-dot {
  opacity: 1;
}

@media (max-width: 680px) {
  .ramblings-canvas {
    padding: 88px 20px 72px;
  }
  .stream-entry {
    grid-template-columns: 1fr;
    gap: 6px;
  }
  .entry-gutter {
    flex-direction: row;
    gap: 10px;
    text-align: left;
  }
  .entry-main {
    padding-left: 14px;
  }
}
</style>
