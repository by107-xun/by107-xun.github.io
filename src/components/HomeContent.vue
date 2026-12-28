<script setup lang="ts">
import type { NowProfile } from "../lib/content";

defineProps<{
  profile: NowProfile;
  frozen: boolean;
}>();
</script>

<template>
  <section class="home-stage" aria-label="首页">
    <!-- Vast open gallery void belongs to the 3D silk wave.
         Quiet editorial wall plaque anchors bottom-right for asymmetric balance. -->
    <aside class="wall-plaque">
      <p class="plaque-copy">
        写点东西，<br />
        做点自己会用很久的工具，<br />
        偶尔把没头没尾的念头留在这儿。
      </p>
      <p class="plaque-copy muted">
        偏爱克制、干脆、<br />
        不抢戏的界面。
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
  width: min(232px, 68vw);
  text-align: left;
  animation: plaqueIn 0.65s var(--ease-morph) both;
}

.plaque-copy {
  margin: 0 0 16px;
  font-size: 13px;
  font-weight: 400;
  line-height: 1.9;
  letter-spacing: 0.02em;
  color: var(--ink);
}

.plaque-copy.muted {
  color: var(--ink-secondary);
}

.plaque-foot {
  margin: 22px 0 0;
  font-size: 10.5px;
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
