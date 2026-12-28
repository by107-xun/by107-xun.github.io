<script setup lang="ts">
export type StageId = "lobby" | "ramblings" | "works" | "essays" | "now";
export type ThemeMode = "light" | "dark";

const props = defineProps<{
  activeStage: StageId;
  theme: ThemeMode;
  laserOn: boolean;
}>();

const emit = defineEmits<{
  (e: "navigate", stage: StageId, ev?: MouseEvent): void;
  (e: "toggle-theme"): void;
  (e: "toggle-laser"): void;
  (e: "replay-pv"): void;
}>();

const tabs: Array<{ id: StageId; code: string; label: string }> = [
  { id: "lobby", code: "00", label: "主屏" },
  { id: "ramblings", code: "01", label: "碎碎念" },
  { id: "works", code: "02", label: "作品" },
  { id: "essays", code: "03", label: "随笔" },
  { id: "now", code: "04", label: "此刻" },
];
</script>

<template>
  <header class="hud-top">
    <div class="hud-left">
      <button
        v-if="props.activeStage !== 'lobby'"
        type="button"
        class="hud-back mono"
        title="返回主屏 (0)"
        @click="emit('navigate', 'lobby', $event)"
      >
        ←
      </button>
      <button
        type="button"
        class="hud-brand"
        title="返回主屏 (0)"
        @click="emit('navigate', 'lobby', $event)"
      >
        <img src="/favicon.png" alt="" class="hud-cat-ic" />
        <span class="hud-brand-text display">BY107</span>
      </button>
    </div>

    <nav class="hud-tabs" aria-label="主菜单">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        type="button"
        class="hud-tab"
        :class="{ active: props.activeStage === tab.id }"
        @click="emit('navigate', tab.id, $event)"
      >
        <span class="tab-code mono">{{ tab.code }}</span>
        <span class="tab-label">{{ tab.label }}</span>
      </button>
    </nav>

    <div class="hud-actions">
      <button
        type="button"
        class="hud-util mono"
        title="重播开场动效"
        @click="emit('replay-pv')"
      >
        PV
      </button>

      <button
        type="button"
        class="hud-util"
        :class="{ 'is-laser': props.laserOn }"
        :title="props.laserOn ? '收起激光笔 (L)' : '逗猫激光笔 (L)'"
        @click="emit('toggle-laser')"
      >
        <span class="laser-pip" aria-hidden="true" />
        <span>{{ props.laserOn ? "收起" : "逗猫" }}</span>
      </button>

      <button
        type="button"
        class="hud-util mono"
        :title="props.theme === 'light' ? '切到暗黑模式' : '切到明亮模式'"
        @click="emit('toggle-theme')"
      >
        {{ props.theme === "light" ? "DARK ☾" : "LIGHT ☀" }}
      </button>

      <a
        href="https://github.com/by107-xun"
        target="_blank"
        rel="noopener noreferrer"
        class="hud-util mono"
        title="GitHub"
      >
        GH ↗
      </a>
    </div>
  </header>
</template>

<style scoped>
.hud-top {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 80;
  height: 52px;
  display: flex;
  align-items: stretch;
  justify-content: space-between;
  padding: 0 20px;
  background: color-mix(in srgb, var(--bg) 82%, transparent);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--line);
}

.hud-left {
  display: flex;
  align-items: center;
  gap: 6px;
}

.hud-back {
  width: 30px;
  height: 30px;
  border: 1px solid var(--line-strong);
  background: transparent;
  color: var(--ink);
  font-size: 14px;
  display: grid;
  place-items: center;
  transition: all 0.16s var(--ease-overshoot);
}

.hud-back:hover {
  background: var(--accent);
  border-color: var(--accent);
  color: var(--accent-ink);
  transform: translateX(-2px);
}

.hud-brand {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  border: 0;
  background: transparent;
  padding: 0 6px 0 0;
}

.hud-cat-ic {
  width: 22px;
  height: 22px;
  display: block;
}

.hud-brand-text {
  font-size: 21px;
  font-weight: 800;
  letter-spacing: 0.06em;
  line-height: 1;
}

.hud-tabs {
  display: flex;
  align-items: stretch;
  gap: 4px;
  overflow-x: auto;
  scrollbar-width: none;
}

.hud-tabs::-webkit-scrollbar {
  display: none;
}

.hud-tab {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: 0;
  background: transparent;
  padding: 0 13px;
  color: var(--ink-dim);
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
  transition: color 0.16s ease;
}

.hud-tab:hover {
  color: var(--ink);
}

.hud-tab.active {
  color: var(--ink);
  font-weight: 700;
}

.hud-tab::after {
  content: "";
  position: absolute;
  left: 10px;
  right: 10px;
  bottom: 0;
  height: 2px;
  background: var(--accent);
  transform: scaleX(0);
  transform-origin: center;
  transition: transform 0.24s var(--ease-overshoot);
}

.hud-tab.active::after {
  transform: scaleX(1);
}

.tab-code {
  font-size: 10.5px;
  opacity: 0.65;
}

.hud-actions {
  display: flex;
  align-items: center;
  gap: 6px;
}

.hud-util {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 30px;
  padding: 0 10px;
  border: 1px solid var(--line);
  background: transparent;
  color: var(--ink-secondary);
  font-size: 11.5px;
  font-weight: 600;
  transition:
    background-color 0.15s ease,
    color 0.15s ease,
    border-color 0.15s ease,
    transform 0.2s var(--ease-overshoot);
}

.hud-util:hover {
  border-color: var(--contrast);
  background: var(--contrast);
  color: var(--contrast-ink);
  transform: translateY(-1px);
}

.hud-util.is-laser {
  border-color: var(--accent);
  background: var(--accent);
  color: var(--accent-ink);
}

.laser-pip {
  width: 6px;
  height: 6px;
  background: var(--accent);
}

.hud-util.is-laser .laser-pip {
  background: var(--accent-ink);
}

@media (max-width: 780px) {
  .hud-top {
    padding: 0 10px;
  }
  .tab-code {
    display: none;
  }
  .hud-tab {
    padding: 0 8px;
    font-size: 12.5px;
  }
  .hud-util {
    padding: 0 8px;
    font-size: 11px;
  }
}
</style>
