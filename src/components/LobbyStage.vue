<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import type { EssayItem, NowProfile, RamblingItem, WorkItem } from "../lib/content";
import { playTacticalClick } from "../lib/sound";
import BarcodeStrip from "./BarcodeStrip.vue";
import By107Emblem from "./By107Emblem.vue";
import type { StageId } from "./HudChrome.vue";

const props = defineProps<{
  profile: NowProfile;
  ramblings: RamblingItem[];
  works: WorkItem[];
  essays: EssayItem[];
}>();

const emit = defineEmits<{
  (e: "navigate", stage: StageId, ev?: MouseEvent): void;
  (e: "hover-stage", code: string): void;
}>();

const clock = ref("");
const dateStr = ref("");
const hoveredId = ref<StageId | null>(null);
const cam = ref({ x: 0, y: 0 });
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
    shape: "aperture",
    count: () => `${String(props.ramblings.length).padStart(2, "0")} LOGS`,
  },
  {
    id: "works" as StageId,
    code: "02",
    zh: "作品",
    en: "OPERATIONS",
    shape: "diamond",
    count: () => `${String(props.works.length).padStart(2, "0")} OPS`,
  },
  {
    id: "essays" as StageId,
    code: "03",
    zh: "随笔",
    en: "ARCHIVES",
    shape: "folio",
    count: () => `${String(props.essays.length).padStart(2, "0")} DOCS`,
  },
  {
    id: "now" as StageId,
    code: "04",
    zh: "此刻",
    en: "STATUS",
    shape: "iris",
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

function onPointer(e: PointerEvent) {
  const nx = e.clientX / Math.max(1, window.innerWidth) - 0.5;
  const ny = e.clientY / Math.max(1, window.innerHeight) - 0.5;
  cam.value = { x: nx, y: ny };
}

onMounted(() => {
  tick();
  timer = window.setInterval(tick, 1000);
});

onBeforeUnmount(() => window.clearInterval(timer));
</script>

<template>
  <section class="lobby-stage" @pointermove="onPointer">
    <div
      class="lobby-inner"
      :style="{
        transform: `perspective(1400px) rotateY(${cam.x * 2.6}deg) rotateX(${cam.y * -1.8}deg)`,
      }"
    >
      <!-- LEFT: Stark Editorial Anchor + Emblem + Barcode -->
      <div class="lobby-left stagger-in">
        <div class="emblem-row">
          <By107Emblem :size="48" class="hero-emblem" />
          <div class="coord-stack">
            <div class="coord-line mono">
              <span class="hazard-box" />
              <span>{{ dateStr }}</span>
              <span>/</span>
              <span>{{ clock }}</span>
            </div>
            <div class="coord-sub mono">OPERATOR // ANONYMOUS_107</div>
          </div>
        </div>

        <div class="title-block">
          <div class="title-ghost display" aria-hidden="true">BY107</div>
          <div class="crimson-slash" aria-hidden="true" />
          <h1 class="lobby-title display">BY107</h1>
        </div>

        <p class="lobby-line">{{ profile.tagline }}</p>

        <button
          v-if="ramblings[0]"
          type="button"
          class="latest-ticker"
          @click="emit('navigate', 'ramblings', $event)"
        >
          <span class="ticker-tag mono">LATEST</span>
          <span class="ticker-copy">{{ ramblings[0].body.replace(/`/g, "") }}</span>
          <span class="ticker-arrow mono">→</span>
        </button>

        <div class="left-foot">
          <BarcodeStrip code="BY107-2026-ARCHIVE" :height="18" />
          <div class="hazard-mini" aria-hidden="true" />
        </div>
      </div>

      <!-- CENTER: Layered Hypergryph x P5R Character Key Visual Poster -->
      <div class="lobby-kv" :class="{ 'is-hot': Boolean(hoveredId) }">
        <!-- Depth plane 0: Crimson monolith + houndstooth band + halftone -->
        <div
          class="kv-monolith"
          :style="{ transform: `translate3d(${cam.x * -14}px, ${cam.y * -10}px, 0) skewX(-10deg)` }"
          aria-hidden="true"
        >
          <div class="monolith-halftone" />
          <svg class="monolith-ht" width="100%" height="26" preserveAspectRatio="none">
            <defs>
              <pattern id="kv-ht-pat" width="14" height="14" patternUnits="userSpaceOnUse">
                <path d="M0 0h7v7H0zM7 7h7v7H7z" fill="#0d0e10" opacity="0.28" />
                <path d="M3.5 0L7 3.5 3.5 7H0V3.5zM10.5 7L14 10.5 10.5 14H7v-3.5z" fill="#0d0e10" opacity="0.55" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#kv-ht-pat)" />
          </svg>
          <span class="monolith-code display">{{ hoveredId ? hoveredId.toUpperCase() : "UNIT.107" }}</span>
        </div>

        <!-- Depth plane 1: Geometric rotating halo -->
        <svg
          class="kv-halo"
          viewBox="0 0 360 360"
          fill="none"
          :style="{ transform: `translate3d(${cam.x * -6}px, ${cam.y * -6}px, 0)` }"
          aria-hidden="true"
        >
          <polygon points="180,16 344,180 180,344 16,180" stroke="var(--line-strong)" stroke-width="1" />
          <circle cx="180" cy="180" r="128" stroke="var(--crimson)" stroke-width="1.2" stroke-dasharray="10 14" opacity="0.65" />
        </svg>

        <!-- Depth plane 2: Original by107 character illustration -->
        <div
          class="kv-figure-wrap"
          :style="{ transform: `translate3d(${cam.x * 12}px, ${cam.y * 8}px, 0)` }"
        >
          <img
            src="/assets/kv/by107-kv.png"
            alt="by107"
            class="kv-figure"
          />
        </div>

        <!-- Depth plane 3: Foreground tactical framing marks -->
        <div
          class="kv-frame-hud"
          :style="{ transform: `translate3d(${cam.x * 20}px, ${cam.y * 12}px, 0)` }"
          aria-hidden="true"
        >
          <span class="kv-corner tl" />
          <span class="kv-corner br" />
          <span class="kv-tag mono">FIG // BY107 · WINTER</span>
          <span class="kv-vert mono">千鳥格 / 黑猫</span>
        </div>
      </div>

      <!-- RIGHT: 4 True Parallelogram P5R x Arknights Stage Plates with Match-Cut Icons -->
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
          @click="emit('navigate', item.id, $event)"
        >
          <span class="plate-bg" aria-hidden="true" />
          <span class="plate-content">
            <!-- Geometric match-cut seed shape -->
            <span class="shape-seed" :class="`seed-${item.shape}`" aria-hidden="true" />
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
  padding: 24px clamp(20px, 4vw, 60px) 64px;
  overflow: hidden;
}

.lobby-inner {
  width: min(1340px, 100%);
  margin: 0 auto;
  display: grid;
  grid-template-columns: minmax(270px, 0.92fr) minmax(280px, 0.96fr) minmax(300px, 1fr);
  gap: clamp(18px, 3vw, 42px);
  align-items: center;
  transition: transform 0.25s ease-out;
  will-change: transform;
}

/* LEFT COLUMN */
.emblem-row {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 22px;
}

.hero-emblem {
  color: var(--ink);
}

.coord-stack {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.coord-line {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 11.5px;
  letter-spacing: 0.16em;
  color: var(--ink);
}

.coord-sub {
  font-size: 10px;
  letter-spacing: 0.2em;
  color: var(--ink-dim);
}

.hazard-box {
  width: 9px;
  height: 9px;
  background: var(--hazard);
}

.title-block {
  position: relative;
  display: inline-block;
  margin-bottom: 14px;
}

.title-ghost {
  position: absolute;
  left: 8px;
  top: -8px;
  font-size: clamp(4.6rem, 9.2vw, 8.2rem);
  font-weight: 800;
  line-height: 0.84;
  letter-spacing: 0.02em;
  transform: skewX(-6deg);
  color: transparent;
  -webkit-text-stroke: 1px var(--line-strong);
  opacity: 0.5;
  pointer-events: none;
  user-select: none;
}

.crimson-slash {
  position: absolute;
  left: -12px;
  bottom: 8px;
  width: 72%;
  height: 16px;
  background: var(--crimson);
  transform: skewX(-18deg);
  z-index: 0;
}

.lobby-title {
  position: relative;
  z-index: 1;
  margin: 0;
  font-size: clamp(4.6rem, 9.2vw, 8.2rem);
  font-weight: 800;
  line-height: 0.84;
  letter-spacing: 0.02em;
  transform: skewX(-6deg);
}

.lobby-line {
  margin: 0 0 26px;
  font-size: clamp(1.05rem, 1.6vw, 1.28rem);
  font-weight: 500;
  color: var(--ink-secondary);
}

.latest-ticker {
  display: flex;
  align-items: center;
  gap: 10px;
  max-width: 400px;
  width: 100%;
  padding: 10px 12px;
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
  font-size: 10px;
  letter-spacing: 0.14em;
  padding: 2px 6px;
  background: var(--contrast);
  color: var(--contrast-ink);
  font-weight: 700;
}

.ticker-copy {
  flex: 1;
  min-width: 0;
  font-size: 13px;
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

.left-foot {
  margin-top: 26px;
  display: flex;
  align-items: flex-end;
  gap: 14px;
}

.hazard-mini {
  width: 64px;
  height: 10px;
  margin-bottom: 4px;
  background: repeating-linear-gradient(
    -45deg,
    var(--hazard),
    var(--hazard) 6px,
    transparent 6px,
    transparent 12px
  );
  opacity: 0.78;
}

/* CENTER COLUMN: LAYERED CHARACTER KV POSTER */
.lobby-kv {
  position: relative;
  height: min(620px, 74vh);
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}

.kv-monolith {
  position: absolute;
  width: 68%;
  height: 76%;
  background: var(--crimson);
  overflow: hidden;
  box-shadow: var(--shadow-hard);
  transition: background-color 0.28s ease, transform 0.22s ease-out;
}

.lobby-kv.is-hot .kv-monolith {
  background: var(--contrast);
}

.monolith-halftone {
  position: absolute;
  inset: 0;
  background-image: radial-gradient(rgba(13, 14, 16, 0.32) 1.4px, transparent 1.4px);
  background-size: 9px 9px;
}

.monolith-ht {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 24px;
  display: block;
}

.monolith-code {
  position: absolute;
  top: 10px;
  left: 14px;
  font-size: 3.1rem;
  font-weight: 800;
  line-height: 0.9;
  color: rgba(240, 239, 233, 0.22);
  letter-spacing: 0.05em;
}

.lobby-kv.is-hot .monolith-code {
  color: var(--crimson);
  opacity: 0.28;
}

.kv-halo {
  position: absolute;
  width: min(390px, 105%);
  height: auto;
  animation: haloSpin 44s linear infinite;
}

@keyframes haloSpin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.kv-figure-wrap {
  position: relative;
  z-index: 2;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.2s ease-out;
}

.kv-figure {
  height: 94%;
  max-width: 100%;
  object-fit: contain;
  display: block;
  filter: drop-shadow(12px 14px 0 rgba(0, 0, 0, 0.45));
  user-select: none;
  -webkit-user-drag: none;
}

[data-theme="light"] .kv-figure {
  filter: drop-shadow(10px 12px 0 rgba(17, 18, 20, 0.22));
}

.kv-frame-hud {
  position: absolute;
  inset: 8% 6%;
  z-index: 3;
  transition: transform 0.18s ease-out;
}

.kv-corner {
  position: absolute;
  width: 22px;
  height: 22px;
  border-color: var(--contrast);
  border-style: solid;
}

.kv-corner.tl {
  top: 0;
  left: 0;
  border-width: 2px 0 0 2px;
}

.kv-corner.br {
  bottom: 0;
  right: 0;
  border-width: 0 2px 2px 0;
}

.kv-tag {
  position: absolute;
  left: 10px;
  bottom: 10px;
  font-size: 10px;
  letter-spacing: 0.18em;
  padding: 3px 8px;
  background: var(--bg);
  border: 1px solid var(--line-strong);
  color: var(--ink);
}

.kv-vert {
  position: absolute;
  right: 6px;
  top: 10px;
  writing-mode: vertical-rl;
  font-size: 10px;
  letter-spacing: 0.24em;
  color: var(--ink);
  background: var(--bg);
  padding: 6px 3px;
  border: 1px solid var(--line);
}

/* RIGHT COLUMN: TRUE PARALLELOGRAM STAGE PLATES */
.lobby-menu {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.skew-plate {
  position: relative;
  border: 1px solid var(--line-strong);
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

.skew-plate:nth-child(2) { margin-left: 14px; }
.skew-plate:nth-child(3) { margin-left: 28px; }
.skew-plate:nth-child(4) { margin-left: 42px; }

.plate-bg {
  position: absolute;
  inset: 0;
  background: var(--crimson);
  transform: scaleX(0);
  transform-origin: left center;
  transition: transform 0.26s var(--ease-snap);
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
  gap: 16px;
  padding: 16px 22px;
  transform: skewX(12deg);
}

/* Match-cut geometric seed icons */
.shape-seed {
  flex: none;
  width: 14px;
  height: 14px;
  position: relative;
  display: grid;
  place-items: center;
  transition: transform 0.26s var(--ease-snap);
}

.seed-aperture::before {
  content: "";
  width: 14px;
  height: 3px;
  background: var(--crimson);
}

.seed-diamond::before {
  content: "";
  width: 10px;
  height: 10px;
  border: 2px solid var(--crimson);
  transform: rotate(45deg);
}

.seed-folio::before {
  content: "";
  width: 10px;
  height: 12px;
  border-left: 3px solid var(--crimson);
  border-right: 3px solid var(--crimson);
}

.seed-iris::before {
  content: "";
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: 2px solid var(--crimson);
}

.skew-plate:hover .shape-seed {
  transform: scale(1.28) rotate(45deg);
}

.skew-plate:hover .seed-aperture::before {
  background: var(--hazard);
}

.skew-plate:hover .seed-diamond::before,
.skew-plate:hover .seed-folio::before,
.skew-plate:hover .seed-iris::before {
  border-color: var(--hazard);
}

.plate-code {
  font-size: 2.15rem;
  font-weight: 800;
  line-height: 0.9;
  color: var(--crimson);
  min-width: 38px;
  transition: color 0.16s ease;
}

.plate-names {
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1;
}

.plate-zh {
  font-size: 1.2rem;
  font-weight: 700;
  color: var(--ink);
  transition: color 0.16s ease;
}

.plate-en {
  font-size: 10.5px;
  letter-spacing: 0.2em;
  color: var(--ink-dim);
  transition: color 0.16s ease;
}

.plate-meta {
  font-size: 11px;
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

@media (max-width: 1080px) {
  .lobby-inner {
    grid-template-columns: 1fr 1fr;
    gap: 28px;
  }
  .lobby-kv {
    grid-column: 1 / -1;
    order: -1;
    height: 320px;
  }
}

@media (max-width: 720px) {
  .lobby-inner {
    grid-template-columns: 1fr;
  }
  .skew-plate:nth-child(n) {
    margin-left: 0;
  }
  .skew-plate {
    transform: skewX(-6deg);
  }
  .plate-content {
    transform: skewX(6deg);
    padding: 14px 16px;
  }
  .skew-plate:hover,
  .skew-plate.hovered {
    transform: skewX(-6deg) translateX(-4px);
  }
}
</style>
