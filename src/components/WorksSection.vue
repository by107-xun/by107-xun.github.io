<script setup lang="ts">
import { computed, ref } from "vue";
import type { WorkItem } from "../lib/content";
import { playSoftChime } from "../lib/sound";

const props = defineProps<{
  works: WorkItem[];
}>();

const featured = computed(() => props.works.find((w) => w.featured) ?? props.works[0]);
const others = computed(() => props.works.filter((w) => w.id !== featured.value?.id));

const slideIdx = ref(0);
const lightboxSrc = ref("");
const lightboxCaption = ref("");

const currentSlide = computed(() => {
  const imgs = featured.value?.images ?? [];
  return imgs[slideIdx.value] ?? imgs[0] ?? null;
});

function selectSlide(idx: number) {
  slideIdx.value = idx;
  playSoftChime(440 + idx * 55);
}

function openLightbox(src: string, caption: string) {
  lightboxSrc.value = src;
  lightboxCaption.value = caption;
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
  <section id="works" class="section-block">
    <div class="wrap">
      <div class="works-head reveal-up">
        <div class="section-eyebrow">
          <span class="pulse-dot" />
          WORKS &amp; ARTIFACTS
        </div>
        <h2 class="section-title">作品柜</h2>
        <p class="section-lead">
          把正在养着、写着、或者刚开源的小系统摆进橱窗里。点击架构图可以放大细看，代码都在 GitHub。
        </p>
      </div>

      <article
        v-if="featured"
        class="kinetic-card featured-card reveal-up"
        @pointermove="onCardPointer"
      >
        <div class="featured-copy">
          <div class="featured-meta">
            <span class="status-pill">{{ featured.status }}</span>
            <span class="year-mono">{{ featured.year }}</span>
          </div>
          <h3 class="featured-name">{{ featured.name }}</h3>
          <p class="featured-sub">{{ featured.subtitle }}</p>
          <p class="featured-desc">{{ featured.description }}</p>

          <div class="tech-tags">
            <span v-for="hl in featured.highlights" :key="hl" class="tech-tag">
              {{ hl }}
            </span>
          </div>

          <div class="featured-cta">
            <a
              :href="featured.repoUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="pill-btn primary"
            >
              打开 GitHub 仓库
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>

        <div v-if="currentSlide" class="featured-gallery">
          <button
            type="button"
            class="stage-frame"
            title="点击放大查看架构图"
            @click="openLightbox(currentSlide.src, currentSlide.caption)"
          >
            <Transition name="slide-fade" mode="out-in">
              <img
                :key="currentSlide.src"
                :src="currentSlide.src"
                :alt="currentSlide.caption"
                class="stage-img"
              />
            </Transition>
            <span class="zoom-pill">点击放大 ⤢</span>
          </button>

          <div class="gallery-bar">
            <span class="gallery-caption">{{ currentSlide.caption }}</span>
            <div class="gallery-dots">
              <button
                v-for="(img, idx) in featured.images"
                :key="img.src"
                type="button"
                class="dot-btn"
                :class="{ active: idx === slideIdx }"
                :aria-label="`切换到第 ${idx + 1} 张图`"
                @click="selectSlide(idx)"
              />
            </div>
          </div>
        </div>
      </article>

      <div class="other-grid">
        <article
          v-for="work in others"
          :key="work.id"
          class="kinetic-card other-card reveal-up"
          @pointermove="onCardPointer"
        >
          <div class="other-top">
            <span class="status-pill subtle">{{ work.status }}</span>
            <span class="year-mono">{{ work.year }}</span>
          </div>
          <h3 class="other-name">{{ work.name }}</h3>
          <p class="other-sub">{{ work.subtitle }}</p>
          <p class="other-desc">{{ work.description }}</p>
          <div class="other-foot">
            <div class="mini-tags">
              <span v-for="hl in work.highlights" :key="hl" class="mini-tag">{{ hl }}</span>
            </div>
            <a
              :href="work.repoUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="repo-link"
            >
              GitHub ↗
            </a>
          </div>
        </article>
      </div>
    </div>

    <Teleport to="body">
      <Transition name="lb-fade">
        <div
          v-if="lightboxSrc"
          class="lightbox-mask"
          role="dialog"
          aria-modal="true"
          @click.self="lightboxSrc = ''"
        >
          <div class="lightbox-card">
            <button
              type="button"
              class="lightbox-close"
              aria-label="关闭预览"
              @click="lightboxSrc = ''"
            >
              ✕
            </button>
            <img :src="lightboxSrc" :alt="lightboxCaption" class="lightbox-img" />
            <p class="lightbox-cap">{{ lightboxCaption }}</p>
          </div>
        </div>
      </Transition>
    </Teleport>
  </section>
</template>

<style scoped>
.works-head {
  margin-bottom: 34px;
}

.featured-card {
  display: grid;
  grid-template-columns: minmax(0, 0.92fr) minmax(0, 1.08fr);
  gap: 28px;
  padding: 28px;
  align-items: center;
  margin-bottom: 22px;
}

.featured-meta,
.other-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}

.status-pill {
  font-family: var(--font-mono);
  font-size: 11.5px;
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--accent-warm-soft);
  color: var(--accent-warm);
}

.status-pill.subtle {
  background: var(--accent-soft);
  color: var(--accent-primary);
}

.year-mono {
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--ink-muted);
}

.featured-name {
  margin: 0 0 8px;
  font-family: var(--font-display);
  font-size: clamp(1.9rem, 3.2vw, 2.55rem);
  font-weight: 800;
  letter-spacing: -0.03em;
}

.featured-sub {
  margin: 0 0 14px;
  font-family: var(--font-serif);
  font-size: 16.5px;
  color: var(--ink-primary);
}

.featured-desc {
  margin: 0 0 20px;
  font-size: 14.5px;
  line-height: 1.8;
  color: var(--ink-muted);
}

.tech-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 22px;
}

.tech-tag {
  font-family: var(--font-mono);
  font-size: 12px;
  padding: 5px 11px;
  border-radius: 10px;
  background: var(--bg-elevated);
  border: 1px solid var(--border-subtle);
  color: var(--ink-secondary);
}

.featured-gallery {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.stage-frame {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 10;
  border-radius: 16px;
  border: 1px solid var(--border-subtle);
  background: #f8f9fc;
  padding: 8px;
  overflow: hidden;
  display: grid;
  place-items: center;
  transition: transform 0.35s var(--ease-spring), border-color 0.25s ease;
}

.stage-frame:hover {
  transform: scale(1.012);
  border-color: var(--border-strong);
}

.stage-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  border-radius: 10px;
  display: block;
}

.zoom-pill {
  position: absolute;
  right: 12px;
  bottom: 12px;
  padding: 5px 11px;
  border-radius: 999px;
  background: rgba(10, 13, 19, 0.78);
  color: #eef1f7;
  font-size: 11.5px;
  backdrop-filter: blur(8px);
  opacity: 0;
  transform: translateY(4px);
  transition: opacity 0.25s ease, transform 0.25s var(--ease-spring);
}

.stage-frame:hover .zoom-pill {
  opacity: 1;
  transform: translateY(0);
}

.gallery-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 0 4px;
}

.gallery-caption {
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--ink-muted);
}

.gallery-dots {
  display: flex;
  gap: 7px;
}

.dot-btn {
  width: 24px;
  height: 6px;
  border-radius: 999px;
  border: 0;
  background: var(--border-subtle);
  padding: 0;
  transition: width 0.28s var(--ease-spring), background-color 0.25s ease;
}

.dot-btn.active {
  width: 38px;
  background: var(--accent-primary);
}

.other-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
}

.other-card {
  padding: 24px;
  display: flex;
  flex-direction: column;
}

.other-card:hover {
  transform: translateY(-4px);
}

.other-name {
  margin: 0 0 6px;
  font-family: var(--font-display);
  font-size: 1.32rem;
  font-weight: 700;
}

.other-sub {
  margin: 0 0 10px;
  font-size: 14px;
  color: var(--ink-secondary);
}

.other-desc {
  margin: 0 0 18px;
  font-size: 14px;
  line-height: 1.75;
  color: var(--ink-muted);
  flex: 1;
}

.other-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-top: 14px;
  border-top: 1px solid var(--border-subtle);
}

.mini-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.mini-tag {
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--ink-muted);
  padding: 3px 8px;
  border-radius: 8px;
  background: var(--bg-elevated);
}

.repo-link {
  font-family: var(--font-mono);
  font-size: 12.5px;
  font-weight: 600;
  color: var(--accent-primary);
  white-space: nowrap;
}

.repo-link:hover {
  text-decoration: underline;
}

/* Lightbox */
.lightbox-mask {
  position: fixed;
  inset: 0;
  z-index: 95;
  background: rgba(5, 7, 12, 0.86);
  backdrop-filter: blur(12px);
  display: grid;
  place-items: center;
  padding: 24px;
}

.lightbox-card {
  position: relative;
  max-width: min(1120px, 94vw);
  max-height: 90vh;
  background: var(--bg-elevated);
  border: 1px solid var(--border-subtle);
  border-radius: 20px;
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.lightbox-close {
  position: absolute;
  top: 12px;
  right: 12px;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 1px solid var(--border-subtle);
  background: var(--surface-strong);
  color: var(--ink-primary);
}

.lightbox-img {
  max-width: 100%;
  max-height: 76vh;
  object-fit: contain;
  border-radius: 12px;
  background: #ffffff;
}

.lightbox-cap {
  margin: 0;
  text-align: center;
  font-family: var(--font-mono);
  font-size: 12.5px;
  color: var(--ink-secondary);
}

.slide-fade-enter-active,
.slide-fade-leave-active {
  transition: opacity 0.24s ease, transform 0.28s var(--ease-spring);
}

.slide-fade-enter-from {
  opacity: 0;
  transform: scale(0.98);
}

.slide-fade-leave-to {
  opacity: 0;
  transform: scale(1.015);
}

.lb-fade-enter-active,
.lb-fade-leave-active {
  transition: opacity 0.25s ease;
}

.lb-fade-enter-from,
.lb-fade-leave-to {
  opacity: 0;
}

@media (max-width: 920px) {
  .featured-card {
    grid-template-columns: 1fr;
    padding: 20px;
  }
  .other-grid {
    grid-template-columns: 1fr;
  }
}
</style>
