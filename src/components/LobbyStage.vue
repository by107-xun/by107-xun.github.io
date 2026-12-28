<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import type { EssayItem, NowProfile, RamblingItem, WorkItem } from "../lib/content";
import { playTacticalClick } from "../lib/sound";
import type { StageId } from "./HudChrome.vue";

const props = defineProps<{
  profile: NowProfile;
  ramblings: RamblingItem[];
  works: WorkItem[];
  essays: EssayItem[];
}>();

const emit = defineEmits<{
  (e: "navigate", stage: StageId): void;
  (e: "hover-stage", code: string): void;
}>();

const clock = ref("");
const dateStr = ref("");
const hoveredId = ref<StageId | null>(null);
let timer = 0;

function tick() {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  clock.value = `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
  dateStr.value = `${d.getFullYear()}.${p(d.getMonth() + 1)}.${p(d.getDate())}`;
}

const menuItems = [
  {
    id: "ramblings" as StageId,
    code: "01",
    zh: "碎碎念",
    en: "RAMBLINGS",
    count: () => `${String(props.ramblings.length).padStart(2, "0")} LOGS`,
  },
  {
    id: "works" as StageId,
    code: "02",
    zh: "作品",
    en: "OPERATIONS",
    count: () => `${String(props.works.length).padStart(2, "0")} OPS`,
  },
  {
    id: "essays" as StageId,
    code: "03",
    zh: "随笔",
    en: "ARCHIVES",
    count: () => `${String(props.essays.length).padStart(2, "0")} DOCS`,
  },
  {
    id: "now" as StageId,
    code: "04",
    zh: "此刻",
    en: "STATUS",
    count: () => props.profile.status,
  },
];

function onEnter(item: (typeof menuItems)[number]) {
  hoveredId.value = item.id;
  emit("hover-stage", item.code);
  playTacticalClick(660);
}

function onLeave() {
  hoveredId.value = null;
  emit("hover-stage", "BY107");
}

onMounted(() => {
  tick();
  timer = window.setInterval(tick, 1000);
});

onBeforeUnmount(() => window.clearInterval(timer));
</script>

<template>
  <section class="lobby-stage">
    <div class="lobby-inner">
      <!-- Left: Stark editorial anchor -->
      <div class="lobby-left stagger-in">
        <div class="coord-line mono">
          <span class="hazard-box" />
          <span>{{ dateStr }}</span>
          <span>/</span>
          <span>{{ clock }}</span>
        </div>

        <div class="title-block">
          <div class="crimson-slash" aria-hidden="true" />
          <h1 class="lobby-title display">BY107</h1>
        </div>

        <p class="lobby-line">{{ profile.tagline }}</p>

        <button
          v-if="ramblings[0]"
          type="button"
          class="latest-ticker"
          @click="emit('navigate', 'ramblings')"
        >
          <span class="ticker-tag mono">LATEST</span>
          <span class="ticker-copy">{{ ramblings[0].body.replace(/`/g, "") }}</span>
          <span class="ticker-arrow mono">→</span>
        </button>
      </div>

      <!-- Right: P5R x Arknights Diagonal Tactical Menu -->
      <div class="lobby-menu" @mouseleave="onLeave">
        <button
          v-for="(item, idx) in menuItems"
          :key="item.id"
          type="button"
          class="skew-plate plate-in"
          :class="{ hovered: hoveredId === item.id }"
          :style="{ animationDelay: `${idx * 65 + 70}ms` }"
          @mouseenter="onEnter(item)"
          @focus="onEnter(item)"
          @click="emit('navigate', item.id)"
        >
          <span class="plate-bg" aria-hidden="true" />
          <span class="plate-content">
            <span class="plate-code display">{{ item.code }}</span>
            <span class="plate-names">
              <span class="plate-zh">{{ item.zh }}</span>
              <span class="plate-en mono">{{ item.en }}</span>
            </span>
            <span class="plate-meta mono">{{ item.count() }}</span>
          </span>
        </button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.lobby-stage {
  min-height: calc(100vh - 52px);
  display: flex;
  align-items: center;
  padding: 40px clamp(20px, 5vw, 72px) 84px;
}

.lobby-inner {
  width: min(1240px, 100%);
  margin: 0 auto;
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(300px, 0.95fr);
  gap: clamp(32px, 6vw, 88px);
  align-items: center;
}

.coord-line {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-size: 12px;
  letter-spacing: 0.16em;
  color: var(--ink-dim);
  margin-bottom: 18px;
}

.hazard-box {
  width: 10px;
  height: 10px;
  background: var(--hazard);
}

.title-block {
  position: relative;
  display: inline-block;
  margin-bottom: 16px;
}

.crimson-slash {
  position: absolute;
  left: -14px;
  bottom: 10px;
  width: 68%;
  height: 18px;
  background: var(--crimson);
  transform: skewX(-18deg);
  z-index: 0;
}

.lobby-title {
  position: relative;
  z-index: 1;
  margin: 0;
  font-size: clamp(5rem, 12vw, 9.6rem);
  font-weight: 800;
  line-height: 0.86;
  letter-spacing: 0.02em;
  transform: skewX(-6deg);
}

.lobby-line {
  margin: 0 0 34px;
  font-size: clamp(1.1rem, 2vw, 1.38rem);
  font-weight: 500;
  color: var(--ink-secondary);
  letter-spacing: 0.02em;
}

.latest-ticker {
  display: flex;
  align-items: center;
  gap: 12px;
  max-width: 480px;
  width: 100%;
  padding: 11px 14px;
  border: 1px solid var(--line);
  border-left: 3px solid var(--crimson);
  background: var(--surface);
  text-align: left;
  transition: transform 0.2s var(--ease-snap), border-color 0.18s ease;
}

.latest-ticker:hover {
  transform: translateX(6px);
  border-color: var(--line-strong);
}

.ticker-tag {
  flex: none;
  font-size: 10.5px;
  letter-spacing: 0.14em;
  padding: 2px 6px;
  background: var(--contrast);
  color: var(--contrast-ink);
  font-weight: 600;
}

.ticker-copy {
  flex: 1;
  min-width: 0;
  font-size: 13.5px;
  color: var(--ink-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ticker-arrow {
  flex: none;
  color: var(--crimson);
  font-weight: 700;
}

/* P5R x Arknights slanted stage plates */
.lobby-menu {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.skew-plate {
  position: relative;
  border: 1px solid var(--line);
  background: var(--surface);
  padding: 0;
  text-align: left;
  transform: skewX(-12deg);
  overflow: hidden;
  transition:
    transform 0.24s var(--ease-snap),
    border-color 0.18s ease,
    box-shadow 0.22s ease;
}

.plate-in {
  animation: plateSlideIn 0.44s var(--ease-snap) backwards;
}

@keyframes plateSlideIn {
  from {
    opacity: 0;
    transform: translate3d(30px, 0, 0) skewX(-12deg);
  }
  to {
    opacity: 1;
    transform: translate3d(0, 0, 0) skewX(-12deg);
  }
}

.skew-plate:nth-child(2) { margin-left: 16px; }
.skew-plate:nth-child(3) { margin-left: 32px; }
.skew-plate:nth-child(4) { margin-left: 48px; }

.plate-bg {
  position: absolute;
  inset: 0;
  background: var(--crimson);
  transform: scaleX(0);
  transform-origin: left center;
  transition: transform 0.28s var(--ease-snap);
}

.skew-plate:hover,
.skew-plate.hovered {
  transform: skewX(-12deg) translateX(-14px);
  border-color: var(--crimson);
  box-shadow: var(--shadow-hard);
}

.skew-plate:hover .plate-bg,
.skew-plate.hovered .plate-bg {
  transform: scaleX(1);
}

.plate-content {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 18px 26px;
  transform: skewX(12deg);
}

.plate-code {
  font-size: 2.3rem;
  font-weight: 800;
  line-height: 0.9;
  color: var(--crimson);
  min-width: 44px;
  transition: color 0.16s ease;
}

.plate-names {
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1;
}

.plate-zh {
  font-size: 1.28rem;
  font-weight: 700;
  color: var(--ink);
  transition: color 0.16s ease;
}

.plate-en {
  font-size: 11px;
  letter-spacing: 0.2em;
  color: var(--ink-dim);
  transition: color 0.16s ease;
}

.plate-meta {
  font-size: 11.5px;
  letter-spacing: 0.12em;
  color: var(--ink-dim);
  padding: 3px 8px;
  border: 1px solid var(--line);
  transition: all 0.16s ease;
}

.skew-plate:hover .plate-code,
.skew-plate.hovered .plate-code {
  color: var(--hazard);
}

.skew-plate:hover .plate-zh,
.skew-plate.hovered .plate-zh,
.skew-plate:hover .plate-en,
.skew-plate.hovered .plate-en {
  color: #f0efe9;
}

.skew-plate:hover .plate-meta,
.skew-plate.hovered .plate-meta {
  color: #f0efe9;
  border-color: rgba(240, 239, 233, 0.45);
}

@media (max-width: 900px) {
  .lobby-stage {
    align-items: flex-start;
    padding-top: 32px;
  }
  .lobby-inner {
    grid-template-columns: 1fr;
    gap: 36px;
  }
  .skew-plate:nth-child(n) {
    margin-left: 0;
  }
  .skew-plate {
    transform: skewX(-6deg);
  }
  .plate-content {
    transform: skewX(6deg);
    padding: 15px 18px;
  }
  .skew-plate:hover,
  .skew-plate.hovered {
    transform: skewX(-6deg) translateX(-4px);
  }
}
</style>
