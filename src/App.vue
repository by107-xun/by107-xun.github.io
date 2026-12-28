<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import EssaysView from "./components/EssaysView.vue";
import FloatingNav from "./components/FloatingNav.vue";
import LobbyView from "./components/LobbyView.vue";
import NowView from "./components/NowView.vue";
import ParticleField from "./components/ParticleField.vue";
import RamblingsView from "./components/RamblingsView.vue";
import SpatialPlane, { type ViewId } from "./components/SpatialPlane.vue";
import WorksView from "./components/WorksView.vue";
import { ESSAYS, NOW_PROFILE, RAMBLING_MOODS, RAMBLINGS, WORKS } from "./lib/content";
import { captureSharedMorph } from "./lib/flip";
import type { SculptureKey } from "./lib/particleShapes";
import { playCatPurr, playTacticalClick } from "./lib/sound";

const THEME_KEY = "by107.theme.v8";
const SOUND_KEY = "by107.sound.v8";
const PAT_KEY = "by107.catPats.v1";

function loadTheme(): "light" | "dark" {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch { /* noop */ }
  return "light";
}

function loadSound(): boolean {
  try {
    return localStorage.getItem(SOUND_KEY) === "1";
  } catch {
    return false;
  }
}

function loadPatCount(): number {
  try {
    const n = Number(localStorage.getItem(PAT_KEY) || "0");
    return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
  } catch {
    return 0;
  }
}

function readHashView(): ViewId {
  if (typeof window === "undefined") return "lobby";
  const h = window.location.hash.replace(/^#/, "");
  if (h === "ramblings" || h === "works" || h === "essays" || h === "now") return h;
  return "lobby";
}

const theme = ref<"light" | "dark">(loadTheme());
const soundOn = ref<boolean>(loadSound());
const activeView = ref<ViewId>(readHashView());
const hoverPreview = ref<ViewId | null>(null);
const workSculpture = ref<SculptureKey>("work-partita");
const workDetailOpen = ref(false);
const essayReading = ref(false);
const hasInteractedWithCat = ref(false);
const patCount = ref<number>(loadPatCount());

const pointerX = ref(0);
const pointerY = ref(0);
const pulseSignal = ref<{ id: number; x: number; y: number } | null>(null);
let pulseSeq = 0;

interface TapMark {
  id: number;
  x: number;
  y: number;
}
const tapMarks = ref<TapMark[]>([]);

const activeSculpture = computed<SculptureKey>(() => {
  if (activeView.value === "lobby") return "cat-lobby";
  if (activeView.value === "now") return "cat-now";
  if (activeView.value === "ramblings") return "ramblings";
  if (activeView.value === "essays") return essayReading.value ? "essays-read" : "essays-list";
  return workDetailOpen.value ? "work-detail" : workSculpture.value;
});

function applyTheme(next: "light" | "dark") {
  theme.value = next;
  document.documentElement.setAttribute("data-theme", next);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", next === "dark" ? "#0F141C" : "#ECEFF3");
  try { localStorage.setItem(THEME_KEY, next); } catch { /* noop */ }
}

function toggleTheme() {
  applyTheme(theme.value === "dark" ? "light" : "dark");
  if (soundOn.value) playTacticalClick(theme.value === "light" ? 880 : 620);
}

function toggleSound() {
  soundOn.value = !soundOn.value;
  try { localStorage.setItem(SOUND_KEY, soundOn.value ? "1" : "0"); } catch { /* noop */ }
  if (soundOn.value) playTacticalClick(780);
}

function playSoftTick() {
  if (soundOn.value) playTacticalClick(820);
}

/**
 * 100% interruptible navigation (WWDC Fluid Interfaces):
 * Never locks clicks behind a shutter animation. Captures shared FLIP rect and
 * immediately redirects spatial plane + particle sculpture + route state.
 */
function navigateTo(target: ViewId, sourceEl?: HTMLElement | null) {
  if (target === activeView.value) {
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }

  if (sourceEl && target !== "lobby") {
    captureSharedMorph(target, sourceEl);
  }

  hoverPreview.value = null;
  if (target !== "essays") essayReading.value = false;
  if (target !== "works") workDetailOpen.value = false;

  activeView.value = target;
  window.scrollTo({ top: 0 });
  history.replaceState(null, "", target === "lobby" ? "#top" : `#${target}`);
  if (soundOn.value) playTacticalClick(target === "lobby" ? 660 : 900);
}

function triggerPulse(payload: { x: number; y: number }) {
  pulseSignal.value = { id: ++pulseSeq, x: payload.x, y: payload.y };
}

function onCatTap(payload: { x: number; y: number }) {
  patCount.value += 1;
  try { localStorage.setItem(PAT_KEY, String(patCount.value)); } catch { /* noop */ }
  if (soundOn.value) playCatPurr();

  const id = ++pulseSeq;
  tapMarks.value.push({ id, x: payload.x, y: payload.y });
  window.setTimeout(() => {
    tapMarks.value = tapMarks.value.filter((m) => m.id !== id);
  }, 620);
}

function onPointerMove(e: PointerEvent) {
  pointerX.value = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
  pointerY.value = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
}

function onHashChange() {
  const next = readHashView();
  if (next !== activeView.value) {
    activeView.value = next;
    essayReading.value = false;
    workDetailOpen.value = false;
  }
}

function onKeyDown(e: KeyboardEvent) {
  const tag = (e.target as HTMLElement | null)?.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;

  const k = e.key.toLowerCase();
  if (k === "0") navigateTo("lobby");
  else if (k === "1") navigateTo("ramblings");
  else if (k === "2") navigateTo("works");
  else if (k === "3") navigateTo("essays");
  else if (k === "4") navigateTo("now");
}

onMounted(() => {
  applyTheme(theme.value);
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("hashchange", onHashChange);
});

onBeforeUnmount(() => {
  window.removeEventListener("pointermove", onPointerMove);
  window.removeEventListener("keydown", onKeyDown);
  window.removeEventListener("hashchange", onHashChange);
});
</script>

<template>
  <!-- Actor 1: Single persistent architectural blue-grey geometric plane -->
  <SpatialPlane
    :view="activeView"
    :hover-preview="hoverPreview"
    :essay-reading="essayReading"
    :work-detail-open="workDetailOpen"
    :pointer-x="pointerX"
    :pointer-y="pointerY"
  />

  <!-- Actor 2: Single persistent 2.5D physical particle coalescence sculpture -->
  <ParticleField
    :sculpture="activeSculpture"
    :theme="theme"
    :hover-preview="hoverPreview"
    :pulse-signal="pulseSignal"
    @cat-tap="onCatTap"
    @first-interact="hasInteractedWithCat = true"
  />

  <!-- Borderless floating corner anchors -->
  <FloatingNav
    :view="activeView"
    :theme="theme"
    :sound-on="soundOn"
    @navigate="navigateTo"
    @toggle-theme="toggleTheme"
    @toggle-sound="toggleSound"
  />

  <!-- Continuous spatial content layer (interruptible, zero black curtain) -->
  <main class="space-stage">
    <Transition name="space-morph" mode="out-in">
      <LobbyView
        v-if="activeView === 'lobby'"
        key="lobby"
        :profile="NOW_PROFILE"
        :ramblings="RAMBLINGS"
        :works="WORKS"
        :essays="ESSAYS"
        :has-interacted-with-cat="hasInteractedWithCat"
        @navigate="navigateTo"
        @hover-preview="hoverPreview = $event"
      />

      <RamblingsView
        v-else-if="activeView === 'ramblings'"
        key="ramblings"
        :ramblings="RAMBLINGS"
        :moods="RAMBLING_MOODS"
        @pulse="triggerPulse"
        @tick="playSoftTick"
      />

      <WorksView
        v-else-if="activeView === 'works'"
        key="works"
        :works="WORKS"
        @sculpture-change="workSculpture = $event"
        @detail-toggle="workDetailOpen = $event"
        @tick="playSoftTick"
      />

      <EssaysView
        v-else-if="activeView === 'essays'"
        key="essays"
        :essays="ESSAYS"
        @reading-change="essayReading = $event"
        @tick="playSoftTick"
      />

      <NowView
        v-else
        key="now"
        :profile="NOW_PROFILE"
        :pat-count="patCount"
      />
    </Transition>
  </main>

  <!-- Subtle ink-dot click feedback when tapping the black cat sculpture -->
  <div class="tap-layer" aria-hidden="true">
    <span
      v-for="m in tapMarks"
      :key="m.id"
      class="tap-mark mono"
      :style="{ left: `${m.x}px`, top: `${m.y}px` }"
    >
      +1
    </span>
  </div>
</template>

<style scoped>
.space-stage {
  position: relative;
  z-index: 10;
  min-height: 100vh;
}

/* Crisp, fast non-blocking content dissolve while persistent actors morph smoothly */
.space-morph-enter-active {
  transition: opacity 0.24s var(--ease-morph), transform 0.28s var(--ease-morph);
}

.space-morph-leave-active {
  transition: opacity 0.14s var(--ease-exit), transform 0.14s var(--ease-exit);
}

.space-morph-enter-from {
  opacity: 0;
  transform: translateY(6px);
}

.space-morph-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

.tap-layer {
  position: fixed;
  inset: 0;
  z-index: 60;
  pointer-events: none;
}

.tap-mark {
  position: fixed;
  font-size: 12px;
  font-weight: 700;
  color: var(--accent);
  transform: translate(-50%, -50%);
  animation: markFloat 0.6s var(--ease-morph) forwards;
}

@keyframes markFloat {
  0% {
    opacity: 0.95;
    transform: translate(-50%, -40%) scale(0.8);
  }
  100% {
    opacity: 0;
    transform: translate(-50%, -220%) scale(1.05);
  }
}
</style>
