<script setup lang="ts">
import { ref } from "vue";
import type { NowProfile } from "../lib/content";
import { isAmbientPlaying, toggleAmbientSoundscape } from "../lib/sound";

defineProps<{
  profile: NowProfile;
  patCount: number;
}>();

const emit = defineEmits<{
  (e: "pet-cat"): void;
}>();

const playing = ref(isAmbientPlaying());

function toggleSound() {
  playing.value = toggleAmbientSoundscape();
}

function onCardPointer(e: PointerEvent) {
  const el = e.currentTarget as HTMLElement;
  const rect = el.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width) * 100;
  const y = ((e.clientY - rect.top) / rect.height) * 100;
  el.style.setProperty("--mx", `${x.toFixed(1)}%`);
  el.style.setProperty("--my", `${y.toFixed(1)}%`);
}
</script>

<template>
  <section id="now" class="section-block now-section">
    <div class="wrap">
      <div class="now-head reveal-up">
        <div class="section-eyebrow">
          <span class="pulse-dot" />
          NOW &amp; ABOUT · UPDATED {{ profile.updated }}
        </div>
        <h2 class="section-title">此时此刻</h2>
        <p class="section-lead">{{ profile.tagline }}</p>
      </div>

      <div class="now-grid">
        <div class="now-sections">
          <article
            v-for="sec in profile.sections"
            :key="sec.title"
            class="kinetic-card now-card reveal-up"
            @pointermove="onCardPointer"
          >
            <h3 class="now-card-title">{{ sec.title }}</h3>
            <ul class="now-list">
              <li v-for="(html, i) in sec.itemsHtml" :key="i" v-html="html" />
            </ul>
          </article>
        </div>

        <aside class="now-side">
          <div
            class="kinetic-card vinyl-card reveal-up"
            :class="{ playing }"
            @pointermove="onCardPointer"
          >
            <div class="vinyl-top">
              <div class="vinyl-disc" aria-hidden="true">
                <div class="vinyl-grooves" />
                <div class="vinyl-label">
                  <img src="/assets/cat/cat-body.png" alt="" />
                </div>
              </div>

              <div class="vinyl-info">
                <span class="vinyl-eyebrow">MIDNIGHT AMBIENCE</span>
                <h3 class="vinyl-title">雨夜桌灯 · 合成白噪音</h3>
                <p class="vinyl-sub">
                  纯 WebAudio 实时合成的细雨与轻铃声，不用外链音频，随时陪你发呆。
                </p>
              </div>
            </div>

            <div class="vinyl-controls">
              <button
                type="button"
                class="pill-btn primary"
                @click="toggleSound"
              >
                {{ playing ? "暂停白噪音 ❚❚" : "点亮桌灯并试听 ▶" }}
              </button>

              <div class="eq-bars" :class="{ on: playing }" aria-hidden="true">
                <i /><i /><i /><i /><i />
              </div>
            </div>
          </div>

          <div
            class="kinetic-card about-card reveal-up"
            @pointermove="onCardPointer"
          >
            <div class="about-row">
              <span class="about-k">代号</span>
              <span class="about-v mono">{{ profile.handle }}</span>
            </div>
            <div class="about-row">
              <span class="about-k">边界</span>
              <span class="about-v">匿名公开 · 只谈作品与胡思乱想</span>
            </div>
            <div class="about-row">
              <span class="about-k">黑猫被摸次数</span>
              <button type="button" class="pat-counter" @click="emit('pet-cat')">
                <span>{{ patCount }} 次</span>
                <span class="pat-badge-dot" aria-hidden="true">✦</span>
              </button>
            </div>
            <div class="about-row">
              <span class="about-k">出没地点</span>
              <a
                :href="profile.github"
                target="_blank"
                rel="noopener noreferrer"
                class="about-link"
              >
                github.com/by107-xun ↗
              </a>
            </div>
          </div>
        </aside>
      </div>
    </div>
  </section>
</template>

<style scoped>
.now-section {
  padding-bottom: 136px;
}

.now-head {
  margin-bottom: 34px;
}

.now-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
  gap: 22px;
  align-items: start;
}

.now-sections,
.now-side {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.now-card {
  padding: 22px 24px;
}

.now-card-title {
  margin: 0 0 12px;
  font-family: var(--font-serif);
  font-size: 1.16rem;
  color: var(--ink-primary);
}

.now-list {
  margin: 0;
  padding-left: 1.2em;
  color: var(--ink-secondary);
  font-size: 14.5px;
  line-height: 1.82;
}

.now-list li {
  margin-bottom: 6px;
}

.now-list li:last-child {
  margin-bottom: 0;
}

.now-list :deep(code) {
  font-family: var(--font-mono);
  font-size: 0.88em;
  padding: 2px 6px;
  margin: 0 2px;
  border-radius: 6px;
  background: var(--accent-soft);
  color: var(--accent-primary);
}

/* Vinyl ambience card */
.vinyl-card {
  padding: 24px;
}

.vinyl-top {
  display: flex;
  align-items: center;
  gap: 18px;
  margin-bottom: 20px;
}

.vinyl-disc {
  position: relative;
  width: 84px;
  height: 84px;
  flex: none;
  border-radius: 50%;
  background: radial-gradient(circle at 32% 30%, #2b354d 0%, #151b29 48%, #0c1019 100%);
  border: 1.5px solid rgba(126, 182, 255, 0.28);
  display: grid;
  place-items: center;
  box-shadow: 0 10px 26px rgba(0, 0, 0, 0.48), inset 0 0 0 1px rgba(255, 255, 255, 0.06);
  animation: vinylSpin 9s linear infinite;
  animation-play-state: paused;
}

.vinyl-card.playing .vinyl-disc {
  animation-play-state: running;
  box-shadow: 0 0 28px var(--accent-glow);
}

@keyframes vinylSpin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.vinyl-grooves {
  position: absolute;
  inset: 7px;
  border-radius: 50%;
  border: 1px dashed rgba(238, 241, 247, 0.14);
}

.vinyl-label {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: var(--accent-warm-soft);
  border: 1px solid var(--accent-warm);
  display: grid;
  place-items: center;
  overflow: hidden;
}

.vinyl-label img {
  width: 24px;
  height: 24px;
  object-fit: contain;
}

.vinyl-eyebrow {
  display: block;
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.14em;
  color: var(--accent-warm);
  margin-bottom: 4px;
}

.vinyl-title {
  margin: 0 0 6px;
  font-family: var(--font-serif);
  font-size: 1.15rem;
}

.vinyl-sub {
  margin: 0;
  font-size: 13px;
  line-height: 1.65;
  color: var(--ink-muted);
}

.vinyl-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
}

.eq-bars {
  display: flex;
  align-items: flex-end;
  gap: 4px;
  height: 20px;
}

.eq-bars i {
  display: block;
  width: 3px;
  height: 5px;
  border-radius: 3px;
  background: var(--accent-primary);
  opacity: 0.45;
  transition: height 0.25s ease;
}

.eq-bars.on i {
  opacity: 1;
  animation: eqDance 0.9s ease-in-out infinite alternate;
}

.eq-bars.on i:nth-child(1) { animation-delay: 0ms; }
.eq-bars.on i:nth-child(2) { animation-delay: 140ms; }
.eq-bars.on i:nth-child(3) { animation-delay: 280ms; }
.eq-bars.on i:nth-child(4) { animation-delay: 90ms; }
.eq-bars.on i:nth-child(5) { animation-delay: 210ms; }

@keyframes eqDance {
  0% { height: 5px; }
  100% { height: 20px; }
}

/* About table */
.about-card {
  padding: 20px 24px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.about-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font-size: 14px;
}

.about-row + .about-row {
  padding-top: 12px;
  border-top: 1px solid var(--border-subtle);
}

.about-k {
  color: var(--ink-muted);
  font-size: 13px;
}

.about-v {
  color: var(--ink-primary);
  text-align: right;
}

.mono {
  font-family: var(--font-mono);
}

.about-link {
  font-family: var(--font-mono);
  font-size: 13px;
  color: var(--accent-primary);
}

.about-link:hover {
  text-decoration: underline;
}

.pat-counter {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: 1px solid rgba(242, 197, 124, 0.42);
  background: var(--accent-warm-soft);
  color: var(--ink-primary);
  border-radius: 999px;
  padding: 4px 12px;
  font-family: var(--font-mono);
  font-size: 12.5px;
  font-weight: 600;
  transition: transform 0.22s var(--ease-bounce), border-color 0.2s ease;
}

.pat-badge-dot {
  color: var(--accent-warm);
}

.pat-counter:hover {
  transform: scale(1.06);
}

@media (max-width: 900px) {
  .now-grid {
    grid-template-columns: 1fr;
  }
}
</style>
