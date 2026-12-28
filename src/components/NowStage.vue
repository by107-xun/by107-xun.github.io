<script setup lang="ts">
import { ref } from "vue";
import type { NowProfile } from "../lib/content";
import { isAmbientPlaying, playTacticalClick, toggleAmbientSoundscape } from "../lib/sound";
import BarcodeStrip from "./BarcodeStrip.vue";
import By107Emblem from "./By107Emblem.vue";

defineProps<{
  profile: NowProfile;
  patCount: number;
}>();

const emit = defineEmits<{
  (e: "pet-cat"): void;
}>();

const playing = ref(isAmbientPlaying());

function toggleRadio() {
  playing.value = toggleAmbientSoundscape();
  playTacticalClick(playing.value ? 860 : 540);
}
</script>

<template>
  <section class="stage-view">
    <div class="now-wrap">
      <header class="stage-head stagger-in">
        <div>
          <div class="stage-kicker mono">STAGE 04 // OPERATOR STATUS</div>
          <h1 class="stage-h1">此刻</h1>
        </div>
        <span class="mono updated-tag">UPDATED {{ profile.updated }}</span>
      </header>

      <div class="now-grid">
        <div class="now-lists">
          <article
            v-for="(sec, idx) in profile.sections"
            :key="sec.title"
            class="now-block stagger-in"
            :style="{ animationDelay: `${idx * 65}ms` }"
          >
            <h2 class="block-title">
              <span class="block-bar" />
              {{ sec.title }}
            </h2>
            <ul class="block-ul">
              <li v-for="(html, i) in sec.itemsHtml" :key="i" v-html="html" />
            </ul>
          </article>
        </div>

        <!-- Monster Siren Records inspired Vinyl & Signal Deck -->
        <aside class="now-right stagger-in" style="animation-delay: 140ms">
          <div class="msr-deck" :class="{ on: playing }">
            <div class="deck-head mono">
              <span>MSR // RAIN_SYNTH</span>
              <span class="deck-state">{{ playing ? "● ON AIR" : "STANDBY" }}</span>
            </div>

            <div class="vinyl-stage">
              <div class="vinyl-sleeve">
                <div class="sleeve-ht" aria-hidden="true" />
                <span class="sleeve-code display">SIDE A</span>
                <span class="sleeve-sub mono">BY107 · 33RPM</span>
              </div>

              <div class="vinyl-platter" aria-hidden="true">
                <svg viewBox="0 0 180 180" class="vinyl-svg">
                  <circle cx="90" cy="90" r="86" fill="#121317" stroke="rgba(240,239,233,0.22)" stroke-width="1.2" />
                  <circle cx="90" cy="90" r="74" fill="none" stroke="rgba(240,239,233,0.08)" stroke-width="1" />
                  <circle cx="90" cy="90" r="62" fill="none" stroke="rgba(240,239,233,0.1)" stroke-width="1" stroke-dasharray="14 6" />
                  <circle cx="90" cy="90" r="48" fill="none" stroke="rgba(240,239,233,0.08)" stroke-width="1" />
                  <circle cx="90" cy="90" r="30" fill="var(--crimson)" />
                  <circle cx="90" cy="90" r="24" fill="none" stroke="#0d0e10" stroke-width="1" stroke-dasharray="3 3" />
                  <circle cx="90" cy="90" r="5" fill="#0d0e10" />
                </svg>
                <div class="vinyl-emblem-center">
                  <By107Emblem :size="30" />
                </div>
              </div>

              <div class="tonearm" aria-hidden="true">
                <span class="arm-pivot" />
                <span class="arm-rod" />
              </div>
            </div>

            <div class="signal-bars" aria-hidden="true">
              <i v-for="n in 18" :key="n" :style="{ '--i': n }" />
            </div>

            <button type="button" class="tac-btn accent deck-btn" @click="toggleRadio">
              {{ playing ? "暂停白噪音 ❚❚" : "落针 · 雨声白噪音 ▶" }}
            </button>
          </div>

          <div class="op-card">
            <div class="op-row">
              <span class="op-k mono">HANDLE</span>
              <span class="op-v mono">{{ profile.handle }}</span>
            </div>
            <div class="op-row">
              <span class="op-k mono">UNIT CAT-07</span>
              <button type="button" class="cat-stat mono" @click="emit('pet-cat')">
                PAT × {{ patCount }}
              </button>
            </div>
            <div class="op-row">
              <span class="op-k mono">GITHUB</span>
              <a
                :href="profile.github"
                target="_blank"
                rel="noopener noreferrer"
                class="op-link mono"
              >
                by107-xun ↗
              </a>
            </div>
            <div class="op-barcode">
              <BarcodeStrip code="OP-BY107-STATUS" :height="14" />
            </div>
          </div>
        </aside>
      </div>
    </div>
  </section>
</template>

<style scoped>
.stage-view {
  min-height: calc(100vh - 52px);
  padding: 40px clamp(20px, 5vw, 64px) 108px;
}

.now-wrap {
  width: min(1080px, 100%);
  margin: 0 auto;
}

.stage-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  padding-bottom: 18px;
  border-bottom: 2px solid var(--line-strong);
  margin-bottom: 28px;
}

.stage-kicker {
  font-size: 11px;
  letter-spacing: 0.22em;
  color: var(--crimson);
  margin-bottom: 6px;
}

.stage-h1 {
  margin: 0;
  font-size: clamp(2.1rem, 4vw, 3rem);
  font-weight: 900;
  line-height: 1;
}

.updated-tag {
  font-size: 11.5px;
  letter-spacing: 0.14em;
  color: var(--ink-dim);
}

.now-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(320px, 0.95fr);
  gap: 24px;
  align-items: start;
}

.now-lists,
.now-right {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.now-block {
  border: 1px solid var(--line);
  border-left: 3px solid var(--line-strong);
  background: var(--surface);
  padding: 20px 22px;
  transform-origin: left center;
  transform: perspective(1200px) rotateY(-1.2deg);
  transition: border-left-color 0.18s ease, transform 0.24s var(--ease-overshoot), box-shadow 0.2s ease;
}

.now-block:hover {
  border-left-color: var(--crimson);
  transform: perspective(1200px) rotateY(0deg) translateX(5px);
  box-shadow: var(--shadow-hard);
}

.block-title {
  margin: 0 0 12px;
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 16px;
  font-weight: 700;
}

.block-bar {
  width: 4px;
  height: 16px;
  background: var(--crimson);
}

.block-ul {
  margin: 0;
  padding-left: 1.2em;
  color: var(--ink-secondary);
  font-size: 14.5px;
  line-height: 1.85;
}

.block-ul li {
  margin-bottom: 5px;
}

.block-ul :deep(code) {
  font-family: var(--font-mono);
  font-size: 0.86em;
  padding: 1px 6px;
  margin: 0 2px;
  background: var(--bg);
  border: 1px solid var(--line);
  color: var(--ink);
}

/* MSR-inspired Vinyl Deck */
.msr-deck {
  border: 1px solid var(--line-strong);
  border-top: 3px solid var(--crimson);
  background: var(--surface);
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.deck-head {
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  letter-spacing: 0.16em;
  color: var(--ink-dim);
}

.msr-deck.on .deck-state {
  color: var(--crimson);
  font-weight: 700;
}

.vinyl-stage {
  position: relative;
  height: 166px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding-left: 36px;
}

.vinyl-sleeve {
  position: relative;
  z-index: 3;
  width: 132px;
  height: 132px;
  background: var(--contrast);
  color: var(--contrast-ink);
  padding: 12px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  box-shadow: var(--shadow-hard);
  margin-right: -66px;
  overflow: hidden;
}

.sleeve-ht {
  position: absolute;
  inset: 0;
  background-image: radial-gradient(var(--crimson) 1.1px, transparent 1.1px);
  background-size: 10px 10px;
  opacity: 0.22;
}

.sleeve-code {
  position: relative;
  font-size: 2rem;
  font-weight: 800;
  line-height: 0.9;
  letter-spacing: 0.04em;
}

.sleeve-sub {
  position: relative;
  font-size: 9.5px;
  letter-spacing: 0.16em;
  opacity: 0.72;
}

.vinyl-platter {
  position: relative;
  z-index: 2;
  width: 146px;
  height: 146px;
  transform: translateX(0);
  transition: transform 0.48s var(--ease-overshoot);
}

.msr-deck.on .vinyl-platter {
  transform: translateX(18px);
}

.vinyl-svg {
  width: 100%;
  height: 100%;
  display: block;
  animation: recordSpin 7s linear infinite;
  animation-play-state: paused;
}

.msr-deck.on .vinyl-svg {
  animation-play-state: running;
}

@keyframes recordSpin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.vinyl-emblem-center {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  color: #f0efe9;
  pointer-events: none;
}

.tonearm {
  position: absolute;
  right: 16px;
  top: 14px;
  width: 16px;
  height: 92px;
  transform-origin: top center;
  transform: rotate(0deg);
  transition: transform 0.45s var(--ease-snap);
  z-index: 4;
}

.msr-deck.on .tonearm {
  transform: rotate(22deg);
}

.arm-pivot {
  display: block;
  width: 12px;
  height: 12px;
  margin: 0 auto;
  border: 2px solid var(--line-strong);
  background: var(--bg);
}

.arm-rod {
  display: block;
  width: 2px;
  height: 76px;
  margin: 0 auto;
  background: var(--ink-dim);
}

.msr-deck.on .arm-rod {
  background: var(--crimson);
}

.signal-bars {
  display: flex;
  align-items: flex-end;
  gap: 4px;
  height: 30px;
  padding: 4px 0;
  border-top: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
}

.signal-bars i {
  flex: 1;
  display: block;
  height: 4px;
  background: var(--ink-dim);
  opacity: 0.35;
}

.msr-deck.on .signal-bars i {
  background: var(--crimson);
  opacity: 0.9;
  animation: waveBar 0.72s ease-in-out infinite alternate;
  animation-delay: calc(var(--i) * 52ms);
}

@keyframes waveBar {
  from { height: 4px; }
  to { height: 22px; }
}

.deck-btn {
  width: 100%;
}

.op-card {
  border: 1px solid var(--line);
  background: var(--surface);
  padding: 16px 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.op-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13px;
}

.op-row + .op-row {
  padding-top: 12px;
  border-top: 1px solid var(--line);
}

.op-k {
  font-size: 11px;
  letter-spacing: 0.14em;
  color: var(--ink-dim);
}

.cat-stat {
  border: 1px solid var(--line-strong);
  background: var(--bg);
  color: var(--ink);
  padding: 3px 10px;
  font-size: 11.5px;
  font-weight: 600;
}

.cat-stat:hover {
  border-color: var(--crimson);
  color: var(--crimson);
}

.op-link {
  color: var(--ink);
  border-bottom: 1.5px solid var(--crimson);
}

.op-link:hover {
  background: var(--crimson);
  color: #f0efe9;
}

.op-barcode {
  padding-top: 10px;
  border-top: 1px solid var(--line);
}

@media (max-width: 820px) {
  .now-grid {
    grid-template-columns: 1fr;
  }
}
</style>
