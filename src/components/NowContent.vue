<script setup lang="ts">
import type { NowProfile } from "../lib/content";

defineProps<{
  profile: NowProfile;
}>();
</script>

<template>
  <section class="now-stage" aria-label="停云">
    <div class="now-scroll clean-scroll">
      <div class="now-inner">
        <p class="now-meta mono">CAPELLA · 停云 · UPDATED {{ profile.updated }}</p>

        <div class="now-sections">
          <section
            v-for="(sec, idx) in profile.sections"
            :key="sec.title"
            class="now-block"
            :style="{ '--stagger': `${idx * 60}ms` }"
          >
            <h2 class="block-title">{{ sec.title }}</h2>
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
            class="gh-link mono"
            :href="profile.github"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>github.com/by107-xun</span>
            <span class="gh-arrow" aria-hidden="true">↗</span>
          </a>
        </footer>
      </div>
    </div>
  </section>
</template>

<style scoped>
.now-stage {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: flex-end;
  pointer-events: none;
}

.now-scroll {
  pointer-events: auto;
  width: min(48vw, 480px);
  height: 100%;
  overflow-y: auto;
  display: flex;
  align-items: center;
  padding: clamp(48px, 8vh, 84px) clamp(28px, 4.5vw, 58px);
}

.now-inner {
  width: 100%;
}

.now-meta {
  margin: 0 0 32px;
  font-size: 11px;
  letter-spacing: 0.14em;
  color: var(--ink-muted);
}

.now-sections {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.now-block {
  animation: blockIn 0.48s var(--ease-morph) var(--stagger) both;
}

@keyframes blockIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.block-title {
  margin: 0 0 12px;
  font-family: var(--font-serif);
  font-size: 13px;
  font-weight: 500;
  letter-spacing: 0.16em;
  color: var(--ink-muted);
}

.block-list {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.block-item {
  font-family: var(--font-serif);
  font-size: 14.5px;
  font-weight: 300;
  line-height: 1.95;
  letter-spacing: 0.02em;
  color: var(--ink);
}

.block-item :deep(code) {
  font-family: var(--font-mono);
  font-size: 0.86em;
  padding: 0.1em 0.36em;
  background: var(--surface-hover);
  border-radius: 2px;
}

.now-foot {
  margin-top: 40px;
  padding-top: 20px;
  border-top: 1px solid var(--rule);
}

.gh-link {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding-bottom: 3px;
  font-size: 12.5px;
  color: var(--ink-secondary);
  border-bottom: 1px solid var(--rule-strong);
  transition: color 0.15s ease, border-color 0.15s ease;
}

.gh-link:hover {
  color: var(--accent);
  border-bottom-color: var(--accent);
}

.gh-arrow {
  transition: transform 0.18s var(--ease-snap);
}

.gh-link:hover .gh-arrow {
  transform: translate(2px, -2px);
}

@media (max-width: 820px) {
  .now-scroll {
    width: 100%;
    height: auto;
    overflow: visible;
    padding: 20px 20px 56px;
  }
}
</style>
