<script setup lang="ts">
import { computed } from "vue";

export type ViewId = "lobby" | "ramblings" | "works" | "essays" | "now";

const props = defineProps<{
  view: ViewId;
  hoverPreview: ViewId | null;
  essayReading: boolean;
  workDetailOpen: boolean;
  pointerX: number; // -1..1
  pointerY: number; // -1..1
}>();

/**
 * The ONE persistent architectural geometric plane across the entire site.
 * Morphs smoothly via clip-path polygon interpolation (all polygons use 4 vertices
 * in consistent clockwise order so browsers interpolate cleanly with zero flicker).
 */
const polygonPath = computed(() => {
  if (props.view === "lobby") {
    // Subtle hover anticipation: leaning the diagonal wedge slightly toward intent
    if (props.hoverPreview === "ramblings") {
      return "polygon(50% 0%, 100% 0%, 100% 100%, 34% 100%)";
    }
    if (props.hoverPreview === "works") {
      return "polygon(46% 0%, 100% 0%, 100% 100%, 38% 100%)";
    }
    if (props.hoverPreview === "essays") {
      return "polygon(62% 0%, 100% 0%, 100% 100%, 52% 100%)";
    }
    if (props.hoverPreview === "now") {
      return "polygon(54% 0%, 100% 0%, 100% 100%, 42% 100%)";
    }
    // Iconic balanced architectural diagonal cut
    return "polygon(56% 0%, 100% 0%, 100% 100%, 42% 100%)";
  }

  if (props.view === "works") {
    if (props.workDetailOpen) {
      // Expand gently across right 58% as clean gallery backdrop
      return "polygon(44% 0%, 100% 0%, 100% 100%, 38% 100%)";
    }
    // Right-half sculptural backdrop framing the 3D particle sculpture
    return "polygon(50% 0%, 100% 0%, 100% 100%, 40% 100%)";
  }

  if (props.view === "ramblings") {
    // Quiet architectural slate margin on far right, freeing 72% clean porcelain for stream
    return "polygon(78% 0%, 100% 0%, 100% 100%, 69% 100%)";
  }

  if (props.view === "essays") {
    if (props.essayReading) {
      // Whisper-quiet slender architectural ribbon along right edge during long-form reading
      return "polygon(98.5% 0%, 100% 0%, 100% 100%, 97.2% 100%)";
    }
    // Clean narrow edge spine for essay index
    return "polygon(88% 0%, 100% 0%, 100% 100%, 82% 100%)";
  }

  // "now": calm symmetrical diagonal hosting the re-coalesced black cat on the right
  return "polygon(54% 0%, 100% 0%, 100% 100%, 46% 100%)";
});

const parallaxStyle = computed(() => {
  const dx = props.pointerX * -8;
  const dy = props.pointerY * -5;
  return {
    clipPath: polygonPath.value,
    transform: `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`,
  };
});

/** Thin architectural coordinate hairline that tracks the plane's diagonal spine */
const spineStyle = computed(() => {
  const map: Record<ViewId, { x: string; rot: number; opacity: number }> = {
    lobby: { x: "49vw", rot: 8.5, opacity: 1 },
    works: { x: "45vw", rot: 6.2, opacity: 0.9 },
    ramblings: { x: "73.5vw", rot: 5.5, opacity: 0.65 },
    essays: {
      x: props.essayReading ? "97.8vw" : "85vw",
      rot: props.essayReading ? 0.8 : 3.6,
      opacity: props.essayReading ? 0.35 : 0.6,
    },
    now: { x: "50vw", rot: 4.8, opacity: 0.85 },
  };
  const cfg = map[props.view];
  const shift = props.hoverPreview && props.view === "lobby" ? -1.4 : 0;
  return {
    transform: `translate3d(calc(${cfg.x} + ${shift}vw), -10vh, 0) rotate(${cfg.rot}deg)`,
    opacity: cfg.opacity,
  };
});
</script>

<template>
  <div class="spatial-plane-root" aria-hidden="true">
    <div class="spatial-wedge" :style="parallaxStyle" />
    <div class="spatial-spine" :style="spineStyle" />
  </div>
</template>

<style scoped>
.spatial-plane-root {
  position: fixed;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  overflow: hidden;
}

.spatial-wedge {
  position: absolute;
  inset: -14px;
  background: var(--plane);
  transition:
    clip-path 0.68s var(--ease-morph),
    background-color 0.32s var(--ease-morph),
    transform 0.25s ease-out;
  will-change: clip-path, transform;
}

.spatial-spine {
  position: absolute;
  top: 0;
  left: 0;
  width: 1px;
  height: 125vh;
  background: linear-gradient(
    to bottom,
    transparent 0%,
    var(--plane-edge) 18%,
    var(--rule) 50%,
    var(--plane-edge) 82%,
    transparent 100%
  );
  transform-origin: center center;
  transition:
    transform 0.72s var(--ease-morph),
    opacity 0.5s var(--ease-morph);
  will-change: transform, opacity;
}

@media (max-width: 860px) {
  .spatial-wedge {
    opacity: 0.55;
  }
  .spatial-spine {
    display: none;
  }
}
</style>
