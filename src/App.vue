<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import AmbientCanvas from "./components/AmbientCanvas.vue";
import BlackCatCompanion from "./components/BlackCatCompanion.vue";
import EssaysSection from "./components/EssaysSection.vue";
import HeroStage from "./components/HeroStage.vue";
import NavBar from "./components/NavBar.vue";
import NowSection from "./components/NowSection.vue";
import RamblingsSection from "./components/RamblingsSection.vue";
import WorksSection from "./components/WorksSection.vue";
import { ESSAYS, NOW_PROFILE, RAMBLING_MOODS, RAMBLINGS, WORKS } from "./lib/content";

const THEME_KEY = "by107.theme.v1";
const PAT_KEY = "by107.catPats.v1";

const theme = ref<"dark" | "light">(loadTheme());
const laserOn = ref(false);
const composerOpen = ref(false);
const activeSection = ref("");
const scrollProgress = ref(0);
const patCount = ref(loadPatCount());
const summonNonce = ref(0);
const toastText = ref("");

interface BurstSpark {
  id: number;
  x: number;
  y: number;
}
const sparks = ref<BurstSpark[]>([]);
let sparkSeq = 0;
let toastTimer = 0;
let revealObserver: IntersectionObserver | null = null;
let sectionObserver: IntersectionObserver | null = null;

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

function applyTheme(next: "dark" | "light") {
  theme.value = next;
  document.documentElement.setAttribute("data-theme", next);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", next === "dark" ? "#0A0D13" : "#EEF1F6");
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch { /* noop */ }
}

function toggleTheme() {
  applyTheme(theme.value === "dark" ? "light" : "dark");
}

function toggleLaser() {
  laserOn.value = !laserOn.value;
  document.body.classList.toggle("laser-mode", laserOn.value);
}

function showToast(msg: string) {
  toastText.value = msg;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toastText.value = "";
  }, 3000);
}

function incrementPat() {
  patCount.value += 1;
  try {
    localStorage.setItem(PAT_KEY, String(patCount.value));
  } catch { /* noop */ }
}

function onPawReact(x: number, y: number) {
  const id = ++sparkSeq;
  sparks.value.push({ id, x, y });
  window.setTimeout(() => {
    sparks.value = sparks.value.filter((s) => s.id !== id);
  }, 700);
}

function onOpenComposerFromHero() {
  composerOpen.value = true;
  document.getElementById("ramblings")?.scrollIntoView({ behavior: "smooth" });
}

function onPointerMove(e: PointerEvent) {
  document.documentElement.style.setProperty("--px", `${e.clientX}px`);
  document.documentElement.style.setProperty("--py", `${e.clientY}px`);
}

function onScroll() {
  const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  scrollProgress.value = Math.min(1, Math.max(0, window.scrollY / max));
  if (window.scrollY < 280) {
    activeSection.value = "";
  }
}

function onKeyDown(e: KeyboardEvent) {
  const tag = (e.target as HTMLElement | null)?.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
  if (e.key.toLowerCase() === "l" && !e.ctrlKey && !e.metaKey && !e.altKey) {
    toggleLaser();
  } else if (e.key === "Escape" && laserOn.value) {
    toggleLaser();
  }
}

onMounted(() => {
  applyTheme(theme.value);
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("keydown", onKeyDown);
  onScroll();

  revealObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver?.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  document.querySelectorAll(".reveal-up").forEach((el) => revealObserver?.observe(el));

  sectionObserver = new IntersectionObserver(
    (entries) => {
      if (window.scrollY < 280) {
        activeSection.value = "";
        return;
      }
      for (const entry of entries) {
        if (entry.isIntersecting && entry.target.id) {
          activeSection.value = entry.target.id === "top" ? "" : entry.target.id;
        }
      }
    },
    { rootMargin: "-35% 0px -55% 0px" }
  );
  ["top", "ramblings", "works", "essays", "now"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) sectionObserver?.observe(el);
  });
});

onBeforeUnmount(() => {
  window.removeEventListener("pointermove", onPointerMove);
  window.removeEventListener("scroll", onScroll);
  window.removeEventListener("keydown", onKeyDown);
  document.body.classList.remove("laser-mode");
  revealObserver?.disconnect();
  sectionObserver?.disconnect();
});
</script>

<template>
  <AmbientCanvas :theme="theme" />
  <div class="ambient-grid" aria-hidden="true" />
  <div class="cursor-spotlight" aria-hidden="true" />
  <div
    class="scroll-progress-bar"
    :style="{ transform: `scaleX(${scrollProgress})` }"
    aria-hidden="true"
  />

  <NavBar
    :active-section="activeSection"
    :theme="theme"
    :laser-on="laserOn"
    @toggle-theme="toggleTheme"
    @toggle-laser="toggleLaser"
    @summon-cat="summonNonce++"
  />

  <main class="page-shell">
    <HeroStage
      :profile="NOW_PROFILE"
      :ramblings="RAMBLINGS"
      :laser-on="laserOn"
      :theme="theme"
      @toggle-laser="toggleLaser"
      @open-composer="onOpenComposerFromHero"
    />

    <RamblingsSection
      v-model:composer-open="composerOpen"
      :ramblings="RAMBLINGS"
      :moods="RAMBLING_MOODS"
      @paw-react="onPawReact"
    />

    <WorksSection :works="WORKS" />

    <EssaysSection :essays="ESSAYS" />

    <NowSection
      :profile="NOW_PROFILE"
      :pat-count="patCount"
      @pet-cat="incrementPat"
    />

    <footer class="site-footer">
      <div class="wrap footer-inner">
        <span>by107 · 深夜自留地</span>
        <span class="footer-mid">纯静态驱动 · 零追踪脚本 · 按 <kbd>L</kbd> 逗猫</span>
        <a
          href="https://github.com/by107-xun/Partita"
          target="_blank"
          rel="noopener noreferrer"
          class="footer-link"
        >
          Partita ↗
        </a>
      </div>
    </footer>
  </main>

  <BlackCatCompanion
    :laser-on="laserOn"
    :pat-count="patCount"
    :summon-nonce="summonNonce"
    @pat="incrementPat"
    @secret-meow="showToast('隐藏彩蛋触发：黑猫撒了一波小猫爪 🐾')"
  />

  <div class="spark-layer" aria-hidden="true">
    <span
      v-for="s in sparks"
      :key="s.id"
      class="paw-spark"
      :style="{ left: `${s.x}px`, top: `${s.y}px` }"
    >
      🐾
    </span>
  </div>

  <Transition name="toast-rise">
    <div v-if="toastText" class="global-toast" role="status">
      {{ toastText }}
    </div>
  </Transition>
</template>

<style scoped>
.site-footer {
  border-top: 1px solid var(--border-subtle);
  padding: 28px 0 42px;
  font-size: 13px;
  color: var(--ink-muted);
}

.footer-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
}

.footer-mid kbd {
  font-family: var(--font-mono);
  padding: 1px 6px;
  border-radius: 5px;
  border: 1px solid var(--border-subtle);
  background: var(--surface);
  color: var(--ink-primary);
  font-size: 11.5px;
}

.footer-link {
  font-family: var(--font-mono);
  color: var(--accent-primary);
}

.spark-layer {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 100;
}

.paw-spark {
  position: fixed;
  font-size: 18px;
  transform: translate(-50%, -50%);
  animation: sparkPop 0.68s var(--ease-spring) forwards;
}

@keyframes sparkPop {
  0% { opacity: 1; transform: translate(-50%, -50%) scale(0.6); }
  100% { opacity: 0; transform: translate(-50%, -150%) scale(1.35) rotate(-14deg); }
}

.global-toast {
  position: fixed;
  left: 50%;
  bottom: 28px;
  transform: translateX(-50%);
  z-index: 110;
  padding: 9px 18px;
  border-radius: 999px;
  background: var(--surface-strong);
  border: 1px solid var(--border-strong);
  color: var(--ink-primary);
  font-size: 13px;
  box-shadow: var(--shadow-float);
  backdrop-filter: blur(14px);
}

.toast-rise-enter-active,
.toast-rise-leave-active {
  transition: opacity 0.25s ease, transform 0.28s var(--ease-spring);
}

.toast-rise-enter-from,
.toast-rise-leave-to {
  opacity: 0;
  transform: translate(-50%, 14px);
}
</style>
