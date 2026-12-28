<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";

const props = defineProps<{
  theme: "dark" | "light";
}>();

const canvasRef = ref<HTMLCanvasElement | null>(null);

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  warm: boolean;
  phase: number;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  alpha: number;
}

let raf = 0;
let particles: Particle[] = [];
const ripples: Ripple[] = [];
const pointer = { x: -9999, y: -9999, active: false };
let width = 0;
let height = 0;

function initParticles() {
  const count = Math.min(64, Math.max(28, Math.floor((width * height) / 26000)));
  particles = Array.from({ length: count }, (_, i) => ({
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - 0.5) * 0.34,
    vy: (Math.random() - 0.5) * 0.34,
    r: 1.1 + Math.random() * 1.9,
    warm: i % 5 === 0,
    phase: Math.random() * Math.PI * 2,
  }));
}

function resize() {
  const cv = canvasRef.value;
  if (!cv) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  cv.width = Math.floor(width * dpr);
  cv.height = Math.floor(height * dpr);
  cv.style.width = `${width}px`;
  cv.style.height = `${height}px`;
  const ctx = cv.getContext("2d");
  ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (!particles.length) initParticles();
}

function onMove(e: PointerEvent) {
  pointer.x = e.clientX;
  pointer.y = e.clientY;
  pointer.active = true;
}

function onLeave() {
  pointer.active = false;
}

function onClick(e: MouseEvent) {
  ripples.push({ x: e.clientX, y: e.clientY, radius: 6, alpha: 0.45 });
  if (ripples.length > 6) ripples.shift();
}

function draw(t: number) {
  raf = requestAnimationFrame(draw);
  if (document.hidden) return;
  const cv = canvasRef.value;
  const ctx = cv?.getContext("2d");
  if (!cv || !ctx) return;

  ctx.clearRect(0, 0, width, height);

  const isDark = props.theme === "dark";
  const lineRgb = isDark ? "126, 182, 255" : "43, 92, 230";
  const warmRgb = isDark ? "242, 197, 124" : "200, 130, 40";

  // Soft mouse-driven kinetic ripples
  for (let i = ripples.length - 1; i >= 0; i--) {
    const rp = ripples[i];
    rp.radius += 3.2;
    rp.alpha *= 0.955;
    if (rp.alpha < 0.015) {
      ripples.splice(i, 1);
      continue;
    }
    ctx.beginPath();
    ctx.arc(rp.x, rp.y, rp.radius, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(${lineRgb}, ${rp.alpha * 0.42})`;
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    // Gentle magnetic attraction/swirl near pointer
    if (pointer.active) {
      const dx = pointer.x - p.x;
      const dy = pointer.y - p.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 14 && dist < 190) {
        const pull = (1 - dist / 190) * 0.018;
        p.vx += (dx / dist) * pull;
        p.vy += (dy / dist) * pull;
      }
    }

    p.vx *= 0.988;
    p.vy *= 0.988;
    // Keep slight organic drift
    p.vx += Math.cos(t * 0.0004 + p.phase) * 0.0025;
    p.vy += Math.sin(t * 0.00035 + p.phase) * 0.0025;

    const speed = Math.hypot(p.vx, p.vy);
    if (speed > 0.85) {
      p.vx = (p.vx / speed) * 0.85;
      p.vy = (p.vy / speed) * 0.85;
    }

    p.x += p.vx;
    p.y += p.vy;
    if (p.x < -20) p.x = width + 20;
    if (p.x > width + 20) p.x = -20;
    if (p.y < -20) p.y = height + 20;
    if (p.y > height + 20) p.y = -20;

    // Gossamer links
    for (let j = i + 1; j < particles.length; j++) {
      const q = particles[j];
      const d = Math.hypot(p.x - q.x, p.y - q.y);
      if (d < 138) {
        const a = (1 - d / 138) * (isDark ? 0.16 : 0.11);
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(q.x, q.y);
        ctx.strokeStyle = `rgba(${lineRgb}, ${a})`;
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }
    }

    // Link to pointer
    if (pointer.active) {
      const dp = Math.hypot(p.x - pointer.x, p.y - pointer.y);
      if (dp < 165) {
        const a = (1 - dp / 165) * (isDark ? 0.24 : 0.16);
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(pointer.x, pointer.y);
        ctx.strokeStyle = `rgba(${p.warm ? warmRgb : lineRgb}, ${a})`;
        ctx.lineWidth = 0.9;
        ctx.stroke();
      }
    }

    const pulse = 0.55 + 0.45 * Math.sin(t * 0.002 + p.phase);
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${p.warm ? warmRgb : lineRgb}, ${(isDark ? 0.55 : 0.36) * pulse})`;
    ctx.fill();
  }
}

onMounted(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  resize();
  window.addEventListener("resize", resize);
  if (!reduced) {
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerleave", onLeave);
    window.addEventListener("click", onClick, { passive: true });
    raf = requestAnimationFrame(draw);
  }
});

onBeforeUnmount(() => {
  cancelAnimationFrame(raf);
  window.removeEventListener("resize", resize);
  window.removeEventListener("pointermove", onMove);
  window.removeEventListener("pointerleave", onLeave);
  window.removeEventListener("click", onClick);
});
</script>

<template>
  <canvas ref="canvasRef" class="ambient-canvas" aria-hidden="true" />
</template>

<style scoped>
.ambient-canvas {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
}
</style>
