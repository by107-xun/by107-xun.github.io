<script setup lang="ts">
import type { NowProfile } from "../lib/content";

defineProps<{
  profile: NowProfile;
  frozen: boolean;
}>();
</script>

<template>
  <section class="home-stage" aria-label="星野">
    <!-- Vast open gallery void belongs to the 3D silk wave.
         Quiet editorial wall plaque anchors bottom-right for asymmetric balance. -->
    <aside class="wall-plaque">
      <p class="plaque-kicker mono">POLARIS · 星野</p>
      <p class="plaque-copy">
        写一点字，<br />
        做几件自己会用很久的小工具，<br />
        也留些半夜冒出来的念头。
      </p>
      <p class="plaque-copy muted">
        不用着急，<br />
        随便四处看看就好。
      </p>
      <p class="plaque-foot mono">
        {{ frozen ? "已定格 · 移动鼠标环视" : `UPDATED ${profile.updated}` }}
      </p>
    </aside>
  </section>
</template>

<style scoped>
.home-stage {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: flex-end;
  justify-content: flex-end;
  padding: clamp(28px, 4.5vw, 54px);
  pointer-events: none;
}

.wall-plaque {
  pointer-events: auto;
  width: min(244px, 70vw);
  text-align: left;
  animation: plaqueIn 0.65s var(--ease-morph) both;
}

.plaque-kicker {
  margin: 0 0 14px;
  font-size: 9.5px;
  letter-spacing: 0.16em;
  color: var(--ink-muted);
}

.plaque-copy {
  margin: 0 0 16px;
  font-family: var(--font-serif);
  font-size: 13.5px;
  font-weight: 300;
  line-height: 2;
  letter-spacing: 0.04em;
  color: var(--ink);
}

.plaque-copy.muted {
  color: var(--ink-secondary);
}

.plaque-foot {
  margin: 22px 0 0;
  font-size: 10px;
  letter-spacing: 0.12em;
  color: var(--ink-muted);
}

@keyframes plaqueIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (max-width: 820px) {
  .home-stage {
    min-height: 58vh;
    padding: 24px;
  }
}
</style>
