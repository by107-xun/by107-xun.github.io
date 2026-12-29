<script setup lang="ts">
import { computed, ref } from "vue";
import type { RamblingItem } from "../lib/content";

const props = defineProps<{
  ramblings: RamblingItem[];
  moods: string[];
}>();

const emit = defineEmits<{
  (e: "pulse", payload: { x: number; y: number }): void;
  (e: "tick"): void;
}>();

const RESONANCE_KEY = "by107.resonance.v9";
const activeMood = ref("全部");
const counts = ref<Record<string, number>>(loadCounts());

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

function formatDate(raw: string): string {
  const parts = raw.trim().split(/\s+/);
  const d = parts[0] || "";
  const shortDay = d.length >= 10 ? d.slice(5).replace("-", ".") : d;
  return parts[1] ? `${shortDay} · ${parts[1]}` : shortDay;
}

function resonate(id: string, ev: MouseEvent) {
  counts.value = { ...counts.value, [id]: (counts.value[id] || 0) + 1 };
  try {
    localStorage.setItem(RESONANCE_KEY, JSON.stringify(counts.value));
  } catch { /* noop */ }
  emit("pulse", { x: ev.clientX, y: ev.clientY });
  emit("tick");
}
</script>

<template>
  <section class="ramblings-stage" aria-label="浮光">
    <div class="stream-scroll clean-scroll">
      <div class="stream-inner" :class="{ 'is-empty': !ramblings.length }">
        <p class="stream-kicker mono">SPICA · 浮光 · 零星念头与片刻碎片</p>
        <template v-if="ramblings.length">
          <header class="stream-head">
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
                <span class="mood-dot" aria-hidden="true" />
                <span>{{ mood }}</span>
              </button>
            </div>
            <span class="count-tag mono">{{ String(filtered.length).padStart(2, "0") }}</span>
          </header>

          <div class="notes-list">
            <article
              v-for="(item, idx) in filtered"
              :key="item.id"
              class="note-item"
              :style="{ '--stagger': `${Math.min(idx, 8) * 32}ms` }"
            >
              <div class="note-meta mono">
                <span>{{ formatDate(item.date) }}</span>
                <span class="sep">/</span>
                <span>{{ item.mood }} · {{ item.tag }}</span>
              </div>

              <div class="note-body prose" v-html="item.html" />

              <button
                type="button"
                class="resonate-btn mono"
                :class="{ active: (counts[item.id] || 0) > 0 }"
                @click="resonate(item.id, $event)"
              >
                <span class="res-dot" aria-hidden="true" />
                <span>{{ (counts[item.id] || 0) > 0 ? `同感 · ${counts[item.id]}` : "同感" }}</span>
              </button>
            </article>
          </div>
        </template>

        <div v-else class="empty-state">
          <p class="empty-title">尚未落笔。</p>
          <p class="empty-sub">等有想说的话，再慢慢留在这里。</p>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.ramblings-stage {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: flex-end;
  pointer-events: none;
}

.stream-scroll {
  pointer-events: auto;
  width: min(54vw, 600px);
  height: 100%;
  overflow-y: auto;
  padding: clamp(48px, 8vh, 84px) clamp(28px, 4.5vw, 58px) clamp(56px, 9vh, 96px);
  mask-image: linear-gradient(to bottom, transparent 0%, black 6%, black 91%, transparent 100%);
  -webkit-mask-image: linear-gradient(to bottom, transparent 0%, black 6%, black 91%, transparent 100%);
}

.stream-inner {
  width: 100%;
}

.stream-inner.is-empty {
  min-height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-end;
  text-align: right;
}

.empty-state {
  margin-top: 10px;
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

.stream-kicker {
  margin: 0 0 16px;
  font-size: 10px;
  letter-spacing: 0.14em;
  color: var(--ink-muted);
}

.stream-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding-bottom: 18px;
  margin-bottom: 36px;
  border-bottom: 1px solid var(--rule);
}

.mood-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 18px;
}

.mood-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: var(--ink-muted);
  transition: color 0.14s ease;
}

.mood-btn:hover,
.mood-btn.active {
  color: var(--ink);
}

.mood-dot {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--accent);
  opacity: 0;
  transform: scale(0);
  transition: opacity 0.16s ease, transform 0.2s var(--ease-snap);
}

.mood-btn.active .mood-dot {
  opacity: 1;
  transform: scale(1);
}

.count-tag {
  font-size: 11px;
  letter-spacing: 0.12em;
  color: var(--ink-muted);
}

.notes-list {
  display: flex;
  flex-direction: column;
  gap: 42px;
}

.note-item {
  animation: noteIn 0.42s var(--ease-morph) var(--stagger) both;
}

@keyframes noteIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.note-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
  font-size: 11px;
  letter-spacing: 0.05em;
  color: var(--ink-muted);
}

.sep {
  opacity: 0.4;
}

.note-body {
  font-family: var(--font-serif);
  font-size: 15px;
  font-weight: 300;
  line-height: 1.98;
  letter-spacing: 0.02em;
  color: var(--ink);
}

.resonate-btn {
  margin-top: 12px;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 3px 6px 3px 0;
  font-size: 11px;
  color: var(--ink-muted);
  transition: color 0.15s ease;
}

.resonate-btn:hover,
.resonate-btn.active {
  color: var(--accent);
}

.res-dot {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: currentColor;
}

@media (max-width: 820px) {
  .stream-scroll {
    width: 100%;
    height: auto;
    overflow: visible;
    padding: 20px 20px 56px;
    mask-image: none;
    -webkit-mask-image: none;
  }
}
</style>
