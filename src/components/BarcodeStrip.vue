<script setup lang="ts">
const props = defineProps<{
  code?: string;
  height?: number;
}>();

// Deterministic architectural barcode widths derived from code string
const bars = (() => {
  const seed = props.code || "BY107-ARCHIVE-2026";
  const out: Array<{ x: number; w: number }> = [];
  let x = 0;
  for (let i = 0; i < seed.length * 2; i++) {
    const ch = seed.charCodeAt(i % seed.length);
    const w = ((ch + i * 7) % 3) + 1;
    const gap = ((ch + i * 3) % 2) + 1.2;
    out.push({ x, w });
    x += w + gap;
  }
  return { list: out, width: Math.ceil(x) };
})();
</script>

<template>
  <div class="barcode-wrap" aria-hidden="true">
    <svg
      :viewBox="`0 0 ${bars.width} 24`"
      :style="{ height: `${height ?? 20}px` }"
      class="barcode-svg"
      preserveAspectRatio="none"
    >
      <rect
        v-for="(b, idx) in bars.list"
        :key="idx"
        :x="b.x"
        y="0"
        :width="b.w"
        height="24"
        fill="currentColor"
      />
    </svg>
    <span v-if="code" class="barcode-txt mono">{{ code }}</span>
  </div>
</template>

<style scoped>
.barcode-wrap {
  display: inline-flex;
  flex-direction: column;
  gap: 3px;
  color: var(--ink-dim);
  opacity: 0.72;
}

.barcode-svg {
  width: 100%;
  min-width: 92px;
  display: block;
}

.barcode-txt {
  font-size: 9px;
  letter-spacing: 0.24em;
  line-height: 1;
}
</style>
