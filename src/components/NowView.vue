<script setup lang="ts">
import { onMounted, ref } from "vue";
import type { NowProfile } from "../lib/content";
import { playSharedMorphLanding } from "../lib/flip";

defineProps<{
  profile: NowProfile;
  patCount: number;
}>();

const headingRef = ref<HTMLElement | null>(null);

onMounted(() => {
  playSharedMorphLanding("now", headingRef.value);
});
</script>

<template>
  <section class="now-canvas" aria-label="近况">
    <div class="now-column">
      <header class="section-head">
        <h1 ref="headingRef" class="section-title">近况</h1>
        <p class="section-meta mono">UPDATED {{ profile.updated }} · {{ profile.handle }}</p>
      </header>

      <p class="now-lead">{{ profile.tagline }}</p>

      <div class="now-sections">
        <section
          v-for="(sec, idx) in profile.sections"
          :key="sec.title"
          class="now-block"
          :style="{ '--stagger': `${idx * 55}ms` }"
        >
          <h2 class="block-title">
            <span class="title-dash" aria-hidden="true" />
            <span>{{ sec.title }}</span>
          </h2>
          <ul class="block-list">
            <li
              v-for="(itemHtml, i) in sec.itemsHtml"
              :key="i"
              class="block-item"
              v-html="itemHtml"
            />
          </ul>
        </section>
      </div>

      <footer class="now-foot">
        <a
          class="gh-link"
          :href="profile.github"
          target="_blank"
          rel="noopener noreferrer"
        >
          <span class="mono">github.com/by107-xun</span>
          <span class="gh-arrow" aria-hidden="true">↗</span>
        </a>
        <span v-if="patCount > 0" class="pat-stat mono">轻拍黑猫 · {{ patCount }} 次</span>
      </footer>
    </div>

    <!-- Right open space frames the re-coalesced Black-Cat particle sculpture -->
    <div class="now-cat-space" aria-hidden="true">
      <p class="cat-caption mono">粒子已重聚 · 可轻拂或点击</p>
    </div>
  </section>
</template>

<style scoped>
.now-canvas {
  position: relative;
  min-height: 100vh;
  display: grid;
  grid-template-columns: minmax(320px, 1fr) minmax(0, 1fr);
  align-items: center;
  gap: clamp(24px, 4vw, 64px);
  padding: 112px clamp(28px, 5.5vw, 76px) 72px;
  pointer-events: none;
}

.now-column {
  pointer-events: auto;
  max-width: 540px;
}

.section-head {
  margin-bottom: 18px;
}

.section-title {
  margin: 0 0 8px;
  display: inline-block;
  font-size: clamp(36px, 4.2vw, 52px);
  font-weight: 900;
  line-height: 1.08;
  letter-spacing: -0.025em;
  color: var(--ink);
}

.section-meta {
  margin: 0;
  font-size: 11px;
  letter-spacing: 0.14em;
  color: var(--ink-muted);
}

.now-lead {
  margin: 0 0 36px;
  font-size: 16px;
  color: var(--ink-secondary);
}

.now-sections {
  display: flex;
  flex-direction: column;
  gap: 30px;
}

.now-block {
  animation: blockIn 0.42s var(--ease-morph) var(--stagger) both;
}

@keyframes blockIn {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.block-title {
  margin: 0 0 12px;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.1em;
  color: var(--ink);
}

.title-dash {
  width: 14px;
  height: 2px;
  background: var(--accent);
}

.block-list {
  margin: 0;
  padding: 0 0 0 24px;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 9px;
  border-left: 1px solid var(--rule);
}

.block-item {
  font-size: 14.5px;
  line-height: 1.75;
  color: var(--ink-secondary);
}

.block-item :deep(code) {
  font-family: var(--font-mono);
  font-size: 0.88em;
  padding: 0.1em 0.36em;
  background: var(--surface-hover);
  border-radius: 2px;
  color: var(--ink);
}

.now-foot {
  margin-top: 44px;
  padding-top: 20px;
  border-top: 1px solid var(--rule);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.gh-link {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 4px 4px 4px 0;
  font-size: 13px;
  font-weight: 600;
  color: var(--ink);
  border-bottom: 1px solid var(--rule-strong);
  transition: color 0.14s ease, border-color 0.14s ease;
}

.gh-link:hover {
  color: var(--accent);
  border-bottom-color: var(--accent);
}

.gh-arrow {
  display: inline-block;
  transition: transform 0.18s var(--ease-snap);
}

.gh-link:hover .gh-arrow {
  transform: translate(2px, -2px);
}

.pat-stat {
  font-size: 11.5px;
  color: var(--ink-muted);
}

.now-cat-space {
  align-self: end;
  justify-self: end;
  padding-bottom: 12px;
}

.cat-caption {
  margin: 0;
  font-size: 11px;
  letter-spacing: 0.1em;
  color: var(--ink-muted);
}

@media (max-width: 860px) {
  .now-canvas {
    grid-template-columns: 1fr;
    padding: 88px 20px 180px;
    align-items: start;
  }
  .now-cat-space {
    display: none;
  }
}
</style>
