/**
 * Pure parametric 3D manifold generators for by107's Silky Stippled Particle Engine.
 * Unlike scattered dot clouds, points are ordered along smooth 3D parametric ribbons
 * (STRANDS x STEPS = 4,032 fine micro-grains) so perspective folds naturally create
 * luminous architectural caustic ridges, and transitions weave seamlessly like silk.
 */

export type SilkMode =
  | "home"
  | "work-partita"
  | "work-iki"
  | "work-site"
  | "work-detail"
  | "ramblings"
  | "essays-list"
  | "essays-read"
  | "now"
  | "easter-cat";

export const STRANDS = 42;
export const STEPS = 96;
export const TOTAL_GRAINS = STRANDS * STEPS; // 4,032 fine micro-grains

export interface GrainMeta {
  /** Normalized strand index u in [0, 1] */
  u: number;
  /** Normalized step along strand v in [0, 1] */
  v: number;
  /** Fine per-grain stipple jitter in [-1, 1] */
  jx: number;
  jy: number;
  jz: number;
  /** 0 = deep ink, 1 = slate midtone, 2 = cobalt highlight */
  tone: 0 | 1 | 2;
  size: number;
  phase: number;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createGrainMetadata(): GrainMeta[] {
  const rand = mulberry32(10709);
  const meta: GrainMeta[] = new Array(TOTAL_GRAINS);
  let idx = 0;
  for (let s = 0; s < STRANDS; s++) {
    const u = s / (STRANDS - 1);
    const isRidgeStrand = s % 6 === 0;
    for (let k = 0; k < STEPS; k++) {
      const v = k / (STEPS - 1);
      const r = rand();
      let tone: 0 | 1 | 2 = 1;
      if (isRidgeStrand && r < 0.24) tone = 2; // subtle cobalt gleam along fold ridges
      else if (r < 0.44) tone = 0;
      else tone = 1;

      meta[idx++] = {
        u,
        v,
        jx: (rand() - 0.5) * 2,
        jy: (rand() - 0.5) * 2,
        jz: (rand() - 0.5) * 2,
        tone,
        size: tone === 2 ? 1.55 : tone === 0 ? 1.05 + rand() * 0.45 : 0.85 + rand() * 0.45,
        phase: rand() * Math.PI * 2,
      };
    }
  }
  return meta;
}

export interface SignaturePoint {
  x: number;
  y: number;
  z: number;
  accent: boolean;
  core: boolean;
}

let cachedSignaturePoints: SignaturePoint[] | null = null;

/**
 * Sample the user's hand-drawn `by107 (>w<)` signature doodle (`/assets/by107-sig.png`)
 * into TOTAL_GRAINS (4,032) super-crisp stroke points, sorted left-to-right to match
 * the silk strands so the wave sweeps smoothly into the exact hand-drawn signature.
 */
export function loadEasterSignature(onReady?: () => void): void {
  if (typeof window === "undefined" || cachedSignaturePoints) return;
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => {
    const res = 264; // 2x supersampling of 132x132 source for ultra-smooth strokes
    const canvas = document.createElement("canvas");
    canvas.width = res;
    canvas.height = res;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, res, res);
    ctx.drawImage(img, 0, 0, res, res);
    const { data } = ctx.getImageData(0, 0, res, res);

    const rawPts: Array<{ x: number; y: number; lum: number; face: boolean }> = [];
    let minX = res;
    let maxX = 0;
    let minY = res;
    let maxY = 0;

    for (let y = 0; y < res; y++) {
      for (let x = 0; x < res; x++) {
        const idx = (y * res + x) * 4;
        const lum = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
        if (lum >= 158) continue;

        const u = x / res;
        const v = y / res;
        // Inner `>w<` face expression region inside the cat-head loop
        const isRightEye = u >= 0.445 && u <= 0.568 && v >= 0.485 && v <= 0.62;
        const isLeftEye = u >= 0.326 && u <= 0.435 && v >= 0.5 && v <= 0.625;
        const isMouth = u >= 0.328 && u <= 0.495 && v >= 0.63 && v <= 0.745;
        const isFace = isRightEye || isLeftEye || isMouth;

        rawPts.push({ x, y, lum, face: isFace });
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }

    if (rawPts.length < 100) return;

    const rand = mulberry32(10777);
    // Deterministic Fisher-Yates shuffle to sample evenly across every stroke
    for (let i = rawPts.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      const tmp = rawPts[i];
      rawPts[i] = rawPts[j];
      rawPts[j] = tmp;
    }

    const cx = (minX + maxX) * 0.5;
    const cy = (minY + maxY) * 0.5;
    const halfSpan = Math.max(maxX - minX, maxY - minY) * 0.52;

    // Pick TOTAL_GRAINS points with subtle sub-pixel jitter so strokes look silky, never pixelated
    const sampled: SignaturePoint[] = new Array(TOTAL_GRAINS);
    for (let i = 0; i < TOTAL_GRAINS; i++) {
      const p = rawPts[i % rawPts.length];
      const nx = ((p.x - cx) / halfSpan) * 0.96 + (rand() - 0.5) * 0.008;
      const ny = ((p.y - cy) / halfSpan) * 0.96 + (rand() - 0.5) * 0.008;
      const nz = Math.sin(nx * 2.4) * 0.1 + (rand() - 0.5) * 0.05;
      sampled[i] = {
        x: nx,
        y: ny,
        z: nz,
        accent: p.face && p.lum < 115,
        core: p.lum < 85,
      };
    }

    // Sort left-to-right so particles stream coherently from the horizontal silk wave
    sampled.sort((a, b) => {
      const bx = Math.round(a.x * 28) - Math.round(b.x * 28);
      if (bx !== 0) return bx;
      return a.y - b.y;
    });

    cachedSignaturePoints = sampled;
    onReady?.();
  };
  img.src = "/assets/by107-sig.png";
}

/**
 * Evaluate minimalist fallback contour only if image hasn't finished decoding yet.
 */
interface Pt2 {
  x: number;
  y: number;
}

function cubicBezier(p0: Pt2, p1: Pt2, p2: Pt2, p3: Pt2, t: number): Pt2 {
  const mt = 1 - t;
  const mt2 = mt * mt;
  const t2 = t * t;
  return {
    x: mt2 * mt * p0.x + 3 * mt2 * t * p1.x + 3 * mt * t2 * p2.x + t2 * t * p3.x,
    y: mt2 * mt * p0.y + 3 * mt2 * t * p1.y + 3 * mt * t2 * p2.y + t2 * t * p3.y,
  };
}

// Continuous artistic single-line sitting cat profile in normalized [-1, 1]
const CAT_SEGMENTS: Array<[Pt2, Pt2, Pt2, Pt2]> = [
  // Smooth left cheek -> left ear tip
  [{ x: -0.56, y: 0.04 }, { x: -0.62, y: -0.16 }, { x: -0.54, y: -0.44 }, { x: -0.42, y: -0.64 }],
  // Left ear tip -> crown dip
  [{ x: -0.42, y: -0.64 }, { x: -0.32, y: -0.48 }, { x: -0.24, y: -0.43 }, { x: -0.16, y: -0.43 }],
  // Crown dip -> right ear tip
  [{ x: -0.16, y: -0.43 }, { x: -0.06, y: -0.43 }, { x: 0.02, y: -0.52 }, { x: 0.1, y: -0.64 }],
  // Right ear tip -> graceful arched back
  [{ x: 0.1, y: -0.64 }, { x: 0.22, y: -0.4 }, { x: 0.35, y: -0.2 }, { x: 0.44, y: 0.08 }],
  // Back -> haunch -> base
  [{ x: 0.44, y: 0.08 }, { x: 0.54, y: 0.32 }, { x: 0.5, y: 0.54 }, { x: 0.28, y: 0.58 }],
  // Base horizontal ground line to front paws
  [{ x: 0.28, y: 0.58 }, { x: 0.02, y: 0.58 }, { x: -0.32, y: 0.58 }, { x: -0.48, y: 0.54 }],
  // Smooth front chest rising seamlessly into left cheek
  [{ x: -0.48, y: 0.54 }, { x: -0.6, y: 0.44 }, { x: -0.6, y: 0.24 }, { x: -0.56, y: 0.04 }],
  // Tail curving gracefully up on the right
  [{ x: 0.42, y: 0.54 }, { x: 0.72, y: 0.52 }, { x: 0.86, y: 0.16 }, { x: 0.74, y: -0.12 }],
  // Tail curl tip
  [{ x: 0.74, y: -0.12 }, { x: 0.68, y: -0.26 }, { x: 0.56, y: -0.22 }, { x: 0.6, y: -0.08 }],
];

function sampleCatCurve(t01: number): Pt2 {
  const scaled = Math.max(0, Math.min(0.9999, t01)) * CAT_SEGMENTS.length;
  const segIdx = Math.floor(scaled);
  const localT = scaled - segIdx;
  const [p0, p1, p2, p3] = CAT_SEGMENTS[segIdx];
  return cubicBezier(p0, p1, p2, p3, localT);
}

/**
 * Compute target (x, y, z) in normalized stage coordinates (roughly x in [-1.5, 1.5], y in [-1, 1])
 * for grain index `i` at time `t`.
 */
export function evaluateManifoldTarget(
  mode: SilkMode,
  m: GrainMeta,
  index: number,
  t: number,
  out: { x: number; y: number; z: number; alphaBoost: number; forceAccent: boolean; forceDeep: boolean },
): void {
  const u = m.u; // 0..1 across strands
  const v = m.v; // 0..1 along strand
  const su = u * 2 - 1; // -1..1
  const sv = v * 2 - 1; // -1..1

  out.alphaBoost = 1;
  out.forceAccent = false;
  out.forceDeep = false;

  if (mode === "home") {
    // Sweeping full-gallery 3D folded architectural silk wave (inspired by fine-art stippled light)
    const angle = sv * Math.PI * 1.15;
    const waveA = Math.sin(angle * 1.15 + t * 0.42 + su * 1.9);
    const waveB = Math.cos(angle * 0.72 - t * 0.28 + su * 2.6);
    const ribbonWidth = 0.68 + 0.22 * Math.sin(angle + t * 0.25);

    const x = sv * 1.48 + su * 0.24 * Math.sin(angle * 0.8 + t * 0.22) + m.jx * 0.022;
    const y =
      su * ribbonWidth * 0.44 +
      waveA * 0.22 +
      waveB * 0.14 -
      sv * 0.18 +
      m.jy * 0.022;
    const z = Math.cos(angle * 1.1 + su * 2.4 + t * 0.35) * 0.56 + m.jz * 0.024;

    // Gentle caustic brightening near the silky central fold
    const fold = Math.exp(-su * su * 1.9);
    out.x = x;
    out.y = y;
    out.z = z;
    out.alphaBoost = 0.48 + fold * 0.72;
    return;
  }

  if (mode === "work-partita") {
    // Sweeping sculptural 3D toroidal arc / interlocking companion bands in left-center space
    const theta = v * Math.PI * 2;
    const phi = u * Math.PI * 2;
    const majorR = 0.66;
    const minorR = 0.21 + 0.06 * Math.sin(theta * 3 + t * 0.65);

    // Twisted trefoil-modulated torus (evokes 3 orbiting endpoints around a living core)
    const twist = phi + theta * 1.5 + t * 0.32;
    const r = majorR + minorR * Math.cos(twist);
    const lx = r * Math.cos(theta);
    const ly = r * Math.sin(theta) * 0.86;
    const lz = minorR * Math.sin(twist) + Math.sin(theta * 3 - t * 0.45) * 0.14;

    // Tilt gracefully in 3D space
    const tilt = 0.58;
    const y1 = ly * Math.cos(tilt) - lz * Math.sin(tilt);
    const z1 = ly * Math.sin(tilt) + lz * Math.cos(tilt);

    out.x = lx - 0.34 + m.jx * 0.012;
    out.y = y1 + 0.02 + m.jy * 0.012;
    out.z = z1 + m.jz * 0.014;
    out.alphaBoost = 0.68 + 0.32 * Math.abs(Math.sin(twist));
    return;
  }

  if (mode === "work-iki") {
    // Graceful sculptural 3D Möbius silk ribbon floating in left-center space
    const theta = v * Math.PI * 2 + t * 0.2;
    const halfW = 0.28 * (0.78 + 0.22 * Math.cos(theta * 2));
    const R = 0.64;
    const w = su * halfW;

    const lx = (R + w * Math.cos(theta * 0.5)) * Math.cos(theta) * 1.06;
    const ly = (R + w * Math.cos(theta * 0.5)) * Math.sin(theta) * 0.84;
    const lz = w * Math.sin(theta * 0.5) * 1.45 + Math.sin(theta * 2 + t * 0.4) * 0.18;

    out.x = lx - 0.34 + m.jx * 0.01;
    out.y = ly + 0.02 + m.jy * 0.01;
    out.z = lz + m.jz * 0.012;
    out.alphaBoost = 0.55 + Math.abs(su) * 0.55;
    return;
  }

  if (mode === "work-site") {
    // Three serene floating isometric architectural planes
    const layer = Math.floor(u * 3) % 3; // 0, 1, 2
    const lu = (u * 3 - layer) * 2 - 1; // -1..1 within each plane
    const lv = sv;
    const layerOffset = (layer - 1) * 0.3;

    const px = lv * 0.62;
    const py = lu * 0.44;
    const pz = layerOffset + Math.sin(lv * 2.2 + t * 0.5 + layer) * 0.03;

    // Isometric rotation (Y 38deg, X 32deg)
    const ry = 0.66 + t * 0.12;
    const rx = 0.56;
    const x1 = px * Math.cos(ry) + pz * Math.sin(ry);
    const z1 = -px * Math.sin(ry) + pz * Math.cos(ry);
    const y2 = py * Math.cos(rx) - z1 * Math.sin(rx);
    const z2 = py * Math.sin(rx) + z1 * Math.cos(rx);

    const edge = Math.max(Math.abs(lu), Math.abs(lv)) > 0.88;
    out.x = x1 - 0.32 + m.jx * 0.008;
    out.y = y2 + 0.02 + m.jy * 0.008;
    out.z = z2 + m.jz * 0.008;
    out.alphaBoost = edge ? 1.15 : 0.52;
    return;
  }

  if (mode === "work-detail") {
    // Recede into wide quiet peripheral paper grain so screenshots shine cleanly
    const ang = v * Math.PI * 2 + u * 0.5;
    const rad = 1.25 + u * 0.48;
    out.x = Math.cos(ang) * rad * 1.28;
    out.y = Math.sin(ang) * rad * 0.92;
    out.z = Math.sin(ang * 2 + t * 0.2) * 0.3;
    out.alphaBoost = 0.22;
    return;
  }

  if (mode === "ramblings") {
    // Calm vertical stippled mist veil along the left third, leaving right stream spotless
    const flowY = ((v + t * 0.022 + u * 0.17) % 1) * 2.2 - 1.1;
    const sway = Math.sin(flowY * 2.6 + u * 3.1 + t * 0.38) * 0.18;
    out.x = -0.82 + su * 0.34 + sway + m.jx * 0.03;
    out.y = flowY + m.jy * 0.03;
    out.z = Math.cos(flowY * 2.2 + su * 2.4) * 0.35;
    // Soft bell density inside left veil
    out.alphaBoost = 0.45 + Math.exp(-su * su * 1.8) * 0.42;
    return;
  }

  if (mode === "essays-list" || mode === "essays-read") {
    // Quiet low-horizon stippled mist line along lower-left / edges
    const isReading = mode === "essays-read";
    const wave = Math.sin(sv * 3.2 + t * 0.26 + su * 1.6) * 0.08;
    out.x = sv * 1.55 + m.jx * 0.035;
    out.y = (isReading ? 0.84 : 0.66) + su * (isReading ? 0.16 : 0.28) + wave;
    out.z = Math.cos(sv * 2.4 + su * 2.0) * 0.28;
    out.alphaBoost = isReading ? 0.2 : 0.48;
    return;
  }

  if (mode === "now") {
    // Calm concentric breathing architectural halo in left-center open air
    const ring = 0.26 + u * 0.62;
    const ang = v * Math.PI * 2 + t * (0.08 + (1 - u) * 0.06);
    const pulse = 1 + Math.sin(t * 0.9 - u * 4.2) * 0.035;
    const rx = ring * pulse;
    const lx = Math.cos(ang) * rx;
    const ly = Math.sin(ang) * rx;
    const lz = Math.sin(u * Math.PI * 3 - t * 0.7) * 0.18;

    const tilt = 0.42;
    out.x = lx - 0.36 + m.jx * 0.01;
    out.y = ly * Math.cos(tilt) - lz * Math.sin(tilt) + m.jy * 0.01;
    out.z = ly * Math.sin(tilt) + lz * Math.cos(tilt) + m.jz * 0.012;
    out.alphaBoost = 0.55 + Math.sin(u * Math.PI) * 0.5;
    return;
  }

  // EASTER EGG: User's hand-drawn `by107 (>w<)` signature doodle sampled directly from PNG
  if (cachedSignaturePoints && cachedSignaturePoints.length === TOTAL_GRAINS) {
    const sp = cachedSignaturePoints[index];
    const breathe = Math.sin(t * 1.5 + m.phase) * 0.004;
    out.x = sp.x + breathe;
    out.y = sp.y + Math.cos(t * 1.2 + sp.x * 3.0) * 0.006;
    out.z = sp.z + Math.sin(t * 1.1 + sp.x * 2.5) * 0.05;
    out.alphaBoost = sp.accent ? 1.45 : sp.core ? 1.28 : 0.86;
    out.forceAccent = sp.accent;
    out.forceDeep = sp.core && !sp.accent;
    return;
  }

  // Fallback minimalist contour before image decodes
  const idxRatio = u * 0.999;
  if (idxRatio > 0.96) {
    // Two crisp luminous cobalt eyes + tiny whiskers
    const isLeftEye = v < 0.45;
    const isRightEye = v >= 0.45 && v < 0.9;
    if (isLeftEye || isRightEye) {
      const ex = isLeftEye ? -0.34 : -0.11;
      const ey = -0.16;
      const a = m.phase * 3.1;
      const r = 0.022 * Math.sqrt(Math.abs(m.jx));
      out.x = ex + Math.cos(a) * r;
      out.y = ey + Math.sin(a) * r;
      out.z = 0.28;
      out.alphaBoost = 1.35;
      out.forceAccent = true;
      return;
    }
    // Delicate minimalist nose dot
    out.x = -0.225 + m.jx * 0.011;
    out.y = -0.085 + m.jy * 0.007;
    out.z = 0.28;
    out.alphaBoost = 1.15;
    return;
  }

  const pt = sampleCatCurve(v);
  // Tight layered ribbon thickness along the pure architectural Bezier line
  const spread = (su * 0.024) * (0.65 + 0.35 * Math.sin(v * Math.PI * 5 + t));
  const normalAng = v * Math.PI * 6;
  out.x = pt.x * 0.92 + Math.cos(normalAng) * spread + m.jx * 0.008;
  out.y = pt.y * 0.92 + Math.sin(normalAng) * spread + m.jy * 0.008;
  out.z = Math.sin(v * Math.PI * 2 + t * 0.5) * 0.16 + su * 0.08;
  out.alphaBoost = 0.95 + (1 - Math.abs(su)) * 0.35;
}
