<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import type { EssayItem, NowProfile, RamblingItem, WorkItem } from "../lib/content";
import { useScramble } from "../lib/scramble";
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
  (e: "hover-stage", watermark: string): void;
}>();

const clock = ref("");
const dateStr = ref("");
const activeIdx = ref<number | null>(null);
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
    note: "随手记下的几句话",
    count: () => `${String(props.ramblings.length).padStart(2, "0")} 条`,
  },
  {
    id: "works" as StageId,
    code: "02",
    zh: "作品",
    en: "WORKS",
    shape: "diamond",
    note: "Partita 与做过的小东西",
    count: () => `${String(props.works.length).padStart(2, "0")} 项`,
  },
  {
    id: "essays" as StageId,
    code: "03",
    zh: "随笔",
    en: "ESSAYS",
    shape: "folio",
    note: "整理成篇的长文笔记",
    count: () => `${String(props.essays.length).padStart(2, "0")} 篇`,
  },
  {
    id: "now" as StageId,
    code: "04",
    zh: "此刻",
    en: "NOW",
    shape: "iris",
    note: "近况与雨声黑胶",
    count: () => props.profile.status,
  },
];

const activeItem = computed(() =>
  activeIdx.value !== null ? menuItems[activeIdx.value] : null,
);
const activeShape = computed(() => activeItem.value?.shape ?? "idle");

const rawStatusLine = computed(() =>
  activeItem.value
    ? `${activeItem.value.code} // ${activeItem.value.en} — ${activeItem.value.note}`
    : "INDEX // PERSONAL ARCHIVE",
);
const scrambledStatus = useScramble(rawStatusLine, 155);

function focusItem(idx: number) {
  if (activeIdx.value === idx) return;
  activeIdx.value = idx;
  emit("hover-stage", menuItems[idx].code);
  playTacticalClick(660 + idx * 70);
}

function clearFocus() {
  activeIdx.value = null;
  emit("hover-stage", "BY107");
}

function onPointer(e: PointerEvent) {
  const nx = e.clientX / Math.max(1, window.innerWidth) - 0.5;
  const ny = e.clientY / Math.max(1, window.innerHeight) - 0.5;
  cam.value = { x: nx, y: ny };
}

function onKey(e: KeyboardEvent) {
  const tag = (e.target as HTMLElement | null)?.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
  if (e.key === "ArrowDown") {
    e.preventDefault();
    const next = activeIdx.value === null ? 0 : (activeIdx.value + 1) % menuItems.length;
    focusItem(next);
  } else if (e.key === "ArrowUp") {
    e.preventDefault();
    const next =
      activeIdx.value === null
        ? menuItems.length - 1
        : (activeIdx.value - 1 + menuItems.length) % menuItems.length;
    focusItem(next);
  } else if (e.key === "Enter" && activeIdx.value !== null) {
    const activeEl = document.activeElement;
    if (!activeEl || activeEl === document.body) {
      e.preventDefault();
      emit("navigate", menuItems[activeIdx.value].id);
    }
  }
}

onMounted(() => {
  tick();
  timer = window.setInterval(tick, 1000);
  window.addEventListener("keydown", onKey);
});

onBeforeUnmount(() => {
  window.clearInterval(timer);
  window.removeEventListener("keydown", onKey);
});
</script>

<template>
  <section class="lobby-stage" @pointermove="onPointer">
    <div
      class="lobby-inner"
      :style="{
        transform: `perspective(1600px) rotateY(${cam.x * 1.8}deg) rotateX(${cam.y * -1.2}deg)`,
      }"
    >
      <!-- LEFT: Clean Editorial Anchor -->
      <div class="lobby-left stagger-in">
        <div class="meta-head">
          <By107Emblem :size="40" class="emblem-mark" />
          <div class="meta-stack mono">
            <div class="meta-time">{{ dateStr }} / {{ clock }}</div>
            <div class="meta-status">{{ scrambledStatus }}</div>
          </div>
        </div>

        <div class="title-wrap">
          <h1 class="hero-title display">BY107</h1>
          <span class="title-rule" aria-hidden="true" />
        </div>

        <p class="hero-tagline">{{ profile.tagline }}</p>

        <button
          v-if="ramblings[0]"
          type="button"
          class="latest-row"
          @click="emit('navigate', 'ramblings', $event)"
        >
          <span class="latest-badge mono">LATEST</span>
          <span class="latest-text">{{ ramblings[0].body.replace(/`/g, "") }}</span>
          <span class="latest-arrow mono">→</span>
        </button>

        <div class="left-foot">
          <BarcodeStrip code="BY107-ARCHIVE" :height="15" />
          <span class="foot-unit mono">CAT-07</span>
        </div>
      </div>

      <!-- CENTER: Original Sculptural Kinetic Aperture (Restrained, Morphs Live on Hover) -->
      <div
        class="kinetic-sculpture"
        :class="[`shape-${activeShape}`, { active: activeIdx !== null }]"
        aria-hidden="true"
      >
        <div
          class="sculpture-plane"
          :style="{ transform: `translate3d(${cam.x * -12}px, ${cam.y * -10}px, 0)` }"
        >
          <!-- Subtle Houndstooth (千鸟格) Diamond Core Tile -->
          <svg class="ht-diamond" viewBox="0 0 220 220" fill="none">
            <defs>
              <pattern id="lobby-ht-subtle" width="12" height="12" patternUnits="userSpaceOnUse">
                <path d="M0 0h6v6H0zM6 6h6v6H6z" fill="currentColor" opacity="0.1" />
                <path d="M3 0L6 3 3 6H0V3zM9 6L12 9 9 12H6V9z" fill="currentColor" opacity="0.22" />
              </pattern>
            </defs>
            <polygon points="110,12 208,110 110,208 12,110" fill="url(#lobby-ht-subtle)" stroke="var(--line-strong)" stroke-width="1" />
          </svg>

          <!-- Delicate orbital coordinate ring -->
          <svg class="orbital-svg" viewBox="0 0 340 340" fill="none">
            <circle cx="170" cy="170" r="154" stroke="var(--line)" stroke-width="1" stroke-dasharray="3 9" class="spin-slow" />
            <circle cx="170" cy="170" r="118" stroke="var(--line-strong)" stroke-width="1" stroke-dasharray="44 18 10 18" class="spin-rev" />
            <line x1="170" y1="8" x2="170" y2="28" stroke="var(--accent)" stroke-width="1.5" />
            <line x1="170" y1="312" x2="170" y2="332" stroke="var(--line-strong)" stroke-width="1" />
            <line x1="8" y1="170" x2="28" y2="170" stroke="var(--line-strong)" stroke-width="1" />
            <line x1="312" y1="170" x2="332" y2="170" stroke="var(--line-strong)" stroke-width="1" />
          </svg>

          <!-- Live Match-Cut Morph Preview Geometry -->
          <div class="morph-preview">
            <div v-if="activeShape === 'aperture'" class="mp-aperture">
              <span class="mp-bar top" />
              <span class="mp-bar mid" />
              <span class="mp-bar bot" />
            </div>
            <div v-else-if="activeShape === 'diamond'" class="mp-diamond">
              <span class="mp-d-outer" />
              <span class="mp-d-inner" />
            </div>
            <div v-else-if="activeShape === 'folio'" class="mp-folio">
              <i v-for="n in 5" :key="n" />
            </div>
            <div v-else-if="activeShape === 'iris'" class="mp-iris">
              <span class="mp-ring r1" />
              <span class="mp-ring r2" />
            </div>
          </div>

          <!-- Center Emblem Seal -->
          <div
            class="seal-core"
            :style="{ transform: `translate3d(${cam.x * 10}px, ${cam.y * 8}px, 0)` }"
          >
            <By107Emblem :size="60" class="seal-svg" />
            <span class="seal-tag mono">{{ activeItem ? activeItem.code : "107" }}</span>
          </div>
        </div>
      </div>

      <!-- RIGHT: Original Kinetic Architectural Index (Zero Boxes, Silky Spring Motion) -->
      <nav class="kinetic-index" aria-label="站点目录" @mouseleave="clearFocus">
        <button
          v-for="(item, idx) in menuItems"
          :key="item.id"
          type="button"
          class="idx-row stagger-in"
          :class="{ active: activeIdx === idx }"
          :style="{ animationDelay: `${idx * 55 + 60}ms` }"
          @mouseenter="focusItem(idx)"
          @focus="focusItem(idx)"
          @click="emit('navigate', item.id, $event)"
        >
          <span class="idx-curtain" aria-hidden="true" />
          <span class="idx-bar" aria-hidden="true" />

          <span class="idx-num display">{{ item.code }}</span>

          <span class="idx-main">
            <span class="idx-zh">{{ item.zh }}</span>
            <span class="idx-en mono">{{ item.en }}</span>
          </span>

          <span class="idx-right">
            <span class="idx-count mono">{{ item.count() }}</span>
            <span class="idx-arrow mono">→</span>
          </span>
        </button>
      </nav>
    </div>
  </section>
</template>

<style scoped>
.lobby-stage {
  min-height: 100vh;
  display: flex;
  align-items: center;
  padding: 64px clamp(24px, 5vw, 72px) 56px;
  overflow: hidden;
}

.lobby-inner {
  width: min(1320px, 100%);
  margin: 0 auto;
  display: grid;
  grid-template-columns: minmax(280px, 0.96fr) minmax(260px, 0.86fr) minmax(300px, 1.05fr);
  gap: clamp(24px, 4vw, 56px);
  align-items: center;
  transition: transform 0.28s ease-out;
  will-change: transform;
}

/* LEFT COLUMN */
.meta-head {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 24px;
}

.emblem-mark {
  color: var(--ink);
  flex: none;
}

.meta-stack {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.meta-time {
  font-size: 11.5px;
  font-weight: 600;
  letter-spacing: 0.14em;
  color: var(--ink);
}

.meta-status {
  font-size: 10px;
  letter-spacing: 0.16em;
  color: var(--accent);
}

.title-wrap {
  position: relative;
  display: inline-block;
  margin-bottom: 14px;
}

.hero-title {
  margin: 0;
  font-size: clamp(4.8rem, 8.8vw, 7.8rem);
  font-weight: 800;
  line-height: 0.84;
  letter-spacing: 0.02em;
  color: var(--ink);
}

.title-rule {
  display: block;
  width: 64%;
  height: 4px;
  margin-top: 10px;
  background: var(--accent);
}

.hero-tagline {
  margin: 0 0 28px;
  font-size: clamp(1.05rem, 1.5vw, 1.24rem);
  font-weight: 500;
  color: var(--ink-secondary);
}

.latest-row {
  display: flex;
  align-items: center;
  gap: 10px;
  max-width: 390px;
  width: 100%;
  padding: 10px 14px;
  border: 1px solid var(--line);
  border-left: 2px solid var(--accent);
  background: var(--surface);
  text-align: left;
  transition:
    transform 0.24s var(--ease-overshoot),
    border-color 0.16s ease,
    box-shadow 0.2s ease;
}

.latest-row:hover {
  transform: translateX(6px);
  border-color: var(--accent);
  box-shadow: var(--shadow-soft);
}

.latest-badge {
  flex: none;
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.14em;
  padding: 2px 6px;
  background: var(--contrast);
  color: var(--contrast-ink);
}

.latest-text {
  flex: 1;
  min-width: 0;
  font-size: 13px;
  color: var(--ink-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.latest-arrow {
  flex: none;
  color: var(--accent);
  font-weight: 700;
}

.left-foot {
  margin-top: 28px;
  display: flex;
  align-items: center;
  gap: 16px;
  color: var(--ink-dim);
}

.foot-unit {
  font-size: 10px;
  letter-spacing: 0.2em;
}

/* CENTER SCULPTURAL KINETIC APERTURE */
.kinetic-sculpture {
  position: relative;
  height: min(420px, 56vh);
  display: grid;
  place-items: center;
  pointer-events: none;
}

.sculpture-plane {
  position: relative;
  width: 320px;
  height: 320px;
  display: grid;
  place-items: center;
  transition: transform 0.26s ease-out;
}

.ht-diamond {
  position: absolute;
  width: 214px;
  height: 214px;
  color: var(--ink);
  transition: transform 0.36s var(--ease-overshoot), opacity 0.24s ease;
}

.kinetic-sculpture.active .ht-diamond {
  transform: rotate(45deg) scale(0.92);
  opacity: 0.48;
}

.orbital-svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.spin-slow {
  transform-origin: 170px 170px;
  animation: orbSpin 54s linear infinite;
}

.spin-rev {
  transform-origin: 170px 170px;
  animation: orbSpin 38s linear infinite reverse;
}

@keyframes orbSpin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.morph-preview {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
}

.mp-aperture {
  width: 210px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  animation: morphPop 0.28s var(--ease-overshoot) both;
}

.mp-bar {
  display: block;
  height: 2px;
  background: var(--accent);
}

.mp-bar.mid {
  height: 4px;
}

.mp-diamond {
  position: relative;
  width: 172px;
  height: 172px;
  animation: morphPop 0.28s var(--ease-overshoot) both;
}

.mp-d-outer {
  position: absolute;
  inset: 0;
  border: 1.5px solid var(--accent);
  transform: rotate(45deg);
}

.mp-d-inner {
  position: absolute;
  inset: 18px;
  border: 1px dashed var(--line-strong);
  transform: rotate(45deg);
}

.mp-folio {
  display: flex;
  gap: 12px;
  height: 164px;
  align-items: center;
  animation: morphPop 0.28s var(--ease-overshoot) both;
}

.mp-folio i {
  display: block;
  width: 6px;
  height: 100%;
  background: var(--accent);
  opacity: 0.35;
}

.mp-folio i:nth-child(3) {
  opacity: 0.9;
}

.mp-iris {
  position: relative;
  width: 204px;
  height: 204px;
  animation: morphPop 0.28s var(--ease-overshoot) both;
}

.mp-ring {
  position: absolute;
  border-radius: 50%;
  border: 1.5px solid var(--accent);
}

.mp-ring.r1 { inset: 0; border-style: dashed; opacity: 0.65; }
.mp-ring.r2 { inset: 22px; }

@keyframes morphPop {
  from { opacity: 0; transform: scale(0.76); }
  to { opacity: 1; transform: scale(1); }
}

.seal-core {
  position: relative;
  z-index: 3;
  width: 108px;
  height: 108px;
  border-radius: 2px;
  background: var(--surface-solid);
  border: 1.5px solid var(--line-strong);
  box-shadow: var(--shadow-soft);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  transition:
    transform 0.28s var(--ease-overshoot),
    border-color 0.2s ease;
}

.kinetic-sculpture.active .seal-core {
  border-color: var(--accent);
}

.seal-svg {
  color: var(--ink);
}

.seal-tag {
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.2em;
  color: var(--accent);
}

/* RIGHT: KINETIC ARCHITECTURAL INDEX */
.kinetic-index {
  display: flex;
  flex-direction: column;
  border-top: 1px solid var(--line-strong);
}

.idx-row {
  position: relative;
  display: grid;
  grid-template-columns: 62px minmax(0, 1fr) auto;
  align-items: center;
  gap: 16px;
  padding: 22px 18px 22px 22px;
  border: 0;
  border-bottom: 1px solid var(--line);
  background: transparent;
  text-align: left;
  overflow: hidden;
  transition: transform 0.24s var(--ease-overshoot);
}

.idx-curtain {
  position: absolute;
  inset: 0;
  background: var(--surface-solid);
  transform: scaleX(0);
  transform-origin: left center;
  transition: transform 0.26s var(--ease-snap);
  z-index: 0;
}

.idx-bar {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 3px;
  background: var(--accent);
  transform: scaleY(0);
  transform-origin: center;
  transition: transform 0.24s var(--ease-overshoot);
  z-index: 2;
}

.idx-row.active {
  transform: translateX(10px);
}

.idx-row.active .idx-curtain {
  transform: scaleX(1);
}

.idx-row.active .idx-bar {
  transform: scaleY(1);
}

.idx-num,
.idx-main,
.idx-right {
  position: relative;
  z-index: 1;
}

.idx-num {
  font-size: 2.3rem;
  font-weight: 800;
  line-height: 0.9;
  letter-spacing: 0.02em;
  color: var(--ink-dim);
  transition: color 0.16s ease, transform 0.24s var(--ease-overshoot);
}

.idx-row.active .idx-num {
  color: var(--accent);
  transform: scale(1.06);
}

.idx-main {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.idx-zh {
  font-size: 1.32rem;
  font-weight: 800;
  color: var(--ink);
  letter-spacing: 0.02em;
}

.idx-en {
  font-size: 10px;
  letter-spacing: 0.2em;
  color: var(--ink-dim);
}

.idx-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.idx-count {
  font-size: 11px;
  color: var(--ink-dim);
  padding: 2px 8px;
  border: 1px solid var(--line);
  background: var(--bg);
}

.idx-arrow {
  font-size: 15px;
  font-weight: 700;
  color: var(--accent);
  opacity: 0;
  transform: translateX(-8px);
  transition: opacity 0.18s ease, transform 0.24s var(--ease-overshoot);
}

.idx-row.active .idx-arrow {
  opacity: 1;
  transform: translateX(0);
}

@media (max-width: 1020px) {
  .lobby-inner {
    grid-template-columns: 1fr;
    gap: 32px;
  }
  .kinetic-sculpture {
    display: none;
  }
}
</style>
