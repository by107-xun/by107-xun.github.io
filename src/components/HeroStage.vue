<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import type { NowProfile, RamblingItem } from "../lib/content";
import { playSoftChime } from "../lib/sound";

const props = defineProps<{
  profile: NowProfile;
  ramblings: RamblingItem[];
  laserOn: boolean;
  theme: "dark" | "light";
}>();

const emit = defineEmits<{
  (e: "toggle-laser"): void;
  (e: "open-composer"): void;
}>();

const nowTime = ref("");
const dayPhase = ref("深夜时段");
const spotlightIdx = ref(0);
const cardTilt = ref({ rx: 0, ry: 0, mx: 50, my: 50 });
const heroParallax = ref({ x: 0, y: 0 });
let clockTimer = 0;

const currentRamble = computed(
  () => props.ramblings[spotlightIdx.value] ?? props.ramblings[0]
);

const titleGlyphs = "by107".split("");

function updateClock() {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  const ss = String(d.getSeconds()).padStart(2, "0");
  nowTime.value = `${hh}:${mm}:${ss}`;
  const h = d.getHours();
  if (h >= 0 && h < 5) dayPhase.value = "凌晨静默";
  else if (h < 11) dayPhase.value = "晨光时段";
  else if (h < 14) dayPhase.value = "午间小憩";
  else if (h < 18) dayPhase.value = "午后造物";
  else if (h < 22) dayPhase.value = "晚间调光";
  else dayPhase.value = "深夜电台";
}

function nextRandomRamble() {
  if (props.ramblings.length <= 1) return;
  let next = spotlightIdx.value;
  while (next === spotlightIdx.value) {
    next = Math.floor(Math.random() * props.ramblings.length);
  }
  spotlightIdx.value = next;
  playSoftChime(523.25 + next * 28);
}

function onCardMove(e: PointerEvent) {
  const el = e.currentTarget as HTMLElement;
  const r = el.getBoundingClientRect();
  const px = (e.clientX - r.left) / r.width;
  const py = (e.clientY - r.top) / r.height;
  cardTilt.value = {
    rx: (0.5 - py) * 7,
    ry: (px - 0.5) * 9,
    mx: Math.round(px * 100),
    my: Math.round(py * 100),
  };
}

function onCardLeave() {
  cardTilt.value = { rx: 0, ry: 0, mx: 50, my: 50 };
}

function onHeroPointer(e: PointerEvent) {
  const nx = e.clientX / Math.max(1, window.innerWidth) - 0.5;
  const ny = e.clientY / Math.max(1, window.innerHeight) - 0.5;
  heroParallax.value = { x: nx * 16, y: ny * 10 };
}

onMounted(() => {
  updateClock();
  clockTimer = window.setInterval(updateClock, 1000);
});

onBeforeUnmount(() => {
  window.clearInterval(clockTimer);
});
</script>

<template>
  <section id="top" class="hero" @pointermove="onHeroPointer">
    <div class="wrap hero-grid">
      <div class="hero-left">
        <div class="status-chip">
          <span class="live-beacon" aria-hidden="true" />
          <span class="mono">{{ dayPhase }}</span>
          <span class="sep">·</span>
          <span class="mono">{{ nowTime }}</span>
          <span class="sep">·</span>
          <span>{{ theme === "light" ? "晨光画案 · 灵感断续在线" : profile.status }}</span>
        </div>

        <h1
          class="hero-wordmark"
          :style="{
            transform: `translate3d(${heroParallax.x * 0.45}px, ${heroParallax.y * 0.45}px, 0)`,
          }"
        >
          <span
            v-for="(ch, idx) in titleGlyphs"
            :key="idx"
            class="glyph"
            :style="{ '--delay': `${idx * 65}ms` }"
          >
            {{ ch }}
          </span>
          <span class="wordmark-dot" aria-hidden="true">.</span>
        </h1>

        <p class="hero-thesis">
          深夜胡说八道、造一点奇怪的小东西，和一只住在这里的黑猫。
        </p>

        <p class="hero-sub">
          没有推荐算法，也没有熟人社交压力。这里收录随手记下的碎碎念、偶尔写长的杂记，以及
          <a href="#works" class="inline-highlight">Partita</a> 等正在生长的个人项目。
        </p>

        <div class="hero-actions">
          <a href="#ramblings" class="pill-btn primary">
            去听碎碎念
            <span aria-hidden="true">↓</span>
          </a>
          <button type="button" class="pill-btn" @click="emit('open-composer')">
            随手写一句
          </button>
          <button type="button" class="pill-btn" @click="emit('toggle-laser')">
            <span class="mini-laser" aria-hidden="true" />
            {{ laserOn ? "正在逗猫中…" : "掏出激光笔 (L)" }}
          </button>
        </div>
      </div>

      <div class="hero-right">
        <div
          v-if="currentRamble"
          class="kinetic-card desk-note"
          :style="{
            '--mx': `${cardTilt.mx}%`,
            '--my': `${cardTilt.my}%`,
            transform: `perspective(900px) rotateX(${cardTilt.rx}deg) rotateY(${cardTilt.ry}deg)`,
          }"
          @pointermove="onCardMove"
          @pointerleave="onCardLeave"
        >
          <div class="note-head">
            <span class="note-badge">桌边随机便签 · {{ currentRamble.mood }}</span>
            <button
              type="button"
              class="shuffle-btn"
              title="再抽一条碎碎念"
              @click="nextRandomRamble"
            >
              换一句 ↻
            </button>
          </div>

          <Transition name="note-flip" mode="out-in">
            <div :key="currentRamble.id" class="note-body">
              <div class="note-text prose" v-html="currentRamble.html" />
              <div class="note-foot">
                <span class="mono">{{ currentRamble.date }}</span>
                <span class="note-tag">#{{ currentRamble.tag }}</span>
              </div>
            </div>
          </Transition>

          <div class="desk-cat-hint">
            <img src="/assets/cat/cat-body.png" alt="" class="hint-cat" aria-hidden="true" />
            <span>彩蛋提示：点击右下角黑猫可以撸猫，连续敲键盘 <code>meow</code> 有惊喜。</span>
          </div>
        </div>
      </div>
    </div>

    <div class="marquee-band" aria-hidden="true">
      <div class="marquee-track">
        <span>RAMBLINGS &amp; LATE-NIGHT NOTES</span>
        <i>✦</i>
        <span>PARTITA PERSONAL AGENT</span>
        <i>✦</i>
        <span>COMPANION BLACK CAT</span>
        <i>✦</i>
        <span>NO ALGORITHMS · PURE SIGNAL</span>
        <i>✦</i>
        <span>BY107 DIGITAL ROOM</span>
        <i>✦</i>
        <span>RAMBLINGS &amp; LATE-NIGHT NOTES</span>
        <i>✦</i>
        <span>PARTITA PERSONAL AGENT</span>
        <i>✦</i>
        <span>COMPANION BLACK CAT</span>
        <i>✦</i>
        <span>NO ALGORITHMS · PURE SIGNAL</span>
        <i>✦</i>
        <span>BY107 DIGITAL ROOM</span>
        <i>✦</i>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero {
  min-height: 92vh;
  padding: 132px 0 42px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  position: relative;
}

.hero-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
  gap: clamp(32px, 5vw, 68px);
  align-items: center;
  margin-top: auto;
  margin-bottom: auto;
}

.status-chip {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  padding: 6px 14px;
  border-radius: 999px;
  background: var(--surface);
  border: 1px solid var(--border-subtle);
  font-size: 12.5px;
  color: var(--ink-secondary);
  margin-bottom: 24px;
  backdrop-filter: blur(14px);
}

.live-beacon {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--accent-warm);
  box-shadow: 0 0 0 0 rgba(242, 197, 124, 0.65);
  animation: beaconPulse 2.4s infinite;
}

@keyframes beaconPulse {
  0% { box-shadow: 0 0 0 0 rgba(242, 197, 124, 0.55); }
  70% { box-shadow: 0 0 0 9px rgba(242, 197, 124, 0); }
  100% { box-shadow: 0 0 0 0 rgba(242, 197, 124, 0); }
}

.mono {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
}

.sep {
  opacity: 0.4;
}

.hero-wordmark {
  margin: 0 0 18px;
  font-family: var(--font-display);
  font-size: clamp(3.8rem, 9.2vw, 7.2rem);
  font-weight: 800;
  line-height: 0.94;
  letter-spacing: -0.045em;
  display: flex;
  align-items: baseline;
  transition: transform 0.25s ease-out;
  will-change: transform;
}

.glyph {
  display: inline-block;
  opacity: 0;
  transform: translateY(34px) rotate(4deg);
  animation: glyphRise 0.85s var(--ease-spring) forwards;
  animation-delay: var(--delay);
  transition: transform 0.28s var(--ease-bounce), color 0.25s ease;
}

.glyph:hover {
  transform: translateY(-8px) rotate(-3deg);
  color: var(--accent-primary);
}

.wordmark-dot {
  color: var(--accent-warm);
  margin-left: 2px;
  opacity: 0;
  animation: glyphRise 0.85s var(--ease-spring) 340ms forwards;
}

@keyframes glyphRise {
  to {
    opacity: 1;
    transform: translateY(0) rotate(0);
  }
}

.hero-thesis {
  margin: 0 0 14px;
  font-family: var(--font-serif);
  font-size: clamp(1.3rem, 2.5vw, 1.82rem);
  line-height: 1.48;
  color: var(--ink-primary);
  font-weight: 600;
}

.hero-sub {
  margin: 0 0 30px;
  max-width: 52ch;
  font-size: 15.5px;
  line-height: 1.8;
  color: var(--ink-muted);
}

.inline-highlight {
  color: var(--accent-primary);
  border-bottom: 1px dashed var(--accent-glow);
  padding-bottom: 1px;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.mini-laser {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #ff5573;
  box-shadow: 0 0 9px #ff5573;
}

.desk-note {
  padding: 24px 26px 20px;
  transform-style: preserve-3d;
}

.note-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 18px;
}

.note-badge {
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--accent-primary);
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--accent-soft);
}

.shuffle-btn {
  border: 1px solid var(--border-subtle);
  background: transparent;
  color: var(--ink-secondary);
  border-radius: 999px;
  padding: 5px 12px;
  font-size: 12.5px;
  transition: all 0.22s var(--ease-spring);
}

.shuffle-btn:hover {
  border-color: var(--border-strong);
  color: var(--ink-primary);
  transform: rotate(-3deg) scale(1.03);
}

.note-body {
  min-height: 126px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 18px;
}

.note-text {
  margin: 0;
  font-family: var(--font-serif);
  font-size: 16.5px;
  line-height: 1.85;
  color: var(--ink-primary);
}

.note-text :deep(p:last-child) {
  margin-bottom: 0;
}

.note-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12.5px;
  color: var(--ink-muted);
}

.note-tag {
  font-family: var(--font-mono);
  color: var(--accent-warm);
}

.desk-cat-hint {
  margin-top: 18px;
  padding-top: 14px;
  border-top: 1px solid var(--border-subtle);
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 12.5px;
  color: var(--ink-muted);
  line-height: 1.5;
}

.desk-cat-hint code {
  font-family: var(--font-mono);
  padding: 1px 5px;
  border-radius: 5px;
  background: var(--accent-soft);
  color: var(--accent-primary);
}

.hint-cat {
  width: 28px;
  height: 26px;
  object-fit: contain;
  flex: none;
}

.note-flip-enter-active,
.note-flip-leave-active {
  transition: opacity 0.28s var(--ease-spring), transform 0.32s var(--ease-spring);
}

.note-flip-enter-from {
  opacity: 0;
  transform: translateY(10px) scale(0.985);
}

.note-flip-leave-to {
  opacity: 0;
  transform: translateY(-10px) scale(0.985);
}

/* Bottom kinetic ticker */
.marquee-band {
  margin-top: 56px;
  overflow: hidden;
  border-top: 1px solid var(--border-subtle);
  border-bottom: 1px solid var(--border-subtle);
  padding: 12px 0;
  mask-image: linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent);
}

.marquee-track {
  display: flex;
  align-items: center;
  gap: 28px;
  width: max-content;
  font-family: var(--font-mono);
  font-size: 11.5px;
  letter-spacing: 0.16em;
  color: var(--ink-muted);
  animation: marqueeScroll 34s linear infinite;
}

.marquee-track i {
  font-style: normal;
  color: var(--accent-warm);
  opacity: 0.7;
}

@keyframes marqueeScroll {
  from { transform: translateX(0); }
  to { transform: translateX(-50%); }
}

@media (max-width: 900px) {
  .hero {
    min-height: auto;
    padding-top: 106px;
  }
  .hero-grid {
    grid-template-columns: 1fr;
    gap: 28px;
  }
}
</style>
