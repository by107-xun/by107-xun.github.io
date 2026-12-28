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
  theme: "dark" | "light";
}>();

const emit = defineEmits<{
  (e: "navigate", stage: StageId, ev?: MouseEvent): void;
  (e: "hover-stage", code: string): void;
}>();

const clock = ref("");
const dateStr = ref("");
const handAngle = ref(0);
const minuteAngle = ref(0);
const hoveredId = ref<StageId | null>(null);
const cam = ref({ x: 0, y: 0 });
let timer = 0;

function tick() {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  clock.value = `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
  dateStr.value = `${d.getFullYear()}.${p(d.getMonth() + 1)}.${p(d.getDate())}`;
  handAngle.value = ((d.getHours() % 12) + d.getMinutes() / 60) * 30;
  minuteAngle.value = (d.getMinutes() + d.getSeconds() / 60) * 6;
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

const activeMorphPreview = computed(() => {
  const hit = menuItems.find((m) => m.id === hoveredId.value);
  return hit ? hit.shape : "idle";
});

const monolithCaption = computed(() => {
  if (hoveredId.value === "ramblings") return "01 // LOG";
  if (hoveredId.value === "works") return "02 // OPS";
  if (hoveredId.value === "essays") return "03 // DOC";
  if (hoveredId.value === "now") return "04 // NOW";
  return "UNIT // 107";
});

const rawSubLine = computed(() => {
  if (hoveredId.value === "ramblings") return "01 // RAMBLINGS · 碎碎念";
  if (hoveredId.value === "works") return "02 // OPERATIONS · 作品轨";
  if (hoveredId.value === "essays") return "03 // ARCHIVES · 随笔";
  if (hoveredId.value === "now") return "04 // STATUS · 此刻";
  return props.theme === "light" ? "COBALT // PERSONAL ARCHIVE" : "CARBON // PERSONAL ARCHIVE";
});

const scrambledSub = useScramble(rawSubLine, 160);
const scrambledCaption = useScramble(monolithCaption, 145);

function onEnter(item: (typeof menuItems)[number], idx = 0) {
  hoveredId.value = item.id;
  emit("hover-stage", item.code);
  playTacticalClick(640 + idx * 70);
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

function onKey(e: KeyboardEvent) {
  const tag = (e.target as HTMLElement | null)?.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault();
    const cur = menuItems.findIndex((m) => m.id === hoveredId.value);
    const delta = e.key === "ArrowDown" ? 1 : -1;
    const next = cur === -1 ? (delta > 0 ? 0 : menuItems.length - 1) : (cur + delta + menuItems.length) % menuItems.length;
    onEnter(menuItems[next], next);
  } else if (e.key === "Enter" && hoveredId.value) {
    const activeEl = document.activeElement;
    if (!activeEl || activeEl === document.body) {
      e.preventDefault();
      emit("navigate", hoveredId.value);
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
            <div class="coord-sub mono">
              {{ scrambledSub }}
            </div>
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

      <!-- CENTER: Pure Kinetic Geometric Astrolabe & Dark-Hour Prism Poster (No standing cutout!) -->
      <div class="lobby-totem" :class="[`preview-${activeMorphPreview}`, { 'is-hot': Boolean(hoveredId) }]">
        <!-- Plane 0: Skewed Graphic Monolith + Houndstooth + Halftone + Crystalline Sheen -->
        <div
          class="totem-monolith"
          :style="{ transform: `translate3d(${cam.x * -14}px, ${cam.y * -10}px, 0) skewX(-10deg)` }"
          aria-hidden="true"
        >
          <div class="monolith-halftone" />
          <div class="monolith-sheen" />
          <div class="monolith-big-num display">107</div>
          <svg class="monolith-ht" width="100%" height="26" preserveAspectRatio="none">
            <defs>
              <pattern id="totem-ht-pat" width="14" height="14" patternUnits="userSpaceOnUse">
                <path d="M0 0h7v7H0zM7 7h7v7H7z" fill="currentColor" opacity="0.22" />
                <path d="M3.5 0L7 3.5 3.5 7H0V3.5zM10.5 7L14 10.5 10.5 14H7v-3.5z" fill="currentColor" opacity="0.48" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#totem-ht-pat)" />
          </svg>
        </div>

        <!-- Plane 1: P3R Dark-Hour Roman Clock & Arknights Orbital Astrolabe -->
        <svg
          class="totem-astrolabe"
          viewBox="0 0 360 360"
          fill="none"
          :style="{ transform: `translate3d(${cam.x * -4}px, ${cam.y * -4}px, 0)` }"
          aria-hidden="true"
        >
          <!-- Outer segmented orbital ring -->
          <circle cx="180" cy="180" r="162" stroke="var(--line-strong)" stroke-width="1" stroke-dasharray="2 7" />
          <circle cx="180" cy="180" r="144" stroke="var(--contrast)" stroke-width="1.2" stroke-dasharray="38 14 8 14" opacity="0.55" class="spin-slow" />
          <!-- Rotating inner diamond prism -->
          <polygon points="180,36 324,180 180,324 36,180" stroke="var(--accent-edge)" stroke-width="1.3" opacity="0.78" class="spin-rev" />
          <circle cx="180" cy="180" r="96" stroke="var(--accent-edge)" stroke-width="1" opacity="0.52" />

          <!-- Cardinal Roman numerals (P3R Dark-Hour nod) -->
          <g font-family="Barlow Condensed, sans-serif" font-weight="700" font-size="13" text-anchor="middle">
            <text x="180" y="30" class="clock-num-mono">XII</text>
            <text x="332" y="185" class="clock-num-canvas">III</text>
            <text x="180" y="334" class="clock-num-mono">VI</text>
            <text x="28" y="185" class="clock-num-canvas">IX</text>
          </g>

          <!-- Live real-time subtle clock hands -->
          <line
            x1="180"
            y1="180"
            x2="180"
            y2="92"
            stroke="var(--accent-edge)"
            stroke-width="1.6"
            stroke-linecap="square"
            :transform="`rotate(${minuteAngle} 180 180)`"
            opacity="0.78"
          />
          <line
            x1="180"
            y1="180"
            x2="180"
            y2="120"
            stroke="var(--hazard)"
            stroke-width="2.4"
            stroke-linecap="square"
            :transform="`rotate(${handAngle} 180 180)`"
          />
        </svg>

        <!-- Plane 2: Interactive Match-Cut Morph Preview Core! -->
        <div
          class="totem-core"
          :style="{ transform: `translate3d(${cam.x * 14}px, ${cam.y * 10}px, 0)` }"
        >
          <!-- Dynamic geometric morph state reacting to menu hover -->
          <div class="morph-stage" aria-hidden="true">
            <div v-if="activeMorphPreview === 'aperture'" class="morph-aperture">
              <span class="ap-line top" />
              <span class="ap-line mid" />
              <span class="ap-line bot" />
            </div>
            <div v-else-if="activeMorphPreview === 'diamond'" class="morph-diamond">
              <span class="md-outer" />
              <span class="md-inner" />
            </div>
            <div v-else-if="activeMorphPreview === 'folio'" class="morph-folio">
              <i v-for="n in 5" :key="n" :style="{ '--fi': n }" />
            </div>
            <div v-else-if="activeMorphPreview === 'iris'" class="morph-iris">
              <span class="mi-ring r1" />
              <span class="mi-ring r2" />
              <span class="mi-ring r3" />
            </div>
          </div>

          <div class="core-seal-plate">
            <By107Emblem :size="82" class="core-emblem" />
          </div>
          <span class="core-code mono">{{ scrambledCaption }}</span>
        </div>

        <!-- Plane 3: Foreground Viewfinder Framing Marks -->
        <div
          class="totem-hud"
          :style="{ transform: `translate3d(${cam.x * 20}px, ${cam.y * 12}px, 0)` }"
          aria-hidden="true"
        >
          <span class="kv-corner tl" />
          <span class="kv-corner br" />
          <span class="kv-tag mono">SEAL // BY107</span>
          <span class="kv-vert mono">千鳥格 / 黑猫</span>
        </div>
      </div>

      <!-- RIGHT: 4 True Parallelogram Stage Plates with Match-Cut Seed Icons -->
      <div class="lobby-menu" @mouseleave="onLeave">
        <button
          v-for="(item, idx) in menuItems"
          :key="item.id"
          type="button"
          class="skew-plate plate-in"
          :class="{ hovered: hoveredId === item.id }"
          :style="{ animationDelay: `${idx * 65 + 70}ms` }"
          @mouseenter="onEnter(item, idx)"
          @focus="onEnter(item, idx)"
          @click="emit('navigate', item.id, $event)"
        >
          <span class="plate-bg" aria-hidden="true" />
          <span class="plate-content">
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
  grid-template-columns: minmax(270px, 0.92fr) minmax(300px, 0.98fr) minmax(300px, 1fr);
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
  opacity: 0.55;
  pointer-events: none;
  user-select: none;
}

.crimson-slash {
  position: absolute;
  left: -12px;
  bottom: 8px;
  width: 74%;
  height: 16px;
  background: var(--crimson);
  transform: skewX(-18deg);
  z-index: 0;
  box-shadow: 5px 5px 0 var(--accent-edge);
}

[data-theme="dark"] .crimson-slash {
  box-shadow: none;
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
  transition: transform 0.2s var(--ease-snap), border-color 0.18s ease, box-shadow 0.2s ease;
}

.latest-ticker:hover {
  transform: translateX(6px);
  border-color: var(--crimson);
  box-shadow: var(--shadow-hard);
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
  opacity: 0.85;
}

/* CENTER COLUMN: PURE INTERACTIVE GEOMETRIC ASTROLABE & PRISM POSTER */
.lobby-totem {
  position: relative;
  height: min(560px, 70vh);
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}

.totem-monolith {
  position: absolute;
  width: 66%;
  height: 76%;
  background: var(--mono-bg);
  overflow: hidden;
  box-shadow: var(--shadow-hard);
  color: var(--mono-ink);
  transition: background 0.3s ease, transform 0.22s ease-out;
}

.lobby-totem.is-hot .totem-monolith {
  background: var(--mono-bg-hot);
}

.monolith-halftone {
  position: absolute;
  inset: 0;
  background-image: radial-gradient(var(--mono-dot) 1.4px, transparent 1.4px);
  background-size: 9px 9px;
}

.monolith-sheen {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    125deg,
    rgba(255, 255, 255, 0.24) 0%,
    transparent 38%,
    transparent 68%,
    rgba(255, 255, 255, 0.12) 100%
  );
}

.monolith-big-num {
  position: absolute;
  right: -10px;
  top: -12px;
  font-size: 9.2rem;
  font-weight: 800;
  line-height: 0.8;
  color: var(--mono-code);
  letter-spacing: -0.04em;
  user-select: none;
}

.monolith-ht {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 22px;
  display: block;
}

.totem-astrolabe {
  position: relative;
  z-index: 2;
  width: min(370px, 102%);
  height: auto;
  transition: transform 0.22s ease-out;
}

.clock-num-mono {
  fill: var(--mono-ink);
  opacity: 0.94;
  transition: fill 0.24s ease;
}

[data-theme="dark"] .lobby-totem.is-hot .clock-num-mono {
  fill: var(--contrast-ink);
}

.clock-num-canvas {
  fill: var(--ink);
  opacity: 0.82;
}

.spin-slow {
  transform-origin: 180px 180px;
  animation: astSpin 46s linear infinite;
}

.spin-rev {
  transform-origin: 180px 180px;
  animation: astSpin 34s linear infinite reverse;
}

@keyframes astSpin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.totem-core {
  position: absolute;
  z-index: 3;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  transition: transform 0.18s ease-out;
}

.core-seal-plate {
  position: relative;
  z-index: 2;
  width: 118px;
  height: 118px;
  display: grid;
  place-items: center;
  background: var(--bg);
  border: 2px solid var(--contrast);
  transform: rotate(45deg);
  box-shadow: var(--shadow-hard);
  transition: transform 0.34s var(--ease-snap), border-color 0.2s ease;
}

.lobby-totem.is-hot .core-seal-plate {
  transform: rotate(45deg) scale(1.06);
  border-color: var(--accent-edge);
}

.core-emblem {
  color: var(--ink);
  transform: rotate(-45deg);
}

.core-code {
  position: relative;
  z-index: 2;
  margin-top: 16px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.22em;
  padding: 4px 10px;
  background: var(--contrast);
  color: var(--contrast-ink);
}

/* Interactive Match-Cut Preview Geometry around Core */
.morph-stage {
  position: absolute;
  inset: -70px;
  display: grid;
  place-items: center;
  pointer-events: none;
}

.morph-aperture {
  width: 240px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  animation: popSnap 0.26s var(--ease-snap) both;
}

.ap-line {
  display: block;
  height: 3px;
  background: var(--accent-edge);
}

.ap-line.mid {
  height: 6px;
  background: var(--hazard);
}

.morph-diamond {
  position: relative;
  width: 196px;
  height: 196px;
  display: grid;
  place-items: center;
  animation: popSnap 0.28s var(--ease-snap) both;
}

.md-outer {
  position: absolute;
  inset: 0;
  border: 2px solid var(--accent-edge);
  transform: rotate(45deg);
}

.md-inner {
  position: absolute;
  inset: 18px;
  border: 1.5px dashed var(--hazard);
  transform: rotate(45deg);
}

.morph-folio {
  display: flex;
  gap: 12px;
  height: 196px;
  align-items: center;
  animation: popSnap 0.26s var(--ease-snap) both;
}

.morph-folio i {
  display: block;
  width: 12px;
  height: 100%;
  background: var(--accent-edge);
  opacity: 0.65;
}

.morph-folio i:nth-child(odd) {
  height: 76%;
  background: var(--hazard);
}

.morph-iris {
  position: relative;
  width: 224px;
  height: 224px;
  display: grid;
  place-items: center;
  animation: popSnap 0.28s var(--ease-snap) both;
}

.mi-ring {
  position: absolute;
  border-radius: 50%;
  border: 1.5px solid var(--accent-edge);
}

.mi-ring.r1 { inset: 0; border-style: dashed; }
.mi-ring.r2 { inset: 18px; border-color: var(--hazard); }
.mi-ring.r3 { inset: 36px; opacity: 0.6; }

@keyframes popSnap {
  from { opacity: 0; transform: scale(0.74); }
  to { opacity: 1; transform: scale(1); }
}

.totem-hud {
  position: absolute;
  inset: 9% 6%;
  z-index: 4;
  transition: transform 0.18s ease-out;
}

.kv-corner {
  position: absolute;
  width: 22px;
  height: 22px;
  border-color: var(--contrast);
  border-style: solid;
  transition: transform 0.28s var(--ease-overshoot), border-color 0.2s ease;
}

.kv-corner.tl { top: 0; left: 0; border-width: 2px 0 0 2px; }
.kv-corner.br { bottom: 0; right: 0; border-width: 0 2px 2px 0; }

.lobby-totem.is-hot .kv-corner.tl { transform: translate(8px, 8px); border-color: var(--crimson); }
.lobby-totem.is-hot .kv-corner.br { transform: translate(-8px, -8px); border-color: var(--crimson); }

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
    transform 0.24s var(--ease-overshoot),
    border-color 0.18s ease,
    box-shadow 0.22s ease;
}

.plate-in {
  animation: plateSlideIn 0.38s var(--ease-overshoot) backwards;
}

@keyframes plateSlideIn {
  from { opacity: 0; transform: translate3d(30px, 0, 0) skewX(-12deg); }
  to { opacity: 1; transform: translate3d(0, 0, 0) skewX(-12deg); }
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
  box-shadow: var(--shadow-accent);
}

[data-theme="dark"] .skew-plate:hover,
[data-theme="dark"] .skew-plate.hovered {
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

.shape-seed {
  flex: none;
  width: 14px;
  height: 14px;
  position: relative;
  display: grid;
  place-items: center;
  transition: transform 0.26s var(--ease-snap);
}

.seed-aperture::before { content: ""; width: 14px; height: 3px; background: var(--crimson); }
.seed-diamond::before { content: ""; width: 10px; height: 10px; border: 2px solid var(--crimson); transform: rotate(45deg); }
.seed-folio::before { content: ""; width: 10px; height: 12px; border-left: 3px solid var(--crimson); border-right: 3px solid var(--crimson); }
.seed-iris::before { content: ""; width: 12px; height: 12px; border-radius: 50%; border: 2px solid var(--crimson); }

.skew-plate:hover .shape-seed { transform: scale(1.28) rotate(45deg); }
.skew-plate:hover .seed-aperture::before { background: var(--accent-edge); }
.skew-plate:hover .seed-diamond::before,
.skew-plate:hover .seed-folio::before,
.skew-plate:hover .seed-iris::before { border-color: var(--accent-edge); }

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
  color: var(--accent-edge);
}

[data-theme="dark"] .skew-plate:hover .plate-code,
[data-theme="dark"] .skew-plate.hovered .plate-code {
  color: var(--hazard);
}

.skew-plate:hover .plate-zh,
.skew-plate.hovered .plate-zh,
.skew-plate:hover .plate-en,
.skew-plate.hovered .plate-en {
  color: #f4f9ff;
}

.skew-plate:hover .plate-meta,
.skew-plate.hovered .plate-meta {
  color: #f4f9ff;
  border-color: rgba(244, 249, 255, 0.5);
}

@media (max-width: 1080px) {
  .lobby-inner {
    grid-template-columns: 1fr 1fr;
    gap: 28px;
  }
  .lobby-totem {
    grid-column: 1 / -1;
    order: -1;
    height: 310px;
  }
}

@media (max-width: 720px) {
  .lobby-inner {
    grid-template-columns: 1fr;
  }
  .skew-plate:nth-child(n) { margin-left: 0; }
  .skew-plate { transform: skewX(-6deg); }
  .plate-content { transform: skewX(6deg); padding: 14px 16px; }
  .skew-plate:hover,
  .skew-plate.hovered { transform: skewX(-6deg) translateX(-4px); }
}
</style>
