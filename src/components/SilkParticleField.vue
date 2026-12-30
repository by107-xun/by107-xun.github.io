<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import {
  createGrainMetadata,
  evaluateManifoldTarget,
  isEssayArtMode,
  loadEasterSignature,
  STEPS,
  STRANDS,
  TOTAL_GRAINS,
  type SilkMode,
} from "../lib/silkParticles";

const props = defineProps<{
  mode: SilkMode;
  theme: "light" | "dark";
  frozen: boolean;
  pulseSignal: { id: number; x: number; y: number } | null;
}>();

const canvasRef = ref<HTMLCanvasElement | null>(null);

const meta = createGrainMetadata();

// Flat typed arrays for ultra-fast cache-friendly 60fps physics on 4,032 grains
const px = new Float32Array(TOTAL_GRAINS);
const py = new Float32Array(TOTAL_GRAINS);
const pz = new Float32Array(TOTAL_GRAINS);
const vx = new Float32Array(TOTAL_GRAINS);
const vy = new Float32Array(TOTAL_GRAINS);
const vz = new Float32Array(TOTAL_GRAINS);

let rafId = 0;
let vw = 1280;
let vh = 800;
let dpr = 1;
let reducedMotion = false;
let simTime = 0;
let lastMs = 0;
let burstEnergy = 0;

let ptrNormX = 0;
let ptrNormY = 0;
let ptrPxX = -9999;
let ptrPxY = -9999;
let ptrActive = false;

let rotY = 0;
let rotX = 0;

interface Ripple {
  x: number;
  y: number;
  age: number;
  maxAge: number;
}
const ripples: Ripple[] = [];

let colors = {
  deep: "20, 32, 48",
  mid: "92, 114, 145",
  accent: "29, 92, 255",
};

function syncColorsFromCss() {
  const cs = getComputedStyle(document.documentElement);
  colors = {
    deep: cs.getPropertyValue("--p-deep").trim() || "20, 32, 48",
    mid: cs.getPropertyValue("--p-mid").trim() || "92, 114, 145",
    accent: cs.getPropertyValue("--p-accent").trim() || "29, 92, 255",
  };
}

function initParticles() {
  const out = { x: 0, y: 0, z: 0, alphaBoost: 1, forceAccent: false, forceDeep: false };
  const essayShiftX = isEssayArtMode(props.mode) && vw > 820 ? -0.46 : 0;
  for (let i = 0; i < TOTAL_GRAINS; i++) {
    evaluateManifoldTarget(props.mode, meta[i], i, 0, out);
    out.x += essayShiftX;
    if (reducedMotion) {
      px[i] = out.x;
      py[i] = out.y;
      pz[i] = out.z;
    } else {
      // Gentle dispersed mist start -> coalesces smoothly into initial silk wave in ~0.8s
      const ang = meta[i].phase;
      const spread = 0.55 + Math.abs(meta[i].jx) * 0.75;
      px[i] = out.x + Math.cos(ang) * spread;
      py[i] = out.y + Math.sin(ang) * spread;
      pz[i] = out.z + meta[i].jz * 0.5;
      vx[i] = 0;
      vy[i] = 0;
      vz[i] = 0;
    }
  }
}

function injectMorphDispersal(intensity = 1.0) {
  if (reducedMotion) return;
  burstEnergy = Math.min(1.0, burstEnergy + 0.75 * intensity);
  for (let i = 0; i < TOTAL_GRAINS; i++) {
    const ang = Math.atan2(py[i], px[i]) + meta[i].phase * 0.35;
    const kick = (0.38 + Math.abs(meta[i].jx) * 0.52) * intensity;
    vx[i] += Math.cos(ang) * kick;
    vy[i] += Math.sin(ang) * kick;
    vz[i] += meta[i].jz * 0.45 * intensity;
  }
}

function resizeCanvas() {
  const canvas = canvasRef.value;
  if (!canvas) return;
  const parent = canvas.parentElement;
  vw = parent ? parent.clientWidth : window.innerWidth;
  vh = parent ? parent.clientHeight : window.innerHeight;
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(vw * dpr);
  canvas.height = Math.round(vh * dpr);
  canvas.style.width = `${vw}px`;
  canvas.style.height = `${vh}px`;
}

function onPointerMove(e: PointerEvent) {
  const canvas = canvasRef.value;
  if (!canvas) return;
  const rect = canvas.getBoundingClientRect();
  ptrPxX = e.clientX - rect.left;
  ptrPxY = e.clientY - rect.top;
  ptrNormX = (ptrPxX / Math.max(1, vw)) * 2 - 1;
  ptrNormY = (ptrPxY / Math.max(1, vh)) * 2 - 1;
  ptrActive = true;
}

function onPointerLeave() {
  ptrActive = false;
  ptrNormX = 0;
  ptrNormY = 0;
}

const evalOut = { x: 0, y: 0, z: 0, alphaBoost: 1, forceAccent: false, forceDeep: false };

function renderFrame(nowMs: number) {
  const canvas = canvasRef.value;
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const rawDt = lastMs ? (nowMs - lastMs) / 1000 : 0.016;
  const dt = Math.min(0.036, Math.max(0.004, rawDt));
  lastMs = nowMs;

  // Freeze-time easter egg pauses manifold flow while preserving silky 3D cursor orbit!
  if (!props.frozen && !reducedMotion) {
    simTime += dt;
  }

  burstEnergy *= Math.exp(-4.4 * dt);

  for (let r = ripples.length - 1; r >= 0; r--) {
    ripples[r].age += dt;
    if (ripples[r].age >= ripples[r].maxAge) ripples.splice(r, 1);
  }

  // Smooth 3D perspective camera orbit (wider orbit range when time is frozen!)
  const orbitStrength = props.frozen ? 0.58 : 0.19;
  const targetRotY = ptrNormX * orbitStrength;
  const targetRotX = -ptrNormY * orbitStrength * 0.65;
  const rotLerp = reducedMotion ? 1 : 1 - Math.exp(-5.2 * dt);
  rotY += (targetRotY - rotY) * rotLerp;
  rotX += (targetRotX - rotX) * rotLerp;

  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);
  const cosX = Math.cos(rotX);
  const sinX = Math.sin(rotX);

  const cx = vw * 0.5;
  const cy = vh * 0.5;
  const unit = Math.min(vw * 0.42, vh * 0.48);
  const invUnit = 1 / Math.max(80, unit);
  const ptrLocalX = (ptrPxX - cx) * invUnit;
  const ptrLocalY = (ptrPxY - cy) * invUnit;
  const breezeR = 0.36;

  const stiffness = props.mode === "easter-cat" ? 16.5 : 11.5;
  const damping = Math.exp(-7.2 * dt);
  const fov = 3.6;

  // Clear stage
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, vw, vh);

  // Projected coordinates cached for optional whisper-thin silk ridge contours
  const projX = new Float32Array(TOTAL_GRAINS);
  const projY = new Float32Array(TOTAL_GRAINS);
  const projA = new Float32Array(TOTAL_GRAINS);
  const projSize = new Float32Array(TOTAL_GRAINS);
  const projTone = new Uint8Array(TOTAL_GRAINS);

  const isDark = props.theme === "dark";
  const isEssayArt = isEssayArtMode(props.mode);
  const essayShiftX = isEssayArt && vw > 820 ? (vw < 1180 ? -0.54 : -0.48) : 0;
  const baseOpacity = isEssayArt && vw <= 820 ? 0.28 : isDark ? 0.78 : 0.78;

  for (let i = 0; i < TOTAL_GRAINS; i++) {
    const m = meta[i];
    evaluateManifoldTarget(props.mode, m, i, simTime, evalOut);
    evalOut.x += essayShiftX;

    if (reducedMotion) {
      px[i] = evalOut.x;
      py[i] = evalOut.y;
      pz[i] = evalOut.z;
    } else if (!props.frozen) {
      // Curl swirl while dispersing between modes
      if (burstEnergy > 0.02) {
        const curlX = Math.sin(py[i] * 3.4 + simTime * 2.6 + m.phase) * burstEnergy * 0.65;
        const curlY = Math.cos(px[i] * 3.4 - simTime * 2.2 + m.phase) * burstEnergy * 0.65;
        vx[i] += curlX * dt;
        vy[i] += curlY * dt;
      }

      const k = stiffness + (i % 13) * 0.25;
      vx[i] = (vx[i] + (evalOut.x - px[i]) * k * dt) * damping;
      vy[i] = (vy[i] + (evalOut.y - py[i]) * k * dt) * damping;
      vz[i] = (vz[i] + (evalOut.z - pz[i]) * k * dt) * damping;

      // Soft silky pointer breeze
      if (ptrActive) {
        const dx = px[i] - ptrLocalX;
        const dy = py[i] - ptrLocalY;
        const d2 = dx * dx + dy * dy;
        if (d2 < breezeR * breezeR && d2 > 0.0001) {
          const dist = Math.sqrt(d2);
          const f = (1 - dist / breezeR);
          const push = f * f * 5.8;
          const nx = dx / dist;
          const ny = dy / dist;
          vx[i] += (nx * push - ny * push * 0.35) * dt;
          vy[i] += (ny * push + nx * push * 0.35) * dt;
          vz[i] += f * 1.1 * dt;
        }
      }

      // Active ripples from rambling resonance or essay quote clicks
      for (let r = 0; r < ripples.length; r++) {
        const rip = ripples[r];
        const prog = rip.age / rip.maxAge;
        const rlx = (rip.x - cx) * invUnit;
        const rly = (rip.y - cy) * invUnit;
        const dx = px[i] - rlx;
        const dy = py[i] - rly;
        const dist = Math.hypot(dx, dy);
        const band = Math.exp(-Math.pow((dist - prog * 2.2) * 3.6, 2));
        if (band > 0.04 && dist > 0.001) {
          const push = band * (1 - prog) * 10;
          vx[i] += (dx / dist) * push * dt;
          vy[i] += (dy / dist) * push * dt;
        }
      }

      px[i] += vx[i] * dt;
      py[i] += vy[i] * dt;
      pz[i] += vz[i] * dt;
    }

    // 3D rotation & perspective projection (orbit cleanly around sculpture center when in essay art mode)
    const lx = px[i] - essayShiftX;
    const x1 = lx * cosY + pz[i] * sinY + essayShiftX;
    const z1 = -lx * sinY + pz[i] * cosY;
    const y2 = py[i] * cosX - z1 * sinX;
    const z2 = py[i] * sinX + z1 * cosX;

    const persp = fov / (fov - z2 * 0.85);
    const sx = cx + x1 * unit * persp;
    const sy = cy + y2 * unit * persp;

    projX[i] = sx;
    projY[i] = sy;

    // Smooth depth fade + delicate top-left header & right essay column legibility protection
    const depthShade = Math.max(0.18, Math.min(1.0, 0.62 + z2 * 0.45));
    const headerProtect =
      sx < 260 && sy < 290
        ? Math.max(0.24, Math.min(1, Math.hypot((sx - 120) / 180, (sy - 130) / 190)))
        : 1;
    const readingProtect =
      isEssayArt && vw > 820 && sx > vw * 0.39
        ? Math.max(0.08, 1 - ((sx - vw * 0.39) / (vw * 0.1)) * 0.92)
        : 1;

    const nearCursorBoost =
      ptrActive && Math.hypot(sx - ptrPxX, sy - ptrPxY) < 95 ? 1.32 : 1.0;

    projA[i] = Math.min(
      0.96,
      baseOpacity * depthShade * evalOut.alphaBoost * headerProtect * readingProtect * nearCursorBoost,
    );
    projSize[i] = (props.mode === "easter-cat" ? Math.max(1.35, m.size * 1.25) : m.size) * persp;
    projTone[i] = evalOut.forceAccent ? 2 : evalOut.forceDeep ? 0 : m.tone;
  }

  // 1. Whisper-thin translucent silk contour filaments on every 6th strand
  if (
    props.mode !== "work-detail" &&
    props.mode !== "essays-read" &&
    props.mode !== "essay-lattice" &&
    props.mode !== "essay-pulse" &&
    props.mode !== "essay-cosmos" &&
    props.mode !== "easter-cat" &&
    burstEnergy < 0.35
  ) {
    const lineAlpha = isDark ? 0.068 : 0.072;
    ctx.lineWidth = 0.75;
    ctx.strokeStyle = `rgba(${colors.mid}, ${lineAlpha})`;
    const stride = 6;
    for (let s = 0; s < STRANDS; s += stride) {
      const base = s * STEPS;
      ctx.beginPath();
      ctx.moveTo(projX[base], projY[base]);
      for (let k = 1; k < STEPS; k++) {
        const idx = base + k;
        // Break line across seam discontinuities (e.g. cat tail jump)
        const dx = projX[idx] - projX[idx - 1];
        const dy = projY[idx] - projY[idx - 1];
        if (dx * dx + dy * dy > 3600) {
          ctx.moveTo(projX[idx], projY[idx]);
        } else {
          ctx.lineTo(projX[idx], projY[idx]);
        }
      }
      ctx.stroke();
    }
  }

  // 2. Ultra-fast quantized stippled micro-grain rendering (4 alpha tiers x 3 tones = 12 fill batches)
  const tiers = [0.16, 0.34, 0.56, 0.82];
  for (let tone = 0; tone < 3; tone++) {
    const rgb = tone === 2 ? colors.accent : tone === 0 ? colors.deep : colors.mid;
    for (let tIdx = 0; tIdx < tiers.length; tIdx++) {
      const minA = tIdx === 0 ? 0.02 : (tiers[tIdx - 1] + tiers[tIdx]) * 0.5;
      const maxA = tIdx === tiers.length - 1 ? 1.1 : (tiers[tIdx] + tiers[tIdx + 1]) * 0.5;
      ctx.fillStyle = `rgba(${rgb}, ${tiers[tIdx]})`;

      for (let i = 0; i < TOTAL_GRAINS; i++) {
        if (projTone[i] !== tone) continue;
        const a = projA[i];
        if (a < minA || a >= maxA) continue;
        const sx = projX[i];
        const sy = projY[i];
        if (sx < -6 || sx > vw + 6 || sy < -6 || sy > vh + 6) continue;
        const s = projSize[i];
        ctx.fillRect(sx - s * 0.5, sy - s * 0.5, s, s);
      }
    }
  }

  if (!reducedMotion) {
    rafId = window.requestAnimationFrame(renderFrame);
  }
}

watch(
  () => props.mode,
  (next, prev) => {
    const gentle =
      (prev === "essays-list" && next === "essays-read") ||
      (prev === "essays-read" && next === "essays-list");
    const betweenEssayMovements =
      isEssayArtMode(next) && (isEssayArtMode(prev) || prev === "essays-list");
    if (betweenEssayMovements) {
      injectMorphDispersal(0.28);
    } else if (!gentle) {
      injectMorphDispersal(next === "easter-cat" ? 1.15 : 0.72);
    }
    if (reducedMotion) renderFrame(performance.now());
  },
);

watch(
  () => props.theme,
  () => {
    window.requestAnimationFrame(() => {
      syncColorsFromCss();
      if (reducedMotion) renderFrame(performance.now());
    });
  },
);

watch(
  () => props.pulseSignal,
  (sig) => {
    if (!sig || reducedMotion) return;
    const canvas = canvasRef.value;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    ripples.push({ x: sig.x - rect.left, y: sig.y - rect.top, age: 0, maxAge: 0.75 });
  },
);

onMounted(() => {
  reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  resizeCanvas();
  syncColorsFromCss();
  initParticles();
  loadEasterSignature(() => {
    if (reducedMotion && props.mode === "easter-cat") {
      renderFrame(performance.now());
    }
  });

  window.addEventListener("resize", resizeCanvas);
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("pointerleave", onPointerLeave);

  rafId = window.requestAnimationFrame(renderFrame);
});

onBeforeUnmount(() => {
  window.cancelAnimationFrame(rafId);
  window.removeEventListener("resize", resizeCanvas);
  window.removeEventListener("pointermove", onPointerMove);
  window.removeEventListener("pointerleave", onPointerLeave);
});
</script>

<template>
  <canvas ref="canvasRef" class="silk-field" aria-hidden="true" />
</template>

<style scoped>
.silk-field {
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
}
</style>
