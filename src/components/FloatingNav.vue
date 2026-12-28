<script setup lang="ts">
import type { ViewId } from "./SpatialPlane.vue";

const props = defineProps<{
  view: ViewId;
  theme: "light" | "dark";
  soundOn: boolean;
}>();

const emit = defineEmits<{
  (e: "navigate", target: ViewId, el?: HTMLElement | null): void;
  (e: "toggle-theme"): void;
  (e: "toggle-sound"): void;
}>();

const NAV_ITEMS: Array<{ id: Exclude<ViewId, "lobby">; label: string }> = [
  { id: "ramblings", label: "碎碎念" },
  { id: "works", label: "作品" },
  { id: "essays", label: "随笔" },
  { id: "now", label: "近况" },
];

function onNavClick(id: Exclude<ViewId, "lobby">, e: MouseEvent) {
  emit("navigate", id, e.currentTarget as HTMLElement);
}
</script>

<template>
  <header class="floating-nav" :class="{ 'is-lobby': props.view === 'lobby' }">
    <button
      type="button"
      class="brand-anchor"
      :aria-label="props.view === 'lobby' ? 'by107 首页' : '返回首页'"
      @click="emit('navigate', 'lobby')"
    >
      <span class="back-arrow" :class="{ visible: props.view !== 'lobby' }" aria-hidden="true">←</span>
      <span class="brand-name mono">by107</span>
      <span class="brand-dot" aria-hidden="true" />
    </button>

    <div class="nav-right">
      <nav
        v-if="props.view !== 'lobby'"
        class="inline-links"
        aria-label="主导航"
      >
        <button
          v-for="item in NAV_ITEMS"
          :key="item.id"
          type="button"
          class="nav-link"
          :class="{ active: props.view === item.id }"
          :aria-current="props.view === item.id ? 'page' : undefined"
          @click="onNavClick(item.id, $event)"
        >
          <span>{{ item.label }}</span>
          <span class="active-dot" aria-hidden="true" />
        </button>
      </nav>

      <div class="utility-controls">
        <button
          type="button"
          class="util-btn mono"
          :class="{ active: props.soundOn }"
          :title="props.soundOn ? '关闭微音效' : '开启微音效'"
          :aria-label="props.soundOn ? '关闭微音效' : '开启微音效'"
          @click="emit('toggle-sound')"
        >
          {{ props.soundOn ? "声·开" : "声·关" }}
        </button>

        <button
          type="button"
          class="util-btn theme-btn"
          :title="props.theme === 'light' ? '切到深岩蓝灰' : '切到瓷雾亮色'"
          :aria-label="props.theme === 'light' ? '切到深岩蓝灰' : '切到瓷雾亮色'"
          @click="emit('toggle-theme')"
        >
          <span class="theme-glyph" aria-hidden="true">{{ props.theme === "light" ? "◐" : "◑" }}</span>
        </button>
      </div>
    </div>
  </header>
</template>

<style scoped>
/* Borderless floating corner anchors — zero full-width bar box */
.floating-nav {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 40;
  padding: 26px clamp(24px, 4.5vw, 56px);
  display: flex;
  align-items: center;
  justify-content: space-between;
  pointer-events: none;
}

.brand-anchor,
.nav-right {
  pointer-events: auto;
}

.brand-anchor {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 10px 6px 4px;
  border-radius: 3px;
  transition: background-color 0.16s ease, color 0.16s ease;
}

.brand-anchor:hover {
  background-color: var(--surface-hover);
}

.back-arrow {
  display: inline-block;
  font-size: 14px;
  color: var(--accent);
  width: 0;
  opacity: 0;
  overflow: hidden;
  transform: translateX(4px);
  transition: width 0.24s var(--ease-morph), opacity 0.2s ease, transform 0.24s var(--ease-morph);
}

.back-arrow.visible {
  width: 15px;
  opacity: 1;
  transform: translateX(0);
}

.brand-anchor:hover .back-arrow.visible {
  transform: translateX(-3px);
}

.brand-name {
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: var(--ink);
}

.brand-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--accent);
  opacity: 0.9;
}

.nav-right {
  display: inline-flex;
  align-items: center;
  gap: clamp(16px, 3vw, 34px);
}

.inline-links {
  display: inline-flex;
  align-items: center;
  gap: clamp(6px, 1.4vw, 14px);
  animation: navFadeIn 0.28s var(--ease-morph) both;
}

@keyframes navFadeIn {
  from {
    opacity: 0;
    transform: translateY(-4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.nav-link {
  position: relative;
  padding: 6px 10px 10px;
  font-size: 13.5px;
  font-weight: 500;
  letter-spacing: 0.04em;
  color: var(--ink-muted);
  border-radius: 3px;
  transition: color 0.14s ease, background-color 0.14s ease;
}

.nav-link:hover {
  color: var(--ink);
  background: var(--surface-hover);
}

.nav-link.active {
  color: var(--ink);
  font-weight: 700;
}

.active-dot {
  position: absolute;
  left: 50%;
  bottom: 2px;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--accent);
  transform: translateX(-50%) scale(0);
  opacity: 0;
  transition: transform 0.22s var(--ease-snap), opacity 0.18s ease;
}

.nav-link.active .active-dot {
  transform: translateX(-50%) scale(1);
  opacity: 1;
}

.utility-controls {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.util-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 30px;
  padding: 0 9px;
  font-size: 11.5px;
  letter-spacing: 0.04em;
  color: var(--ink-muted);
  border-radius: 3px;
  transition: color 0.15s ease, background-color 0.15s ease;
}

.util-btn:hover {
  color: var(--ink);
  background: var(--surface-hover);
}

.util-btn.active {
  color: var(--accent);
}

.theme-btn {
  width: 30px;
  padding: 0;
}

.theme-glyph {
  font-size: 15px;
  line-height: 1;
}

@media (max-width: 680px) {
  .floating-nav {
    padding: 18px 18px;
  }
  .inline-links {
    gap: 2px;
  }
  .nav-link {
    padding: 6px 7px 10px;
    font-size: 13px;
  }
  .util-btn:not(.theme-btn) {
    display: none;
  }
}
</style>
