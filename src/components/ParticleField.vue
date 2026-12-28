<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import {
  buildEssaySpine,
  buildIkiRibbon,
  buildPartitaOrbital,
  buildProceduralCatFallback,
  buildRamblingsMist,
  buildSiteArchitecture,
  buildWorkDetailVeil,
  sampleCatFromImage,
  type ParticleTarget,
  type ParticleTone,
  type SculptureKey,
} from "../lib/particleShapes";
import type { ViewId } from "./SpatialPlane.vue";

const props = defineProps<{
  sculpture: SculptureKey;
  theme: "light" | "dark";
  hoverPreview: ViewId | null;
  pulseSignal: { id: number; x: number; y: number } | null;
}>();

const emit = defineEmits<{
  (e: "cat-tap", payload: { x: number; y: number }): void;
  (e: "first-interact"): void;
}>();

const canvasRef = ref<HTMLCanvasElement | null>(null);

interface AnchorConfig {
  cx: number; // viewport ratio 0..1
  cy: number; // viewport ratio 0..1
  scale: number; // fraction of min(vw, vh)
  alpha: number; // master opacity multiplier
  spinSpeed: number; // auto Y-rotation rad/s
  tiltStrength: number; // mouse 3D tilt sensitivity
  driftMode: "sculpture" | "mist" | "spine" | "veil";
}

function getAnchorConfig(key: SculptureKey, vw: number, vh: number): AnchorConfig {
  const compact = vw < 860;
  const mobile = vw < 600;
  switch (key) {
    case "cat-lobby":
      return {
        cx: compact ? 0.5 : 0.255,
        cy: compact ? 0.3 : 0.495,
        scale: mobile ? 0.25 : compact ? 0.24 : 0.275,
        alpha: 0.98,
        spinSpeed: 0.0,
        tiltStrength: 0.22,
        driftMode: "sculpture",
      };
    case "cat-now":
      return {
        cx: compact ? 0.5 : 0.74,
        cy: compact ? 0.78 : 0.52,
        scale: compact ? 0.2 : 0.255,
        alpha: compact ? 0.52 : 0.92,
        spinSpeed: 0.0,
        tiltStrength: 0.24,
        driftMode: "sculpture",
      };
    case "work-partita":
    case "work-iki":
    case "work-site":
      return {
        cx: compact ? 0.5 : 0.72,
        cy: compact ? 0.76 : 0.52,
        scale: compact ? 0.22 : 0.29,
        alpha: compact ? 0.45 : 0.94,
        spinSpeed: key === "work-site" ? 0.24 : 0.34,
        tiltStrength: 0.38,
        driftMode: "sculpture",
      };
    case "work-detail":
      return {
        cx: 0.72,
        cy: 0.52,
        scale: 0.34,
        alpha: 0.16,
        spinSpeed: 0.08,
        tiltStrength: 0.12,
        driftMode: "veil",
      };
    case "ramblings":
      return {
        cx: compact ? 0.88 : 0.85,
        cy: 0.5,
        scale: Math.max(0.22, Math.min(0.32, vh / Math.max(1, vw) * 0.4)),
        alpha: compact ? 0.18 : 0.34,
        spinSpeed: 0.04,
        tiltStrength: 0.1,
        driftMode: "mist",
      };
    case "essays-list":
      return {
        cx: 0.915,
        cy: 0.5,
        scale: 0.34,
        alpha: compact ? 0.14 : 0.34,
        spinSpeed: 0.0,
        tiltStrength: 0.08,
        driftMode: "spine",
      };
    case "essays-read":
      return {
        cx: 0.965,
        cy: 0.5,
        scale: 0.34,
        alpha: 0.12,
        spinSpeed: 0.0,
        tiltStrength: 0.04,
        driftMode: "spine",
      };
  }
}

interface LiveParticle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  tx: number;
  ty: number;
  tz: number;
  size: number;
  tSize: number;
  tone: ParticleTone;
  phase: number;
  stiffness: number;
}

const shapesCache = new Map<SculptureKey, ParticleTarget[]>();
let particles: LiveParticle[] = [];
let particleCount = 2200;
let rafId = 0;
let vw = 1280;
let vh = 800;
let dpr = 1;
let reducedMotion = false;
let hasInteracted = false;

// Smoothly interpolated camera & anchor state (100% interruptible retargeting!)
let curCx = 0.29;
let curCy = 0.51;
let curScale = 0.31;
let curAlpha = 0.96;
let targetAnchor: AnchorConfig = getAnchorConfig("cat-lobby", 1280, 800);

let rotY = 0;
let rotX = 0;
let autoSpinAngle = 0;
let burstEnergy = 0; // 0..1 dispersal curl impulse decaying smoothly
let pointerPxX = -9999;
let pointerPxY = -9999;
let pointerNormX = 0;
let pointerNormY = 0;
let pointerActive = false;

interface Ripple {
  x: number;
  y: number;
  age: number;
  maxAge: number;
  strength: number;
}
const ripples: Ripple[] = [];

// Theme colors read directly from CSS variables so palette stays single-source-of-truth
let palette = {
  ink: "#151d28",
  soft: "#6f8198",
  accent: "#1c5bff",
};

function syncPaletteFromCss() {
  const styles = getComputedStyle(document.documentElement);
  palette = {
    ink: styles.getPropertyValue("--particle-ink").trim() || "#151d28",
    soft: styles.getPropertyValue("--particle-soft").trim() || "#6f8198",
    accent: styles.getPropertyValue("--particle-accent").trim() || "#1c5bff",
  };
}

function getOrBuildShape(key: SculptureKey): ParticleTarget[] {
  const cached = shapesCache.get(key);
  if (cached) return cached;

  let built: ParticleTarget[];
  switch (key) {
    case "cat-lobby":
    case "cat-now":
      built = shapesCache.get("cat-lobby") || buildProceduralCatFallback(particleCount);
      break;
    case "work-partita":
      built = buildPartitaOrbital(particleCount);
      break;
    case "work-iki":
      built = buildIkiRibbon(particleCount);
      break;
    case "work-site":
      built = buildSiteArchitecture(particleCount);
      break;
    case "work-detail":
      built = buildWorkDetailVeil(particleCount);
      break;
    case "ramblings":
      built = buildRamblingsMist(particleCount);
      break;
    case "essays-list":
    case "essays-read":
      built = buildEssaySpine(particleCount);
      break;
  }
  shapesCache.set(key, built);
  return built;
}

function applySculptureTargets(key: SculptureKey, withBurst: boolean) {
  const targets = getOrBuildShape(key);
  targetAnchor = getAnchorConfig(key, vw, vh);

  if (particles.length !== targets.length) {
    // First init: spawn in airy morning mist around viewport so opening 0.85s coalesces cleanly
    particles = targets.map((t, i) => {
      const ang = (i * 2.399963) % (Math.PI * 2);
      const rad = 1.15 + ((i * 73) % 100) / 70;
      return {
        x: reducedMotion ? t.x : Math.cos(ang) * rad * 0.92,
        y: reducedMotion ? t.y : Math.sin(ang) * rad * 0.92,
        z: reducedMotion ? t.z : (((i * 31) % 100) / 50 - 1) * 0.7,
        vx: reducedMotion ? 0 : -Math.sin(ang) * 0.25,
        vy: reducedMotion ? 0 : Math.cos(ang) * 0.25,
        vz: 0,
        tx: t.x,
        ty: t.y,
        tz: t.z,
        size: t.size,
        tSize: t.size,
        tone: t.tone,
        phase: t.phase,
        stiffness: 14.5 + ((i * 19) % 100) * 0.055,
      };
    });
    curCx = targetAnchor.cx;
    curCy = targetAnchor.cy;
    curScale = targetAnchor.scale;
    curAlpha = targetAnchor.alpha;
    return;
  }

  // Interruptible retargeting: keep live velocity & inject gentle curl-dispersal impulse
  if (withBurst && !reducedMotion) {
    burstEnergy = Math.min(1.0, burstEnergy + 0.85);
  }
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    const t = targets[i];
    if (withBurst && !reducedMotion) {
      // Tangential swirl + outward dispersal puff so morph feels genuinely organic
      const angle = Math.atan2(p.y, p.x) + (p.phase - Math.PI) * 0.45;
      const kick = 0.95 + (i % 9) * 0.11;
      p.vx += Math.cos(angle) * kick;
      p.vy += Math.sin(angle) * kick;
      p.vz += Math.sin(p.phase * 2.3) * 0.75;
    }
    p.tx = t.x;
    p.ty = t.y;
    p.tz = t.z;
    p.tSize = t.size;
    p.tone = t.tone;
    if (reducedMotion) {
      p.x = t.x;
      p.y = t.y;
      p.z = t.z;
      p.size = t.size;
    }
  }
}

function loadRealCatSilhouette() {
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => {
    const sampled = sampleCatFromImage(img, particleCount);
    shapesCache.set("cat-lobby", sampled);
    shapesCache.set("cat-now", sampled);
    if (props.sculpture === "cat-lobby" || props.sculpture === "cat-now") {
      // Morph gently without violent burst from procedural fallback into exact cat silhouette
      applySculptureTargets(props.sculpture, false);
    }
  };
  img.src = "/favicon.png";
}

function resizeCanvas() {
  const canvas = canvasRef.value;
  if (!canvas) return;
  vw = window.innerWidth;
  vh = window.innerHeight;
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(vw * dpr);
  canvas.height = Math.round(vh * dpr);
  canvas.style.width = `${vw}px`;
  canvas.style.height = `${vh}px`;
  targetAnchor = getAnchorConfig(props.sculpture, vw, vh);
}

function onPointerMove(e: PointerEvent) {
  pointerPxX = e.clientX;
  pointerPxY = e.clientY;
  pointerNormX = (e.clientX / Math.max(1, vw)) * 2 - 1;
  pointerNormY = (e.clientY / Math.max(1, vh)) * 2 - 1;
  pointerActive = true;

  if (!hasInteracted) {
    const anchorPxX = curCx * vw;
    const anchorPxY = curCy * vh;
    const radius = Math.min(vw, vh) * curScale * 1.15;
    if (Math.hypot(e.clientX - anchorPxX, e.clientY - anchorPxY) < radius) {
      hasInteracted = true;
      emit("first-interact");
    }
  }
}

function onPointerLeave() {
  pointerActive = false;
  pointerNormX = 0;
  pointerNormY = 0;
}

function onWindowClick(e: MouseEvent) {
  // Ignore clicks on interactive buttons/links
  const targetEl = e.target as HTMLElement | null;
  if (targetEl?.closest("button, a, input, textarea")) return;

  const isCatMode = props.sculpture === "cat-lobby" || props.sculpture === "cat-now";
  if (!isCatMode) return;

  const anchorPxX = curCx * vw;
  const anchorPxY = curCy * vh;
  const hitR = Math.min(vw, vh) * curScale * 1.1;
  if (Math.hypot(e.clientX - anchorPxX, e.clientY - anchorPxY) <= hitR) {
    ripples.push({ x: e.clientX, y: e.clientY, age: 0, maxAge: 0.72, strength: 1.0 });
    if (!hasInteracted) {
      hasInteracted = true;
      emit("first-interact");
    }
    emit("cat-tap", { x: e.clientX, y: e.clientY });
  }
}

let lastFrameMs = 0;

function renderFrame(nowMs: number) {
  const canvas = canvasRef.value;
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const rawDt = lastFrameMs ? (nowMs - lastFrameMs) / 1000 : 0.016;
  const dt = Math.min(0.036, Math.max(0.004, rawDt));
  lastFrameMs = nowMs;
  const tSec = nowMs * 0.001;

  // Smoothly interpolate anchor center, scale, and master alpha (interruptible!)
  const anchorLerp = reducedMotion ? 1 : 1 - Math.exp(-5.4 * dt);
  curCx += (targetAnchor.cx - curCx) * anchorLerp;
  curCy += (targetAnchor.cy - curCy) * anchorLerp;
  curScale += (targetAnchor.scale - curScale) * anchorLerp;
  curAlpha += (targetAnchor.alpha - curAlpha) * anchorLerp;

  // Decay burst energy
  burstEnergy *= Math.exp(-4.2 * dt);

  // Advance active ripples
  for (let i = ripples.length - 1; i >= 0; i--) {
    ripples[i].age += dt;
    if (ripples[i].age >= ripples[i].maxAge) ripples.splice(i, 1);
  }

  // Smooth 3D rotation: subtle mouse parallax + auto-spin for 3D geometric works
  if (targetAnchor.spinSpeed > 0 && !reducedMotion) {
    autoSpinAngle += targetAnchor.spinSpeed * dt;
  } else {
    // Gently unwind back toward front-facing when returning to the black cat!
    const normSpin = ((autoSpinAngle % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2) - Math.PI;
    autoSpinAngle = normSpin * Math.exp(-3.8 * dt);
  }

  const desiredRotY = autoSpinAngle + pointerNormX * targetAnchor.tiltStrength;
  const desiredRotX = -pointerNormY * targetAnchor.tiltStrength * 0.72;
  const rotLerp = reducedMotion ? 1 : 1 - Math.exp(-6.0 * dt);
  rotY += (desiredRotY - rotY) * rotLerp;
  rotX += (desiredRotX - rotX) * rotLerp;

  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);
  const cosX = Math.cos(rotX);
  const sinX = Math.sin(rotX);

  const centerPxX = curCx * vw;
  const centerPxY = curCy * vh;
  const unitPx = Math.min(vw, vh) * curScale;
  const invUnitPx = 1 / Math.max(40, unitPx);
  const ptrLocalX = (pointerPxX - centerPxX) * invUnitPx;
  const ptrLocalY = (pointerPxY - centerPxY) * invUnitPx;
  const interactR = 0.42; // in normalized sculpture units

  // Subtle Lobby hover anticipation behavior (before user even clicks!)
  const preview = props.sculpture === "cat-lobby" ? props.hoverPreview : null;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, vw, vh);

  const damping = Math.exp(-7.8 * dt);
  const driftMode = targetAnchor.driftMode;
  const fov = 3.2;

  // Bucket particles by tone so we minimize ctx.fillStyle state switches
  const inkDraw: number[] = [];
  const softDraw: number[] = [];
  const accentDraw: number[] = [];

  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];

    if (!reducedMotion) {
      let goalX = p.tx;
      let goalY = p.ty;
      let goalZ = p.tz;

      // Subtle living micro-motion matched to the current mode
      if (driftMode === "sculpture") {
        const breathe = Math.sin(tSec * 1.45 + p.phase) * 0.012;
        goalX += Math.cos(p.phase) * breathe;
        goalY += Math.sin(tSec * 1.15 + p.phase * 1.3) * 0.014;

        // Lobby hover anticipation: the whole sculpture subtly previews intent
        if (preview === "works" && p.tone === "accent") {
          const ang = Math.atan2(goalY, goalX) + tSec * 0.9;
          const r = Math.hypot(goalX, goalY) * 1.12;
          goalX = Math.cos(ang) * r;
          goalY = Math.sin(ang) * r;
        } else if (preview === "ramblings") {
          goalX += Math.sin(tSec * 2.2 + p.phase) * 0.045 + 0.03;
        } else if (preview === "essays") {
          goalX *= 0.92;
          goalY *= 1.04;
        } else if (preview === "now") {
          goalX *= 0.96;
          goalY *= 0.96;
        }
      } else if (driftMode === "mist") {
        // Serene upward ink-dust buoyancy
        const driftY = ((tSec * 0.09 + p.phase * 0.4) % 2.5) - 1.25;
        goalY = ((p.ty + driftY + 1.25) % 2.5) - 1.25;
        goalX = p.tx + Math.sin(tSec * 0.55 + p.phase) * 0.08;
      } else if (driftMode === "spine") {
        goalX = p.tx + Math.sin(tSec * 0.9 + p.ty * 3.0) * 0.035;
      } else if (driftMode === "veil") {
        goalX = p.tx + Math.cos(tSec * 0.4 + p.phase) * 0.04;
        goalY = p.ty + Math.sin(tSec * 0.35 + p.phase) * 0.04;
      }

      // Curl-like swirl while burstEnergy is high during transition
      if (burstEnergy > 0.02) {
        const curlX = Math.sin(p.y * 3.6 + tSec * 3.2 + p.phase) * burstEnergy * 0.72;
        const curlY = Math.cos(p.x * 3.6 - tSec * 2.8 + p.phase) * burstEnergy * 0.72;
        p.vx += curlX * dt;
        p.vy += curlY * dt;
      }

      // Spring attraction toward target
      const ax = (goalX - p.x) * p.stiffness;
      const ay = (goalY - p.y) * p.stiffness;
      const az = (goalZ - p.z) * p.stiffness;

      p.vx = (p.vx + ax * dt) * damping;
      p.vy = (p.vy + ay * dt) * damping;
      p.vz = (p.vz + az * dt) * damping;

      // Smooth cursor breeze repulsion (like brushing fine pigment in air)
      if (pointerActive && curAlpha > 0.2) {
        // Transform particle to view space approx for pointer distance
        const rx = p.x * cosY + p.z * sinY;
        const ry = p.y;
        const dx = rx - ptrLocalX;
        const dy = ry - ptrLocalY;
        const distSq = dx * dx + dy * dy;
        if (distSq < interactR * interactR && distSq > 0.0001) {
          const dist = Math.sqrt(distSq);
          const force = (1 - dist / interactR);
          const f2 = force * force * 9.5;
          // Radial push + subtle tangential swirl
          const nx = dx / dist;
          const ny = dy / dist;
          p.vx += (nx * f2 - ny * f2 * 0.28) * dt;
          p.vy += (ny * f2 + nx * f2 * 0.28) * dt;
          p.vz += force * 1.4 * dt;
        }
      }

      // Active click ripples (cat tap or rambling resonance)
      for (let r = 0; r < ripples.length; r++) {
        const rip = ripples[r];
        const progress = rip.age / rip.maxAge;
        const ripLocalX = (rip.x - centerPxX) * invUnitPx;
        const ripLocalY = (rip.y - centerPxY) * invUnitPx;
        const dx = p.x - ripLocalX;
        const dy = p.y - ripLocalY;
        const dist = Math.hypot(dx, dy);
        const waveRadius = progress * 1.9;
        const band = Math.exp(-Math.pow((dist - waveRadius) * 4.2, 2));
        if (band > 0.04 && dist > 0.001) {
          const push = band * (1 - progress) * 14 * rip.strength;
          p.vx += (dx / dist) * push * dt;
          p.vy += (dy / dist) * push * dt;
        }
      }

      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.size += (p.tSize - p.size) * Math.min(1, dt * 7);
    }

    // 3D rotation & perspective projection
    const x1 = p.x * cosY + p.z * sinY;
    const z1 = -p.x * sinY + p.z * cosY;
    const y2 = p.y * cosX - z1 * sinX;
    const z2 = p.y * sinX + z1 * cosX;

    const persp = fov / (fov - z2 * 0.85);
    const sx = centerPxX + x1 * unitPx * persp;
    const sy = centerPxY + y2 * unitPx * persp;

    // Cull far off-screen particles
    if (sx < -24 || sx > vw + 24 || sy < -24 || sy > vh + 24) continue;

    const depthShade = Math.max(0.38, Math.min(1.0, 0.76 + z2 * 0.4));
    const drawSize = Math.max(0.85, p.size * persp * (vw < 600 ? 0.85 : 1));
    // Keep top floating navigation zone pristine during mist/spine modes
    const topNavMask =
      driftMode === "mist" || driftMode === "spine"
        ? Math.max(0, Math.min(1, (sy - 82) / 68))
        : 1;
    const drawAlpha = curAlpha * topNavMask * depthShade * (p.tone === "soft" ? 0.72 : 0.98);
    if (drawAlpha <= 0.015) continue;

    if (p.tone === "accent") {
      accentDraw.push(sx, sy, drawSize, drawAlpha);
    } else if (p.tone === "soft") {
      softDraw.push(sx, sy, drawSize, drawAlpha);
    } else {
      inkDraw.push(sx, sy, drawSize, drawAlpha);
    }
  }

  // Fast batched crisp dot rendering (zero blurry glow — pure archival ink precision)
  const drawBucket = (arr: number[], color: string, diamond: boolean) => {
    ctx.fillStyle = color;
    for (let i = 0; i < arr.length; i += 4) {
      const sx = arr[i];
      const sy = arr[i + 1];
      const r = arr[i + 2];
      const a = arr[i + 3];
      ctx.globalAlpha = a;
      if (diamond) {
        ctx.beginPath();
        ctx.moveTo(sx, sy - r * 1.15);
        ctx.lineTo(sx + r * 1.15, sy);
        ctx.lineTo(sx, sy + r * 1.15);
        ctx.lineTo(sx - r * 1.15, sy);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  };

  drawBucket(softDraw, palette.soft, false);
  drawBucket(inkDraw, palette.ink, false);
  drawBucket(accentDraw, palette.accent, true);
  ctx.globalAlpha = 1;

  if (!reducedMotion) {
    rafId = window.requestAnimationFrame(renderFrame);
  }
}

watch(
  () => props.sculpture,
  (next, prev) => {
    const isTinyShift =
      (prev === "essays-list" && next === "essays-read") ||
      (prev === "essays-read" && next === "essays-list");
    applySculptureTargets(next, !isTinyShift);
    if (reducedMotion) renderFrame(performance.now());
  },
);

watch(
  () => props.theme,
  () => {
    window.requestAnimationFrame(() => {
      syncPaletteFromCss();
      if (reducedMotion) renderFrame(performance.now());
    });
  },
);

watch(
  () => props.pulseSignal,
  (sig) => {
    if (!sig || reducedMotion) return;
    ripples.push({ x: sig.x, y: sig.y, age: 0, maxAge: 0.65, strength: 0.85 });
  },
);

onMounted(() => {
  reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  vw = window.innerWidth;
  vh = window.innerHeight;
  particleCount = vw < 720 ? 1150 : 2250;

  resizeCanvas();
  syncPaletteFromCss();
  applySculptureTargets(props.sculpture, false);
  loadRealCatSilhouette();

  window.addEventListener("resize", resizeCanvas);
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("pointerleave", onPointerLeave);
  window.addEventListener("click", onWindowClick);

  rafId = window.requestAnimationFrame(renderFrame);
});

onBeforeUnmount(() => {
  window.cancelAnimationFrame(rafId);
  window.removeEventListener("resize", resizeCanvas);
  window.removeEventListener("pointermove", onPointerMove);
  window.removeEventListener("pointerleave", onPointerLeave);
  window.removeEventListener("click", onWindowClick);
});
</script>

<template>
  <canvas ref="canvasRef" class="particle-field" aria-hidden="true" />
</template>

<style scoped>
.particle-field {
  position: fixed;
  inset: 0;
  z-index: 2;
  pointer-events: none;
}
</style>
