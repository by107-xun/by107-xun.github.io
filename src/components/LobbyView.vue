<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import type { EssayItem, NowProfile, RamblingItem, WorkItem } from "../lib/content";
import type { ViewId } from "./SpatialPlane.vue";

const props = defineProps<{
  profile: NowProfile;
  ramblings: RamblingItem[];
  works: WorkItem[];
  essays: EssayItem[];
  hasInteractedWithCat: boolean;
}>();

const emit = defineEmits<{
  (e: "navigate", target: ViewId, titleEl: HTMLElement | null): void;
  (e: "hover-preview", target: ViewId | null): void;
}>();

interface EntrySpec {
  id: Exclude<ViewId, "lobby">;
  num: string;
  zh: string;
  en: string;
  meta: string;
}

const entries: EntrySpec[] = [
  {
    id: "ramblings",
    num: "01",
    zh: "碎碎念",
    en: "RAMBLINGS",
    meta: `${props.ramblings.length} 条碎片`,
  },
  {
    id: "works",
    num: "02",
    zh: "作品",
    en: "WORKS",
    meta: `${props.works.length} 件造物`,
  },
  {
    id: "essays",
    num: "03",
    zh: "随笔",
    en: "ESSAYS",
    meta: `${props.essays.length} 篇长文`,
  },
  {
    id: "now",
    num: "04",
    zh: "近况",
    en: "NOW",
    meta: props.profile.updated,
  },
];

const hoveredIndex = ref<number | null>(null);
const keyboardIndex = ref<number>(0);
const titleRefs = ref<Record<string, HTMLElement | null>>({});

function setTitleRef(id: string, el: unknown) {
  titleRefs.value[id] = el instanceof HTMLElement ? el : null;
}

function onEnter(idx: number) {
  hoveredIndex.value = idx;
  keyboardIndex.value = idx;
  emit("hover-preview", entries[idx].id);
}

function onLeave() {
  hoveredIndex.value = null;
  emit("hover-preview", null);
}

function onSelect(entry: EntrySpec) {
  emit("hover-preview", null);
  emit("navigate", entry.id, titleRefs.value[entry.id] || null);
}

function onKeyDown(e: KeyboardEvent) {
  const tag = (e.target as HTMLElement | null)?.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA") return;
  if (e.key === "ArrowDown" || e.key === "j") {
    e.preventDefault();
    keyboardIndex.value = (keyboardIndex.value + 1) % entries.length;
    hoveredIndex.value = keyboardIndex.value;
    emit("hover-preview", entries[keyboardIndex.value].id);
  } else if (e.key === "ArrowUp" || e.key === "k") {
    e.preventDefault();
    keyboardIndex.value = (keyboardIndex.value - 1 + entries.length) % entries.length;
    hoveredIndex.value = keyboardIndex.value;
    emit("hover-preview", entries[keyboardIndex.value].id);
  } else if (e.key === "Enter" && hoveredIndex.value !== null) {
    e.preventDefault();
    onSelect(entries[hoveredIndex.value]);
  }
}

onMounted(() => window.addEventListener("keydown", onKeyDown));
onBeforeUnmount(() => {
  window.removeEventListener("keydown", onKeyDown);
  emit("hover-preview", null);
});
</script>

<template>
  <section class="lobby-canvas" aria-label="首页">
    <!-- Left open space frames the live 2.5D Black-Cat particle sculpture -->
    <div class="sculpture-stage">
      <div class="sculpture-caption">
        <p class="tagline">{{ profile.tagline }}</p>
        <p class="cat-hint mono" :class="{ faded: hasInteractedWithCat }">
          轻拂粒子 · 点击小黑猫
        </p>
      </div>
    </div>

    <!-- Right side: unboxed monumental typography with clear Don Norman signifiers -->
    <nav class="poster-menu" aria-label="站点入口" @mouseleave="onLeave">
      <button
        v-for="(entry, idx) in entries"
        :key="entry.id"
        type="button"
        class="menu-row"
        :class="{
          'is-focused': hoveredIndex === idx,
          'is-dimmed': hoveredIndex !== null && hoveredIndex !== idx,
        }"
        :style="{ '--stagger': `${idx * 55}ms` }"
        @mouseenter="onEnter(idx)"
        @focus="onEnter(idx)"
        @click="onSelect(entry)"
      >
        <span class="focus-bar" aria-hidden="true" />
        <span class="row-num display-num">{{ entry.num }}</span>

        <span class="row-core">
          <span class="row-zh" :ref="(el) => setTitleRef(entry.id, el)">{{ entry.zh }}</span>
          <span class="row-sub">
            <span class="row-en display-num">{{ entry.en }}</span>
            <span class="row-sep" aria-hidden="true">·</span>
            <span class="row-meta mono">{{ entry.meta }}</span>
          </span>
        </span>

        <span class="row-arrow" aria-hidden="true">→</span>
      </button>
    </nav>
  </section>
</template>

<style scoped>
.lobby-canvas {
  position: relative;
  min-height: 100vh;
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(320px, 0.95fr);
  align-items: center;
  padding: 96px clamp(28px, 5.5vw, 76px) 56px;
  pointer-events: none;
}

.sculpture-stage {
  align-self: end;
  padding-bottom: clamp(16px, 4vh, 44px);
  pointer-events: none;
}

.sculpture-caption {
  max-width: 340px;
  animation: gentleRise 0.62s var(--ease-morph) 0.15s both;
}

.tagline {
  margin: 0 0 8px;
  font-size: 14.5px;
  font-weight: 400;
  color: var(--ink-secondary);
  letter-spacing: 0.02em;
}

.cat-hint {
  margin: 0;
  font-size: 11px;
  letter-spacing: 0.12em;
  color: var(--ink-muted);
  transition: opacity 0.6s ease;
}

.cat-hint.faded {
  opacity: 0.35;
}

/* Right monumental unboxed menu */
.poster-menu {
  pointer-events: auto;
  display: flex;
  flex-direction: column;
  gap: clamp(10px, 2vh, 22px);
  justify-self: start;
  width: min(100%, 490px);
  padding-left: clamp(8px, 3vw, 48px);
}

.menu-row {
  position: relative;
  display: grid;
  grid-template-columns: 36px 1fr auto;
  align-items: baseline;
  gap: 16px;
  width: 100%;
  text-align: left;
  padding: 16px 20px 16px 22px;
  border-radius: 3px;
  transition:
    transform 0.26s var(--ease-snap),
    opacity 0.22s ease,
    background-color 0.18s ease;
  animation: rowReveal 0.58s var(--ease-morph) var(--stagger) both;
}

.menu-row:hover,
.menu-row.is-focused {
  transform: translate3d(12px, 0, 0);
  background: var(--surface-hover);
}

.menu-row.is-dimmed {
  opacity: 0.4;
}

.focus-bar {
  position: absolute;
  left: 0;
  top: 16px;
  bottom: 16px;
  width: 2.5px;
  background: var(--accent);
  transform: scaleY(0);
  transform-origin: center;
  transition: transform 0.24s var(--ease-snap);
}

.menu-row.is-focused .focus-bar {
  transform: scaleY(1);
}

.row-num {
  font-size: 16px;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: var(--ink-muted);
  transition: color 0.16s ease;
}

.menu-row.is-focused .row-num {
  color: var(--accent);
}

.row-core {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.row-zh {
  display: inline-block;
  font-size: clamp(32px, 4.1vw, 52px);
  font-weight: 900;
  line-height: 1.08;
  letter-spacing: -0.025em;
  color: var(--ink);
  transition: color 0.16s ease;
}

.row-sub {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--ink-muted);
}

.row-en {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.16em;
}

.row-sep {
  opacity: 0.45;
}

.row-meta {
  font-size: 11px;
  letter-spacing: 0.04em;
}

/* Always-present subtle signifier so clickability never requires guessing */
.row-arrow {
  align-self: center;
  font-size: 20px;
  color: var(--ink-muted);
  opacity: 0.55;
  transform: translateX(0);
  transition: transform 0.24s var(--ease-snap), color 0.16s ease, opacity 0.16s ease;
}

.menu-row.is-focused .row-arrow {
  color: var(--accent);
  opacity: 1;
  transform: translateX(5px);
}

@keyframes rowReveal {
  from {
    opacity: 0;
    transform: translate3d(20px, 10px, 0);
  }
  to {
    opacity: 1;
    transform: translate3d(0, 0, 0);
  }
}

@keyframes gentleRise {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (max-width: 860px) {
  .lobby-canvas {
    grid-template-columns: 1fr;
    align-items: end;
    padding: 80px 20px 36px;
  }
  .sculpture-stage {
    align-self: start;
    padding-top: 40vh;
    padding-bottom: 14px;
  }
  .poster-menu {
    width: 100%;
    padding-left: 0;
    gap: 6px;
  }
  .menu-row {
    padding: 12px 14px 12px 16px;
  }
  .row-zh {
    font-size: 32px;
  }
}
</style>
