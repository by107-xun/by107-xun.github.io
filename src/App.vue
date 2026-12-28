<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import BlackCatCompanion from "./components/BlackCatCompanion.vue";
import EssaysStage from "./components/EssaysStage.vue";
import HudChrome, { type StageId } from "./components/HudChrome.vue";
import LobbyStage from "./components/LobbyStage.vue";
import MatchCutTransition, { type MorphKind } from "./components/MatchCutTransition.vue";
import NowStage from "./components/NowStage.vue";
import PvIntro from "./components/PvIntro.vue";
import RamblingsStage from "./components/RamblingsStage.vue";
import TacticalBackdrop from "./components/TacticalBackdrop.vue";
import WorksStage from "./components/WorksStage.vue";
import { ESSAYS, NOW_PROFILE, RAMBLING_MOODS, RAMBLINGS, WORKS } from "./lib/content";
import { playShutterSlash, playTacticalClick } from "./lib/sound";

const THEME_KEY = "by107.theme.v2";
const PAT_KEY = "by107.catPats.v1";
const PV_SEEN_KEY = "by107.pvSeen.v1";

const STAGE_META: Record<
  StageId,
  { code: string; label: string; watermark: string; morph: MorphKind }
> = {
  lobby: { code: "STAGE // 00", label: "MAIN", watermark: "BY107", morph: "starburst" },
  ramblings: { code: "STAGE // 01", label: "RAMBLINGS", watermark: "01", morph: "aperture" },
  works: { code: "STAGE // 02", label: "OPERATIONS", watermark: "02", morph: "diamond" },
  essays: { code: "STAGE // 03", label: "ARCHIVES", watermark: "03", morph: "folio" },
  now: { code: "STAGE // 04", label: "STATUS", watermark: "04", morph: "iris" },
};

const theme = ref<"dark" | "light">(loadTheme());
const activeStage = ref<StageId>(readHashStage());
const hoverWatermark = ref("");
const laserOn = ref(false);
const patCount = ref(loadPatCount());
const showPv = ref(shouldShowPv());
const pvKey = ref(0);

// Match-cut transition + 3D P5R camera swing state
const morphActive = ref(false);
const morphKind = ref<MorphKind>("diamond");
const morphOrigin = ref({ x: 50, y: 50 });
const morphCode = ref("");
const morphLabel = ref("");
const morphTarget = ref<StageId>("lobby");
const cameraPhase = ref<"idle" | "out" | "in">("idle");
let midTimer = 0;
let endTimer = 0;

interface Spark {
  id: number;
  x: number;
  y: number;
}
const sparks = ref<Spark[]>([]);
let sparkSeq = 0;

const watermarkText = computed(() => {
  if (activeStage.value === "lobby" && hoverWatermark.value) return hoverWatermark.value;
  return STAGE_META[activeStage.value].watermark;
});

function loadTheme(): "dark" | "light" {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch { /* noop */ }
  return "dark";
}

function loadPatCount(): number {
  try {
    const n = Number(localStorage.getItem(PAT_KEY) || "0");
    return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
  } catch {
    return 0;
  }
}

function shouldShowPv(): boolean {
  if (typeof window === "undefined") return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try {
    return sessionStorage.getItem(PV_SEEN_KEY) !== "1";
  } catch {
    return false;
  }
}

function readHashStage(): StageId {
  if (typeof window === "undefined") return "lobby";
  const h = window.location.hash.replace(/^#/, "");
  if (h === "ramblings" || h === "works" || h === "essays" || h === "now") return h;
  return "lobby";
}

function applyTheme(next: "dark" | "light") {
  theme.value = next;
  document.documentElement.setAttribute("data-theme", next);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", next === "dark" ? "#0D0E10" : "#EEF5FF");
  try { localStorage.setItem(THEME_KEY, next); } catch { /* noop */ }
}

function toggleTheme() {
  applyTheme(theme.value === "dark" ? "light" : "dark");
  playTacticalClick(780);
}

function toggleLaser() {
  laserOn.value = !laserOn.value;
  document.body.classList.toggle("laser-mode", laserOn.value);
}

function onPvDone() {
  showPv.value = false;
  try { sessionStorage.setItem(PV_SEEN_KEY, "1"); } catch { /* noop */ }
}

function replayPv() {
  pvKey.value++;
  showPv.value = true;
  playShutterSlash();
}

function navigateTo(next: StageId, ev?: MouseEvent) {
  if (next === activeStage.value || morphActive.value) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const meta = STAGE_META[next];

  if (reduced) {
    activeStage.value = next;
    hoverWatermark.value = "";
    window.scrollTo({ top: 0 });
    history.replaceState(null, "", next === "lobby" ? "#top" : `#${next}`);
    return;
  }

  // Capture exact click origin so Diamond / Iris match-cuts burst directly from your pointer
  const ox = ev ? Math.round((ev.clientX / Math.max(1, window.innerWidth)) * 100) : 50;
  const oy = ev ? Math.round((ev.clientY / Math.max(1, window.innerHeight)) * 100) : 50;

  morphOrigin.value = { x: ox, y: oy };
  morphKind.value = meta.morph;
  morphCode.value = meta.code;
  morphLabel.value = meta.label;
  morphTarget.value = next;
  morphActive.value = true;
  cameraPhase.value = "out";
  playShutterSlash();

  window.clearTimeout(midTimer);
  window.clearTimeout(endTimer);

  midTimer = window.setTimeout(() => {
    activeStage.value = next;
    hoverWatermark.value = "";
    window.scrollTo({ top: 0 });
    history.replaceState(null, "", next === "lobby" ? "#top" : `#${next}`);
    cameraPhase.value = "in";
  }, 290);

  endTimer = window.setTimeout(() => {
    morphActive.value = false;
    cameraPhase.value = "idle";
  }, 760);
}

function incrementPat() {
  patCount.value += 1;
  try { localStorage.setItem(PAT_KEY, String(patCount.value)); } catch { /* noop */ }
}

function onPawReact(x: number, y: number) {
  const id = ++sparkSeq;
  sparks.value.push({ id, x, y });
  window.setTimeout(() => {
    sparks.value = sparks.value.filter((s) => s.id !== id);
  }, 600);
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
  else if (k === "l") toggleLaser();
  else if (e.key === "Escape" && laserOn.value) toggleLaser();
}

onMounted(() => {
  applyTheme(theme.value);
  window.addEventListener("keydown", onKeyDown);
});

onBeforeUnmount(() => {
  window.removeEventListener("keydown", onKeyDown);
  window.clearTimeout(midTimer);
  window.clearTimeout(endTimer);
  document.body.classList.remove("laser-mode");
});
</script>

<template>
  <TacticalBackdrop :watermark="watermarkText" :theme="theme" />

  <HudChrome
    :active-stage="activeStage"
    :theme="theme"
    :laser-on="laserOn"
    @navigate="navigateTo"
    @toggle-theme="toggleTheme"
    @toggle-laser="toggleLaser"
    @replay-pv="replayPv"
  />

  <main class="terminal-main" :class="`cam-${cameraPhase}`">
    <LobbyStage
      v-if="activeStage === 'lobby'"
      :profile="NOW_PROFILE"
      :ramblings="RAMBLINGS"
      :works="WORKS"
      :essays="ESSAYS"
      :theme="theme"
      @navigate="navigateTo"
      @hover-stage="hoverWatermark = $event"
    />

    <RamblingsStage
      v-else-if="activeStage === 'ramblings'"
      :ramblings="RAMBLINGS"
      :moods="RAMBLING_MOODS"
      @paw-react="onPawReact"
    />

    <WorksStage
      v-else-if="activeStage === 'works'"
      :works="WORKS"
    />

    <EssaysStage
      v-else-if="activeStage === 'essays'"
      :essays="ESSAYS"
    />

    <NowStage
      v-else-if="activeStage === 'now'"
      :profile="NOW_PROFILE"
      :pat-count="patCount"
      @pet-cat="incrementPat"
    />
  </main>

  <footer class="hud-bottom mono">
    <span>BY107 // {{ STAGE_META[activeStage].code }}</span>
    <span class="hud-keys">KEYS: 0-4 切换 · L 逗猫</span>
  </footer>

  <MatchCutTransition
    :active="morphActive"
    :kind="morphKind"
    :origin-x="morphOrigin.x"
    :origin-y="morphOrigin.y"
    :code="morphCode"
    :label="morphLabel"
    :target-stage="morphTarget"
  />

  <PvIntro :key="pvKey" :show="showPv" @done="onPvDone" />

  <BlackCatCompanion
    :laser-on="laserOn"
    :pat-count="patCount"
    @pat="incrementPat"
  />

  <div class="spark-layer" aria-hidden="true">
    <span
      v-for="s in sparks"
      :key="s.id"
      class="tac-spark mono"
      :style="{ left: `${s.x}px`, top: `${s.y}px` }"
    >
      +1
    </span>
  </div>
</template>

<style scoped>
.terminal-main {
  position: relative;
  z-index: 2;
  padding-top: 52px;
  transform-origin: center center;
  transition: transform 0.32s var(--ease-snap), opacity 0.24s ease;
}

.terminal-main.cam-out {
  transform: perspective(1400px) rotateY(-5deg) scale(0.96);
  opacity: 0.72;
}

.terminal-main.cam-in {
  animation: camSwingIn 0.44s var(--ease-snap) both;
}

@keyframes camSwingIn {
  from {
    transform: perspective(1400px) rotateY(5deg) scale(1.03);
    opacity: 0.5;
  }
  to {
    transform: perspective(1400px) rotateY(0deg) scale(1);
    opacity: 1;
  }
}

.hud-bottom {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 50;
  height: 28px;
  padding: 0 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: var(--bg);
  border-top: 1px solid var(--line);
  font-size: 10.5px;
  letter-spacing: 0.16em;
  color: var(--ink-dim);
}

.spark-layer {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 120;
}

.tac-spark {
  position: fixed;
  font-size: 12px;
  font-weight: 700;
  color: var(--crimson);
  transform: translate(-50%, -50%);
  animation: sparkLift 0.58s var(--ease-snap) forwards;
}

@keyframes sparkLift {
  from { opacity: 1; transform: translate(-50%, -50%); }
  to { opacity: 0; transform: translate(-50%, -180%); }
}

@media (max-width: 640px) {
  .hud-keys {
    display: none;
  }
}
</style>
