<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import EssaysContent from "./components/EssaysContent.vue";
import HomeContent from "./components/HomeContent.vue";
import NowContent from "./components/NowContent.vue";
import RamblingsContent from "./components/RamblingsContent.vue";
import SilkParticleField from "./components/SilkParticleField.vue";
import WorksContent from "./components/WorksContent.vue";
import { ESSAYS, NOW_PROFILE, RAMBLING_MOODS, RAMBLINGS, WORKS } from "./lib/content";
import type { SilkMode } from "./lib/silkParticles";
import { playCatPurr, playTacticalClick } from "./lib/sound";

type RouteId = "home" | "ramblings" | "works" | "essays" | "now";

const THEME_KEY = "by107.theme.v9";
const SOUND_KEY = "by107.sound.v9";

const NAV_ITEMS: Array<{ id: RouteId; label: string; star: string }> = [
  { id: "home", label: "星野", star: "POLARIS" },
  { id: "ramblings", label: "浮光", star: "SPICA" },
  { id: "works", label: "造物", star: "VEGA" },
  { id: "essays", label: "长笺", star: "ALTAIR" },
  { id: "now", label: "停云", star: "CAPELLA" },
];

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

function readHashRoute(): RouteId {
  if (typeof window === "undefined") return "home";
  const h = window.location.hash.replace(/^#/, "");
  if (h === "ramblings" || h === "works" || h === "essays" || h === "now") return h;
  return "home";
}

const theme = ref<"light" | "dark">(loadTheme());
const soundOn = ref<boolean>(loadSound());
const activeRoute = ref<RouteId>(readHashRoute());
const workSilk = ref<SilkMode>("work-partita");
const essayReading = ref(false);
const essaySilk = ref<SilkMode | null>(null);

// Easter Eggs: (1) Space freezes flowing particles for 3D inspection, (2) typing "cat"/"meow" or triple-clicking cobalt dot summons minimalist one-line cat
const frozen = ref(false);
const easterCatActive = ref(false);
const whisperToast = ref("");
let easterCatTimer = 0;
let toastTimer = 0;
let dotClicks = 0;
let dotResetTimer = 0;
let typedBuffer = "";

// Live outer gutter clock & late-night whisper
const clockStr = ref("");
const isLateNight = ref(false);
let clockTimer = 0;

const pulseSignal = ref<{ id: number; x: number; y: number } | null>(null);
let pulseSeq = 0;

const currentSilk = computed<SilkMode>(() => {
  if (easterCatActive.value) return "easter-cat";
  if (activeRoute.value === "home") return "home";
  if (activeRoute.value === "works") return workSilk.value;
  if (activeRoute.value === "ramblings") return "ramblings";
  if (activeRoute.value === "essays") {
    return essaySilk.value ?? (essayReading.value ? "essays-read" : "essays-list");
  }
  return "now";
});

function showWhisper(msg: string, ms = 3200) {
  whisperToast.value = msg;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    whisperToast.value = "";
  }, ms);
}

function triggerCatEasterEgg() {
  easterCatActive.value = true;
  frozen.value = false;
  if (soundOn.value) playCatPurr();
  showWhisper("by107 · >ω<", 4400);
  window.clearTimeout(easterCatTimer);
  easterCatTimer = window.setTimeout(() => {
    easterCatActive.value = false;
  }, 5000);
}

function onBrandDotClick() {
  dotClicks += 1;
  window.clearTimeout(dotResetTimer);
  if (dotClicks >= 3) {
    dotClicks = 0;
    triggerCatEasterEgg();
    return;
  }
  if (soundOn.value) playTacticalClick(720 + dotClicks * 120);
  dotResetTimer = window.setTimeout(() => {
    dotClicks = 0;
  }, 900);
}

function toggleFreeze() {
  frozen.value = !frozen.value;
  if (soundOn.value) playTacticalClick(frozen.value ? 520 : 860);
  showWhisper(frozen.value ? "时间定格 · 移动鼠标环视" : "恢复流动", 2200);
}

function applyTheme(next: "light" | "dark") {
  theme.value = next;
  document.documentElement.setAttribute("data-theme", next);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", next === "dark" ? "#0B0F16" : "#EAEFF5");
  try { localStorage.setItem(THEME_KEY, next); } catch { /* noop */ }
}

function setTheme(next: "light" | "dark") {
  if (theme.value === next) return;
  applyTheme(next);
  if (soundOn.value) playTacticalClick(next === "light" ? 880 : 620);
}

function toggleSound() {
  soundOn.value = !soundOn.value;
  try { localStorage.setItem(SOUND_KEY, soundOn.value ? "1" : "0"); } catch { /* noop */ }
  if (soundOn.value) playTacticalClick(780);
}

function playSoftTick() {
  if (soundOn.value) playTacticalClick(820);
}

function navigateTo(next: RouteId) {
  if (next === activeRoute.value) return;
  easterCatActive.value = false;
  if (next !== "essays") {
    essayReading.value = false;
    essaySilk.value = null;
  }
  activeRoute.value = next;
  history.replaceState(null, "", next === "home" ? "#top" : `#${next}`);
  if (soundOn.value) playTacticalClick(next === "home" ? 680 : 880);
}

function triggerPulse(payload: { x: number; y: number }) {
  pulseSignal.value = { id: ++pulseSeq, x: payload.x, y: payload.y };
}

function updateClock() {
  const now = new Date();
  const h = now.getHours();
  const hh = String(h).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  const ss = String(now.getSeconds()).padStart(2, "0");
  clockStr.value = `${hh}:${mm}:${ss}`;
  isLateNight.value = h < 5 || h >= 23;
}

function onHashChange() {
  const next = readHashRoute();
  if (next !== activeRoute.value) {
    activeRoute.value = next;
    essayReading.value = false;
  }
}

function onKeyDown(e: KeyboardEvent) {
  const tag = (e.target as HTMLElement | null)?.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;

  const k = e.key.toLowerCase();

  // Easter Egg #1: Space freezes the flowing silk wave in 3D space
  if (e.code === "Space" && activeRoute.value !== "essays") {
    e.preventDefault();
    toggleFreeze();
    return;
  }

  // Easter Egg #2: Type "by107", "cat", or "meow" anywhere (suppress 1/0 route jump while typing "by107")
  if (k.length === 1 && /[a-z0-9]/.test(k)) {
    const typingSig =
      (typedBuffer.endsWith("by") && k === "1") ||
      (typedBuffer.endsWith("by1") && k === "0") ||
      (typedBuffer.endsWith("by10") && k === "7");
    typedBuffer = (typedBuffer + k).slice(-8);
    if (
      typedBuffer.endsWith("by107") ||
      typedBuffer.endsWith("cat") ||
      typedBuffer.endsWith("meow")
    ) {
      typedBuffer = "";
      triggerCatEasterEgg();
      return;
    }
    if (typingSig) return;
  }

  // Route hotkeys
  if (k === "0") { navigateTo("home"); return; }
  if (k === "1") { navigateTo("ramblings"); return; }
  if (k === "2") { navigateTo("works"); return; }
  if (k === "3") { navigateTo("essays"); return; }
  if (k === "4") { navigateTo("now"); return; }
}

onMounted(() => {
  applyTheme(theme.value);
  updateClock();
  clockTimer = window.setInterval(updateClock, 1000);
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("hashchange", onHashChange);
});

onBeforeUnmount(() => {
  window.clearInterval(clockTimer);
  window.clearTimeout(easterCatTimer);
  window.clearTimeout(toastTimer);
  window.clearTimeout(dotResetTimer);
  window.removeEventListener("keydown", onKeyDown);
  window.removeEventListener("hashchange", onHashChange);
});
</script>

<template>
  <div class="gallery-outer">
    <!-- Outer left vertical architectural margin controls -->
    <aside class="outer-left mono" aria-label="显示切换">
      <button
        type="button"
        class="gutter-toggle"
        :class="{ active: theme === 'light' }"
        @click="setTheme('light')"
      >
        <span class="sq" aria-hidden="true">{{ theme === "light" ? "■" : "□" }}</span>
        <span>LIGHT</span>
      </button>

      <button
        type="button"
        class="gutter-toggle"
        :class="{ active: theme === 'dark' }"
        @click="setTheme('dark')"
      >
        <span class="sq" aria-hidden="true">{{ theme === "dark" ? "■" : "□" }}</span>
        <span>DARK</span>
      </button>

      <button
        type="button"
        class="gutter-toggle"
        :class="{ active: soundOn }"
        @click="toggleSound"
      >
        <span class="sq" aria-hidden="true">{{ soundOn ? "■" : "□" }}</span>
        <span>AUDIO</span>
      </button>
    </aside>

    <!-- Single unbroken hairline architectural gallery frame -->
    <div class="gallery-frame">
      <!-- Full-bleed silky 3D stippled particle manifold inside the frame -->
      <SilkParticleField
        :mode="currentSilk"
        :theme="theme"
        :frozen="frozen"
        :pulse-signal="pulseSignal"
      />

      <!-- Pinned top-left identity & minimal vertical navigation (never jumps!) -->
      <header class="frame-header">
        <div class="brand-lockup">
          <button
            type="button"
            class="brand-wordmark"
            aria-label="by107 首页"
            @click="navigateTo('home')"
          >
            by107
          </button>
          <button
            type="button"
            class="brand-dot-btn"
            aria-label="彩蛋小蓝点"
            title="·"
            @click="onBrandDotClick"
          >
            <span class="brand-dot" :class="{ glowing: easterCatActive }" />
          </button>
        </div>

        <p class="brand-role">一隅自留地</p>

        <nav class="side-nav" aria-label="站点导航">
          <button
            v-for="item in NAV_ITEMS"
            :key="item.id"
            type="button"
            class="side-nav-item"
            :class="{ active: activeRoute === item.id }"
            :aria-current="activeRoute === item.id ? 'page' : undefined"
            @click="navigateTo(item.id)"
          >
            <span class="nav-dot" aria-hidden="true" />
            <span class="nav-label">{{ item.label }}</span>
            <span class="nav-star mono" aria-hidden="true">{{ item.star }}</span>
          </button>
        </nav>
      </header>

      <!-- Whisper toast for discovered easter eggs -->
      <Transition name="whisper">
        <p v-if="whisperToast" class="whisper-toast mono" role="status">
          {{ whisperToast }}
        </p>
      </Transition>

      <!-- Continuous right/full-frame content layer -->
      <main class="frame-stage">
        <Transition name="stage-fade" mode="out-in">
          <HomeContent
            v-if="activeRoute === 'home'"
            key="home"
            :profile="NOW_PROFILE"
            :frozen="frozen"
          />

          <RamblingsContent
            v-else-if="activeRoute === 'ramblings'"
            key="ramblings"
            :ramblings="RAMBLINGS"
            :moods="RAMBLING_MOODS"
            @pulse="triggerPulse"
            @tick="playSoftTick"
          />

          <WorksContent
            v-else-if="activeRoute === 'works'"
            key="works"
            :works="WORKS"
            @silk-change="workSilk = $event"
            @tick="playSoftTick"
          />

          <EssaysContent
            v-else-if="activeRoute === 'essays'"
            key="essays"
            :essays="ESSAYS"
            @reading-change="essayReading = $event"
            @silk-change="essaySilk = $event"
            @pulse="triggerPulse"
            @tick="playSoftTick"
          />

          <NowContent
            v-else
            key="now"
            :profile="NOW_PROFILE"
          />
        </Transition>
      </main>
    </div>

    <!-- Outer bottom architectural margin line -->
    <footer class="outer-bottom mono">
      <span>© by107</span>
      <span class="outer-right-meta">
        <button
          type="button"
          class="mobile-theme-chip"
          @click="setTheme(theme === 'light' ? 'dark' : 'light')"
        >
          {{ theme === "light" ? "DARK" : "LIGHT" }}
        </button>
        <button type="button" class="freeze-chip" @click="toggleFreeze">
          {{ frozen ? "SPACE 恢复" : "SPACE 定格" }}
        </button>
        <span class="meta-sep" aria-hidden="true">·</span>
        <span>{{ clockStr }}</span>
        <span v-if="isLateNight" class="late-whisper">· 深夜</span>
      </span>
    </footer>
  </div>
</template>

<style scoped>
.gallery-outer {
  position: relative;
  width: 100%;
  height: 100%;
  padding: var(--frame-inset);
  background: var(--outer-bg);
  transition: background-color 0.36s var(--ease-morph);
}

/* Single razor-thin 1px architectural gallery frame */
.gallery-frame {
  position: relative;
  width: 100%;
  height: 100%;
  border: 1px solid var(--frame-line);
  background-color: var(--stage-bg);
  background-image: var(--stage-glow);
  overflow: hidden;
  transition:
    border-color 0.36s var(--ease-morph),
    background-color 0.36s var(--ease-morph);
}

/* Outer left vertical switches — native vertical-rl dead-centered in outer gutter */
.outer-left {
  position: fixed;
  left: 0;
  bottom: var(--frame-inset);
  width: var(--frame-inset);
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 16px;
  writing-mode: vertical-rl;
  transform: rotate(180deg);
  font-size: 10px;
  letter-spacing: 0.14em;
  color: var(--ink-muted);
  z-index: 30;
  white-space: nowrap;
}

.gutter-toggle {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 2px 4px;
  color: var(--ink-muted);
  transition: color 0.16s ease;
}

.gutter-toggle:hover,
.gutter-toggle.active {
  color: var(--ink);
}

.sq {
  font-size: 9px;
  color: var(--accent);
}

.gutter-toggle:not(.active) .sq {
  color: var(--ink-muted);
}

/* Outer bottom margin */
.outer-bottom {
  position: fixed;
  left: var(--frame-inset);
  right: var(--frame-inset);
  bottom: 0;
  height: var(--frame-inset);
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 10px;
  letter-spacing: 0.1em;
  color: var(--ink-muted);
  z-index: 30;
}

.outer-right-meta {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.freeze-chip,
.mobile-theme-chip {
  color: var(--ink-muted);
  transition: color 0.15s ease;
}

.freeze-chip:hover,
.mobile-theme-chip:hover {
  color: var(--accent);
}

.mobile-theme-chip {
  display: none;
}

.meta-sep {
  opacity: 0.45;
}

.late-whisper {
  color: var(--accent);
}

/* Top-left pinned ultra-light identity & vertical nav */
.frame-header {
  position: absolute;
  top: clamp(26px, 4.2vw, 52px);
  left: clamp(26px, 4.2vw, 54px);
  z-index: 20;
  pointer-events: auto;
}

.brand-lockup {
  display: inline-flex;
  align-items: baseline;
  gap: 4px;
}

.brand-wordmark {
  font-family: var(--font-display);
  font-size: clamp(36px, 4vw, 52px);
  font-weight: 200;
  line-height: 1;
  letter-spacing: -0.035em;
  color: var(--ink);
  transition: opacity 0.18s ease;
}

.brand-wordmark:hover {
  opacity: 0.72;
}

.brand-dot-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  transform: translateY(-2px);
}

.brand-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--accent);
  transition: transform 0.22s var(--ease-snap), box-shadow 0.24s ease;
}

.brand-dot-btn:hover .brand-dot {
  transform: scale(1.45);
}

.brand-dot.glowing {
  transform: scale(1.6);
  box-shadow: 0 0 0 6px var(--accent-soft);
}

.brand-role {
  margin: 10px 0 clamp(30px, 5.4vh, 52px);
  font-family: var(--font-serif);
  font-size: 12.5px;
  font-weight: 300;
  letter-spacing: 0.16em;
  color: var(--ink-muted);
}

.side-nav {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 13px;
}

.side-nav-item {
  position: relative;
  display: inline-flex;
  align-items: baseline;
  gap: 10px;
  padding: 2px 6px 2px 0;
  font-family: var(--font-serif);
  font-size: 14.5px;
  font-weight: 300;
  letter-spacing: 0.14em;
  color: var(--ink-muted);
  transition: color 0.16s ease, transform 0.2s var(--ease-snap);
}

.side-nav-item:hover {
  color: var(--ink);
  transform: translateX(3px);
}

.side-nav-item.active {
  color: var(--ink);
  font-weight: 500;
}

.nav-star {
  font-size: 9px;
  letter-spacing: 0.14em;
  color: var(--ink-muted);
  opacity: 0;
  transform: translateX(-4px);
  transition: opacity 0.22s ease, transform 0.24s var(--ease-snap), color 0.16s ease;
}

.side-nav-item:hover .nav-star {
  opacity: 0.72;
  transform: translateX(0);
}

.side-nav-item.active .nav-star {
  opacity: 0.65;
  color: var(--accent);
  transform: translateX(0);
}

.nav-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--accent);
  opacity: 0;
  transform: scale(0);
  transition: opacity 0.18s ease, transform 0.22s var(--ease-snap);
}

.side-nav-item.active .nav-dot {
  opacity: 1;
  transform: scale(1);
}

/* Whisper toast bottom-left inside frame */
.whisper-toast {
  position: absolute;
  left: clamp(26px, 4.2vw, 54px);
  bottom: clamp(24px, 3.8vw, 44px);
  z-index: 25;
  margin: 0;
  font-size: 11px;
  letter-spacing: 0.1em;
  color: var(--accent);
  pointer-events: none;
}

.whisper-enter-active,
.whisper-leave-active {
  transition: opacity 0.28s ease, transform 0.28s var(--ease-morph);
}

.whisper-enter-from,
.whisper-leave-to {
  opacity: 0;
  transform: translateY(6px);
}

/* Content stage inside gallery frame */
.frame-stage {
  position: relative;
  z-index: 10;
  width: 100%;
  height: 100%;
}

.stage-fade-enter-active {
  transition: opacity 0.28s var(--ease-morph), transform 0.32s var(--ease-morph);
}

.stage-fade-leave-active {
  transition: opacity 0.14s ease, transform 0.14s ease;
}

.stage-fade-enter-from {
  opacity: 0;
  transform: translateY(6px);
}

.stage-fade-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

@media (max-width: 820px) {
  .gallery-outer {
    height: auto;
    min-height: 100vh;
    padding: 12px 12px 38px;
  }
  .gallery-frame {
    min-height: calc(100vh - 50px);
    height: auto;
    overflow: visible;
  }
  .outer-left {
    display: none;
  }
  .mobile-theme-chip {
    display: inline-block;
  }
  .outer-bottom {
    left: 12px;
    right: 12px;
    height: 36px;
  }
  .frame-header {
    position: relative;
    top: 0;
    left: 0;
    padding: 24px 20px 12px;
  }
  .brand-role {
    margin-bottom: 18px;
  }
  .side-nav {
    flex-direction: row;
    flex-wrap: wrap;
    gap: 10px 16px;
  }
  .frame-stage {
    height: auto;
  }
}
</style>
