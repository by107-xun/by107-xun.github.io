<script setup lang="ts">
const props = defineProps<{
  activeSection: string;
  theme: "dark" | "light";
  laserOn: boolean;
}>();

const emit = defineEmits<{
  (e: "toggle-theme"): void;
  (e: "toggle-laser"): void;
  (e: "summon-cat"): void;
}>();

const links = [
  { id: "ramblings", label: "碎碎念" },
  { id: "works", label: "作品柜" },
  { id: "essays", label: "长随笔" },
  { id: "now", label: "Now" },
];
</script>

<template>
  <header class="nav-shell">
    <nav class="nav-pill" aria-label="主导航">
      <a href="#top" class="brand-link" @click="emit('summon-cat')">
        <span class="brand-cat-wrap">
          <img src="/favicon.png" alt="by107 小黑猫" class="brand-cat" />
        </span>
        <span class="brand-name">by107</span>
      </a>

      <div class="nav-links" role="navigation">
        <a
          v-for="item in links"
          :key="item.id"
          :href="`#${item.id}`"
          class="nav-item"
          :class="{ active: props.activeSection === item.id }"
        >
          {{ item.label }}
        </a>
      </div>

      <div class="nav-tools">
        <button
          type="button"
          class="tool-btn"
          :class="{ 'laser-active': props.laserOn }"
          :title="props.laserOn ? '收起激光笔 (L)' : '掏出激光笔逗黑猫 (L)'"
          :aria-pressed="props.laserOn"
          @click="emit('toggle-laser')"
        >
          <span class="laser-dot-ic" aria-hidden="true" />
          <span class="tool-label">{{ props.laserOn ? "收起激光" : "逗猫" }}</span>
        </button>

        <button
          type="button"
          class="tool-btn icon-only"
          :title="props.theme === 'dark' ? '切到晨光画案' : '切到深夜画室'"
          @click="emit('toggle-theme')"
        >
          <svg v-if="props.theme === 'dark'" viewBox="0 0 24 24" class="ic">
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
          </svg>
          <svg v-else viewBox="0 0 24 24" class="ic">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
          </svg>
        </button>

        <a
          href="https://github.com/by107-xun"
          target="_blank"
          rel="noopener noreferrer"
          class="tool-btn icon-only"
          title="GitHub · by107-xun"
          aria-label="GitHub"
        >
          <svg viewBox="0 0 24 24" class="ic fill-ic">
            <path
              d="M12 2C6.477 2 2 6.59 2 12.253c0 4.53 2.865 8.374 6.839 9.73.5.094.682-.222.682-.493 0-.243-.009-.887-.014-1.74-2.782.618-3.369-1.372-3.369-1.372-.454-1.183-1.11-1.498-1.11-1.498-.908-.636.069-.623.069-.623 1.003.072 1.531 1.056 1.531 1.056.892 1.566 2.341 1.114 2.91.852.091-.663.349-1.114.635-1.37-2.22-.259-4.555-1.137-4.555-5.061 0-1.118.389-2.032 1.029-2.748-.103-.259-.446-1.301.098-2.712 0 0 .84-.275 2.75 1.05A9.38 9.38 0 0 1 12 7.07c.85.004 1.705.118 2.504.346 1.909-1.325 2.747-1.05 2.747-1.05.546 1.411.202 2.453.1 2.712.64.716 1.028 1.63 1.028 2.748 0 3.934-2.339 4.799-4.566 5.052.359.317.678.943.678 1.901 0 1.372-.012 2.479-.012 2.816 0 .274.18.592.688.492C19.138 20.623 22 16.782 22 12.253 22 6.59 17.523 2 12 2z"
            />
          </svg>
        </a>
      </div>
    </nav>
  </header>
</template>

<style scoped>
.nav-shell {
  position: fixed;
  top: 18px;
  left: 0;
  right: 0;
  z-index: 60;
  display: flex;
  justify-content: center;
  padding: 0 16px;
  pointer-events: none;
}

.nav-pill {
  pointer-events: auto;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 8px 6px 10px;
  border-radius: 999px;
  background: var(--surface-strong);
  border: 1px solid var(--border-subtle);
  backdrop-filter: blur(22px) saturate(150%);
  -webkit-backdrop-filter: blur(22px) saturate(150%);
  box-shadow: var(--shadow-float);
  max-width: 100%;
}

.brand-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 4px 10px 4px 4px;
  border-radius: 999px;
  transition: transform 0.25s var(--ease-bounce);
}

.brand-link:hover {
  transform: scale(1.03);
}

.brand-cat-wrap {
  width: 28px;
  height: 28px;
  border-radius: 9px;
  overflow: hidden;
  display: grid;
  place-items: center;
  border: 1px solid var(--border-subtle);
}

.brand-cat {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.brand-name {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 15px;
  letter-spacing: -0.02em;
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 0 6px;
  border-left: 1px solid var(--border-subtle);
  border-right: 1px solid var(--border-subtle);
}

.nav-item {
  position: relative;
  padding: 6px 13px;
  border-radius: 999px;
  font-size: 13.5px;
  font-weight: 500;
  color: var(--ink-muted);
  transition: color 0.22s ease, background-color 0.25s ease;
  white-space: nowrap;
}

.nav-item:hover {
  color: var(--ink-primary);
}

.nav-item.active {
  color: var(--ink-primary);
  background: var(--accent-soft);
}

.nav-tools {
  display: flex;
  align-items: center;
  gap: 5px;
}

.tool-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 32px;
  padding: 0 12px;
  border-radius: 999px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--ink-secondary);
  font-size: 12.5px;
  font-weight: 500;
  transition:
    background-color 0.22s ease,
    border-color 0.22s ease,
    color 0.22s ease,
    transform 0.2s var(--ease-spring);
}

.tool-btn.icon-only {
  width: 32px;
  padding: 0;
}

.tool-btn:hover {
  background: var(--accent-soft);
  color: var(--ink-primary);
}

.tool-btn:active {
  transform: scale(0.93);
}

.tool-btn.laser-active {
  background: rgba(255, 72, 102, 0.16);
  border-color: rgba(255, 72, 102, 0.45);
  color: #ff6b84;
}

.laser-dot-ic {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #ff5573;
  box-shadow: 0 0 10px #ff5573;
}

.ic {
  width: 16px;
  height: 16px;
  stroke: currentColor;
  fill: none;
  stroke-width: 1.85;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.fill-ic {
  fill: currentColor;
  stroke: none;
}

@media (max-width: 680px) {
  .nav-pill {
    gap: 4px;
    padding: 5px 6px;
  }
  .brand-name,
  .tool-label {
    display: none;
  }
  .nav-item {
    padding: 6px 9px;
    font-size: 12.5px;
  }
}
</style>
