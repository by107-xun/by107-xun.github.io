<script setup lang="ts">
export type StageId = "lobby" | "ramblings" | "works" | "essays" | "now";
export type ThemeMode = "dark" | "light";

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
    <button
      type="button"
      class="hud-brand"
      title="返回主屏 (0)"
      @click="emit('navigate', 'lobby', $event)"
    >
      <img src="/favicon.png" alt="" class="hud-cat-ic" />
      <span class="hud-brand-text display">BY107</span>
      <span class="hud-slash mono">//</span>
    </button>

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
        title="重播开场 PV"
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
        class="hud-util mono theme-pill"
        :title="props.theme === 'dark' ? '切到明亮钴蓝主题' : '切到暗黑绯红主题'"
        @click="emit('toggle-theme')"
      >
        {{ props.theme === "dark" ? "LIGHT ☀" : "DARK ☾" }}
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
  background: var(--bg);
  border-bottom: 1px solid var(--line);
  padding: 0 18px;
}

.hud-brand {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  border: 0;
  background: transparent;
  padding: 0 12px 0 0;
}

.hud-cat-ic {
  width: 24px;
  height: 24px;
  display: block;
}

.hud-brand-text {
  font-size: 22px;
  font-weight: 800;
  letter-spacing: 0.06em;
  line-height: 1;
}

.hud-slash {
  font-size: 12px;
  color: var(--crimson);
  font-weight: 600;
}

.hud-tabs {
  display: flex;
  align-items: stretch;
  gap: 2px;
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
  padding: 0 14px;
  color: var(--ink-dim);
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
  transition: color 0.16s ease, background-color 0.16s ease;
}

.hud-tab:hover {
  color: var(--ink);
  background: var(--bg-alt);
}

.hud-tab.active {
  color: var(--contrast-ink);
  background: var(--contrast);
  font-weight: 700;
}

.hud-tab.active::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 3px;
  background: var(--crimson);
}

.tab-code {
  font-size: 11px;
  opacity: 0.68;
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
  font-size: 12px;
  font-weight: 600;
  transition: all 0.15s ease;
}

.hud-util:hover {
  border-color: var(--contrast);
  background: var(--contrast);
  color: var(--contrast-ink);
}

.hud-util.is-laser {
  border-color: var(--crimson);
  background: var(--crimson);
  color: #f0efe9;
}

.laser-pip {
  width: 6px;
  height: 6px;
  background: var(--crimson);
}

.hud-util.is-laser .laser-pip {
  background: #f0efe9;
}

@media (max-width: 760px) {
  .hud-top {
    padding: 0 10px;
  }
  .hud-slash,
  .tab-code {
    display: none;
  }
  .hud-tab {
    padding: 0 10px;
    font-size: 12.5px;
  }
  .hud-util {
    padding: 0 8px;
    font-size: 11.5px;
  }
}
</style>
