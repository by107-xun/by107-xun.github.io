<script setup lang="ts">
import { ref } from "vue";
import type { NowProfile } from "../lib/content";
import { isAmbientPlaying, playTacticalClick, toggleAmbientSoundscape } from "../lib/sound";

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

        <aside class="now-right stagger-in" style="animation-delay: 140ms">
          <div class="tape-deck" :class="{ on: playing }">
            <div class="deck-head mono">
              <span>AUDIO // RAIN_SYNTH</span>
              <span>{{ playing ? "ON AIR" : "STANDBY" }}</span>
            </div>

            <div class="signal-bars" aria-hidden="true">
              <i v-for="n in 16" :key="n" :style="{ '--i': n }" />
            </div>

            <button type="button" class="tac-btn accent deck-btn" @click="toggleRadio">
              {{ playing ? "暂停白噪音 ❚❚" : "打开雨声白噪音 ▶" }}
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
          </div>
        </aside>
      </div>
    </div>
  </section>
</template>

<style scoped>
.stage-view {
  min-height: calc(100vh - 52px);
  padding: 44px clamp(20px, 5vw, 64px) 110px;
}

.now-wrap {
  width: min(1060px, 100%);
  margin: 0 auto;
}

.stage-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  padding-bottom: 20px;
  border-bottom: 2px solid var(--line-strong);
  margin-bottom: 30px;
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
  grid-template-columns: minmax(0, 1.15fr) minmax(280px, 0.85fr);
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
  background: var(--surface);
  padding: 20px 22px;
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

.tape-deck {
  border: 1px solid var(--line-strong);
  border-top: 3px solid var(--hazard);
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

.tape-deck.on .deck-head span:last-child {
  color: var(--crimson);
  font-weight: 700;
}

.signal-bars {
  display: flex;
  align-items: flex-end;
  gap: 5px;
  height: 36px;
  padding: 6px 0;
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

.tape-deck.on .signal-bars i {
  background: var(--crimson);
  opacity: 0.9;
  animation: waveBar 0.75s ease-in-out infinite alternate;
  animation-delay: calc(var(--i) * 55ms);
}

@keyframes waveBar {
  from { height: 4px; }
  to { height: 24px; }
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

@media (max-width: 820px) {
  .now-grid {
    grid-template-columns: 1fr;
  }
}
</style>
