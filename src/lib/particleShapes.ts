/**
 * Pure geometry & silhouette samplers for by107's Particle Coalescence Engine.
 * All target coordinates live in normalized sculpture space:
 *   x, y, z roughly in [-1, 1] (aspect-preserving, mapped to screen anchor by ParticleField).
 * Every shape is sorted by polar angle so transitions sweep in cohesive starling-like streams
 * instead of chaotic center-crossing tangles.
 */

export type ParticleTone = "ink" | "soft" | "accent";

export interface ParticleTarget {
  x: number;
  y: number;
  z: number;
  size: number;
  tone: ParticleTone;
  /** Subtle per-particle phase offset for organic breathing */
  phase: number;
}

export type SculptureKey =
  | "cat-lobby"
  | "cat-now"
  | "work-partita"
  | "work-iki"
  | "work-site"
  | "work-detail"
  | "ramblings"
  | "essays-list"
  | "essays-read";

/** Deterministic PRNG (Mulberry32) so shapes stay crisp & reproducible across sessions */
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

/** Sort targets by polar angle + mild radial bucket so morph streams stay coherent & laminar */
function sortCoherently(targets: ParticleTarget[]): ParticleTarget[] {
  return targets.sort((a, b) => {
    const angA = Math.atan2(a.y, a.x);
    const angB = Math.atan2(b.y, b.x);
    if (Math.abs(angA - angB) > 0.03) return angA - angB;
    const rA = a.x * a.x + a.y * a.y;
    const rB = b.x * b.x + b.y * b.y;
    return rA - rB;
  });
}

/**
 * Sample the real `/favicon.png` little black cat into an edge-weighted 2.5D point sculpture.
 * Distinguishes dark contour/eyes/whiskers/mouth from charcoal body volume and adds a 3D dome bulge
 * plus a delicate 5% mineral-cobalt orbital halo.
 */
export function sampleCatFromImage(img: HTMLImageElement, count: number): ParticleTarget[] {
  const rand = mulberry32(10701);
  const res = 220;
  const canvas = document.createElement("canvas");
  canvas.width = res;
  canvas.height = res;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return buildProceduralCatFallback(count);

  ctx.clearRect(0, 0, res, res);
  ctx.drawImage(img, 0, 0, res, res);
  const { data } = ctx.getImageData(0, 0, res, res);

  const luma = new Float32Array(res * res);
  const mask = new Uint8Array(res * res); // 0 = bg, 1 = body, 2 = contour/feature, 3 = eye/mouth

  let minX = res;
  let maxX = 0;
  let minY = res;
  let maxY = 0;

  for (let y = 0; y < res; y++) {
    for (let x = 0; x < res; x++) {
      const idx = (y * res + x) * 4;
      const a = data[idx + 3];
      if (a < 80) continue;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      luma[y * res + x] = lum;

      // Filter out warm cream card background (~235-245) and faint drop shadow under cat (~175-215)
      if (lum > 152) continue;

      const pIdx = y * res + x;
      if (lum < 44) {
        // Check if inside central face area (eyes & :3 mouth) for crisp emphasis
        const nx = x / res;
        const ny = y / res;
        const isFaceDetail = nx > 0.23 && nx < 0.48 && ny > 0.36 && ny < 0.54;
        mask[pIdx] = isFaceDetail ? 3 : 2;
      } else {
        mask[pIdx] = 1;
      }

      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }

  if (maxX <= minX || maxY <= minY) {
    return buildProceduralCatFallback(count);
  }

  // Also promote silhouette edges (body pixels touching background) to contour
  for (let y = 1; y < res - 1; y++) {
    for (let x = 1; x < res - 1; x++) {
      const pIdx = y * res + x;
      if (mask[pIdx] === 1) {
        if (
          mask[pIdx - 1] === 0 ||
          mask[pIdx + 1] === 0 ||
          mask[pIdx - res] === 0 ||
          mask[pIdx + res] === 0
        ) {
          mask[pIdx] = 2;
        }
      }
    }
  }

  const cx = (minX + maxX) * 0.5;
  const cy = (minY + maxY) * 0.5;
  const span = Math.max(maxX - minX, maxY - minY) * 0.52;

  const facePts: Array<{ x: number; y: number }> = [];
  const contourPts: Array<{ x: number; y: number }> = [];
  const bodyPts: Array<{ x: number; y: number; lum: number }> = [];

  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const m = mask[y * res + x];
      if (m === 3) facePts.push({ x, y });
      else if (m === 2) contourPts.push({ x, y });
      else if (m === 1) bodyPts.push({ x, y, lum: luma[y * res + x] });
    }
  }

  // Deterministic Fisher-Yates shuffle on pools for even spatial sampling
  const shuffle = <T>(arr: T[]) => {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
  };
  shuffle(facePts);
  shuffle(contourPts);
  shuffle(bodyPts);

  const targets: ParticleTarget[] = [];
  const haloCount = Math.floor(count * 0.045);
  const faceBudget = Math.min(facePts.length, Math.floor(count * 0.12));
  const contourBudget = Math.min(contourPts.length, Math.floor(count * 0.44));
  const bodyBudget = Math.max(0, count - haloCount - faceBudget - contourBudget);

  const toNorm = (px: number, py: number) => ({
    nx: (px - cx) / span,
    ny: (py - cy) / span,
  });

  // 1. Razor-sharp eyes & :3 mouth
  for (let i = 0; i < faceBudget; i++) {
    const p = facePts[i];
    const { nx, ny } = toNorm(p.x, p.y);
    const isGlint = i < Math.max(12, Math.floor(faceBudget * 0.12));
    targets.push({
      x: nx + (rand() - 0.5) * 0.003,
      y: ny + (rand() - 0.5) * 0.003,
      z: 0.4 + rand() * 0.05,
      size: isGlint ? 2.25 : 2.15,
      tone: isGlint ? "accent" : "ink",
      phase: rand() * Math.PI * 2,
    });
  }

  // 2. Crisp silhouette, pointy ears, whiskers, and curled tail contour
  for (let i = 0; i < contourBudget; i++) {
    const p = contourPts[i % contourPts.length];
    const { nx, ny } = toNorm(p.x, p.y);
    const radial = Math.min(1, Math.hypot(nx * 0.9, ny * 0.95));
    const zBulge = Math.sqrt(Math.max(0.02, 1 - radial * radial)) * 0.28;
    targets.push({
      x: nx + (rand() - 0.5) * 0.004,
      y: ny + (rand() - 0.5) * 0.004,
      z: zBulge + (rand() - 0.5) * 0.05,
      size: 1.9 + rand() * 0.35,
      tone: "ink",
      phase: rand() * Math.PI * 2,
    });
  }

  // 3. Stratified chubby body volume in soft slate so ink outline & eyes pop in both light & dark modes
  const gridDim = Math.ceil(Math.sqrt(bodyBudget * 1.45));
  const usedCell = new Set<number>();
  const pickedBody: Array<{ x: number; y: number; lum: number }> = [];
  for (let i = 0; i < bodyPts.length && pickedBody.length < bodyBudget; i++) {
    const p = bodyPts[i];
    const gx = Math.floor(((p.x - minX) / Math.max(1, maxX - minX)) * gridDim);
    const gy = Math.floor(((p.y - minY) / Math.max(1, maxY - minY)) * gridDim);
    const key = gy * (gridDim + 1) + gx;
    if (!usedCell.has(key)) {
      usedCell.add(key);
      pickedBody.push(p);
    }
  }
  for (let i = 0; pickedBody.length < bodyBudget && i < bodyPts.length; i++) {
    pickedBody.push(bodyPts[i]);
  }

  for (let i = 0; i < pickedBody.length; i++) {
    const p = pickedBody[i];
    const { nx, ny } = toNorm(p.x, p.y);
    const d2 = nx * nx * 0.72 + ny * ny * 0.85;
    const dome = Math.sqrt(Math.max(0, 1 - Math.min(1, d2))) * 0.4;
    const side = rand() > 0.24 ? 1 : -0.4;
    const isInkAccent = p.lum < 62 && rand() < 0.22;
    targets.push({
      x: nx + (rand() - 0.5) * 0.01,
      y: ny + (rand() - 0.5) * 0.01,
      z: dome * side + (rand() - 0.5) * 0.06,
      size: isInkAccent ? 1.45 : 1.3 + rand() * 0.42,
      tone: isInkAccent ? "ink" : "soft",
      phase: rand() * Math.PI * 2,
    });
  }

  // 4. Delicate 4.5% mineral-cobalt orbital dust motes hugging closely outside silhouette
  for (let i = 0; i < haloCount; i++) {
    const ang = (i / Math.max(1, haloCount)) * Math.PI * 2 + rand() * 0.2;
    const r = 0.94 + rand() * 0.22;
    targets.push({
      x: Math.cos(ang) * r * 1.0,
      y: Math.sin(ang) * r * 0.84,
      z: (rand() - 0.5) * 0.55,
      size: 1.45 + rand() * 0.7,
      tone: rand() < 0.78 ? "accent" : "soft",
      phase: rand() * Math.PI * 2,
    });
  }

  return sortCoherently(targets);
}

/** Instant geometric cat silhouette fallback used for the few ms before favicon.png finishes decoding */
export function buildProceduralCatFallback(count: number): ParticleTarget[] {
  const rand = mulberry32(10702);
  const targets: ParticleTarget[] = [];
  for (let i = 0; i < count; i++) {
    const t = i / count;
    if (t < 0.78) {
      const a = rand() * Math.PI * 2;
      const r = Math.sqrt(rand());
      const x = Math.cos(a) * r * 0.78;
      const y = Math.sin(a) * r * 0.62 + 0.1;
      const z = Math.sqrt(Math.max(0, 1 - r * r)) * 0.4;
      targets.push({
        x,
        y,
        z,
        size: 1.65,
        tone: r > 0.84 ? "ink" : "soft",
        phase: rand() * Math.PI * 2,
      });
    } else if (t < 0.92) {
      // Two triangular ears
      const left = t < 0.85;
      const u = rand();
      const v = rand() * (1 - u);
      const ax = left ? -0.58 : 0.12;
      const bx = left ? -0.35 : 0.36;
      const cx = left ? -0.14 : 0.52;
      const ay = -0.35;
      const by = -0.78;
      const cy = -0.34;
      targets.push({
        x: ax * (1 - u - v) + bx * u + cx * v,
        y: ay * (1 - u - v) + by * u + cy * v,
        z: 0.15 + (rand() - 0.5) * 0.12,
        size: 1.75,
        tone: "ink",
        phase: rand() * Math.PI * 2,
      });
    } else {
      const ang = rand() * Math.PI * 2;
      const r = 0.96 + rand() * 0.24;
      targets.push({
        x: Math.cos(ang) * r,
        y: Math.sin(ang) * r * 0.85,
        z: (rand() - 0.5) * 0.5,
        size: 1.7,
        tone: "accent",
        phase: rand() * Math.PI * 2,
      });
    }
  }
  return sortCoherently(targets);
}

/**
 * WORK 01 · Partita — 3D Gyroscopic Companion Core
 * A Fibonacci neural core orbited by 3 interlocking tilted rings (PC · Phone · Watch)
 * with satellite node clusters. Pure geometric abstraction, zero tactical cosplay.
 */
export function buildPartitaOrbital(count: number): ParticleTarget[] {
  const rand = mulberry32(20101);
  const targets: ParticleTarget[] = [];

  const coreCount = Math.floor(count * 0.28);
  const ringsCount = Math.floor(count * 0.6);
  const satCount = count - coreCount - ringsCount;

  // 1. Crisp compact Fibonacci sphere core (Local Brain)
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < coreCount; i++) {
    const y = 1 - (i / Math.max(1, coreCount - 1)) * 2;
    const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = golden * i;
    const r = 0.28;
    targets.push({
      x: Math.cos(theta) * radiusAtY * r,
      y: y * r,
      z: Math.sin(theta) * radiusAtY * r,
      size: i % 13 === 0 ? 2.1 : 1.5,
      tone: i % 15 === 0 ? "accent" : i % 3 === 0 ? "soft" : "ink",
      phase: rand() * Math.PI * 2,
    });
  }

  // 2. Three razor-crisp interlocking 3D orbital rings (PC, Phone, Watch)
  const rings = [
    { rx: 0.96, ry: 0.96, tiltX: 1.12, tiltZ: 0.32, accentStep: 18, primary: true },
    { rx: 0.76, ry: 0.76, tiltX: -0.82, tiltZ: -0.58, accentStep: 22, primary: true },
    { rx: 0.56, ry: 0.56, tiltX: 0.34, tiltZ: 1.15, accentStep: 24, primary: false },
  ];
  const perRing = Math.floor(ringsCount / rings.length);

  rings.forEach((ring, rIdx) => {
    const n = rIdx === rings.length - 1 ? ringsCount - perRing * 2 : perRing;
    const cosX = Math.cos(ring.tiltX);
    const sinX = Math.sin(ring.tiltX);
    const cosZ = Math.cos(ring.tiltZ);
    const sinZ = Math.sin(ring.tiltZ);

    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const spread = (rand() - 0.5) * 0.013;
      const lx = Math.cos(a) * (ring.rx + spread);
      const ly = Math.sin(a) * (ring.ry + spread);
      const lz = (rand() - 0.5) * 0.012;

      const y1 = ly * cosX - lz * sinX;
      const z1 = ly * sinX + lz * cosX;
      const x2 = lx * cosZ - y1 * sinZ;
      const y2 = lx * sinZ + y1 * cosZ;

      const isAccent = i % ring.accentStep === 0;
      targets.push({
        x: x2,
        y: y2,
        z: z1,
        size: isAccent ? 2.15 : ring.primary ? 1.55 : 1.35,
        tone: isAccent ? "accent" : ring.primary ? "ink" : "soft",
        phase: rand() * Math.PI * 2,
      });
    }
  });

  // 3. Three tight satellite nodes riding directly on the orbital paths
  const satAnchors = rings.map((ring, idx) => {
    const a = idx * 2.1 + 0.4;
    const lx = Math.cos(a) * ring.rx;
    const ly = Math.sin(a) * ring.ry;
    const cosX = Math.cos(ring.tiltX);
    const sinX = Math.sin(ring.tiltX);
    const cosZ = Math.cos(ring.tiltZ);
    const sinZ = Math.sin(ring.tiltZ);
    const y1 = ly * cosX;
    const z1 = ly * sinX;
    return { x: lx * cosZ - y1 * sinZ, y: lx * sinZ + y1 * cosZ, z: z1 };
  });
  for (let i = 0; i < satCount; i++) {
    const anchor = satAnchors[i % satAnchors.length];
    const u = rand() * Math.PI * 2;
    const v = Math.acos(2 * rand() - 1);
    const rad = 0.042 * Math.cbrt(rand());
    targets.push({
      x: anchor.x + Math.sin(v) * Math.cos(u) * rad,
      y: anchor.y + Math.sin(v) * Math.sin(u) * rad,
      z: anchor.z + Math.cos(v) * rad,
      size: 2.15,
      tone: i % 3 === 0 ? "ink" : "accent",
      phase: rand() * Math.PI * 2,
    });
  }

  return sortCoherently(targets);
}

/**
 * WORK 02 · by107.iki — 3D Kinetic Ribbon & Articulated Rig Spine
 * Two graceful sculptural Möbius ribbons with luminous articulation joint nodes.
 */
export function buildIkiRibbon(count: number): ParticleTarget[] {
  const rand = mulberry32(20202);
  const targets: ParticleTarget[] = [];

  const ribbonCount = Math.floor(count * 0.86);
  const jointsCount = count - ribbonCount;

  // Sculptural figure-eight / Möbius ribbon
  for (let i = 0; i < ribbonCount; i++) {
    const u = (i / ribbonCount) * Math.PI * 2;
    const v = ((i * 37) % 100) / 50 - 1; // -1..1 stratified across ribbon width
    const halfW = 0.26 * (0.7 + 0.3 * Math.cos(u * 2));
    const R = 0.68;

    const x = (R + v * halfW * Math.cos(u * 0.5)) * Math.cos(u) * 1.15;
    const y = (R + v * halfW * Math.cos(u * 0.5)) * Math.sin(u) * 0.78 + Math.sin(u * 2) * 0.14;
    const z = v * halfW * Math.sin(u * 0.5) * 1.5 + Math.cos(u * 2) * 0.28;

    const isEdge = Math.abs(v) > 0.82;
    targets.push({
      x,
      y,
      z,
      size: isEdge ? 1.95 : 1.35 + rand() * 0.35,
      tone: isEdge ? (rand() < 0.18 ? "accent" : "ink") : "soft",
      phase: rand() * Math.PI * 2,
    });
  }

  // 7 crisp articulation joint nodes along the central curve
  const numJoints = 7;
  for (let i = 0; i < jointsCount; i++) {
    const jIdx = i % numJoints;
    const u = (jIdx / numJoints) * Math.PI * 2;
    const R = 0.68;
    const jx = R * Math.cos(u) * 1.15;
    const jy = R * Math.sin(u) * 0.78 + Math.sin(u * 2) * 0.14;
    const jz = Math.cos(u * 2) * 0.28;
    const a = rand() * Math.PI * 2;
    const b = Math.acos(2 * rand() - 1);
    const rad = 0.048 * Math.cbrt(rand());
    targets.push({
      x: jx + Math.sin(b) * Math.cos(a) * rad,
      y: jy + Math.sin(b) * Math.sin(a) * rad,
      z: jz + Math.cos(b) * rad,
      size: 2.1,
      tone: "accent",
      phase: rand() * Math.PI * 2,
    });
  }

  return sortCoherently(targets);
}

/**
 * WORK 03 · by107.github.io — 3D Stepped Architectural Planes
 * Three hovering oblique geometric planes & wireframe coordinate lattice.
 */
export function buildSiteArchitecture(count: number): ParticleTarget[] {
  const rand = mulberry32(20303);
  const targets: ParticleTarget[] = [];

  const planes = [
    { z: -0.34, w: 0.92, h: 0.58, ox: -0.14, oy: -0.16, tone: "soft" as ParticleTone },
    { z: 0.0, w: 1.04, h: 0.64, ox: 0.0, oy: 0.0, tone: "ink" as ParticleTone },
    { z: 0.34, w: 0.78, h: 0.48, ox: 0.16, oy: 0.18, tone: "ink" as ParticleTone },
  ];

  const planeBudget = Math.floor(count * 0.76);
  const perPlane = Math.floor(planeBudget / planes.length);

  planes.forEach((pl, pIdx) => {
    const n = pIdx === planes.length - 1 ? planeBudget - perPlane * 2 : perPlane;
    const cols = Math.round(Math.sqrt(n * (pl.w / pl.h)));
    const rows = Math.max(2, Math.ceil(n / cols));

    let added = 0;
    for (let r = 0; r < rows && added < n; r++) {
      for (let c = 0; c < cols && added < n; c++) {
        const u = cols > 1 ? c / (cols - 1) - 0.5 : 0;
        const v = rows > 1 ? r / (rows - 1) - 0.5 : 0;
        const isBorder = r === 0 || r === rows - 1 || c === 0 || c === cols - 1;
        const isCorner = (r === 0 || r === rows - 1) && (c === 0 || c === cols - 1);
        targets.push({
          x: pl.ox + u * pl.w * 1.4,
          y: pl.oy + v * pl.h * 1.4,
          z: pl.z,
          size: isCorner ? 2.5 : isBorder ? 1.85 : 1.25,
          tone: isCorner ? "accent" : isBorder ? "ink" : pl.tone,
          phase: rand() * Math.PI * 2,
        });
        added++;
      }
    }
  });

  // Vertical connecting structural pillars linking the three floating planes
  const pillarCount = count - targets.length;
  const corners = [
    [-0.42, -0.26],
    [0.42, -0.26],
    [-0.42, 0.26],
    [0.42, 0.26],
  ];
  for (let i = 0; i < pillarCount; i++) {
    const [cx, cy] = corners[i % corners.length];
    const t = ((i / pillarCount) % 1) * 2 - 1;
    targets.push({
      x: cx + t * 0.14,
      y: cy + t * 0.16,
      z: t * 0.42,
      size: i % 5 === 0 ? 2.0 : 1.45,
      tone: i % 4 === 0 ? "accent" : "soft",
      phase: rand() * Math.PI * 2,
    });
  }

  return sortCoherently(targets);
}

/**
 * RAMBLINGS — Calm vertical ink-dust stream pinned gently along the right margin,
 * leaving the left/center porcelain reading canvas completely clear.
 */
export function buildRamblingsMist(count: number): ParticleTarget[] {
  const rand = mulberry32(30101);
  const targets: ParticleTarget[] = [];
  for (let i = 0; i < count; i++) {
    // Gaussian-like concentration near x = 0 inside the right-margin anchor
    const spreadX = (rand() + rand() - 1) * 0.72;
    const spreadY = (rand() - 0.5) * 2.5;
    const wave = Math.sin(spreadY * 2.1) * 0.14;
    targets.push({
      x: spreadX + wave,
      y: spreadY,
      z: (rand() - 0.5) * 0.9,
      size: 1.15 + rand() * 0.9,
      tone: rand() < 0.08 ? "accent" : rand() < 0.68 ? "soft" : "ink",
      phase: rand() * Math.PI * 2,
    });
  }
  return sortCoherently(targets);
}

/**
 * ESSAYS — Whisper-quiet slender architectural ink spine along the far right edge.
 */
export function buildEssaySpine(count: number): ParticleTarget[] {
  const rand = mulberry32(40101);
  const targets: ParticleTarget[] = [];
  for (let i = 0; i < count; i++) {
    const t = (i / Math.max(1, count - 1)) * 2 - 1; // -1..1 vertically
    const wave = Math.sin(t * Math.PI * 2.5) * 0.075;
    const thickness = (rand() - 0.5) * 0.08;
    targets.push({
      x: wave + thickness,
      y: t * 1.45,
      z: Math.cos(t * Math.PI * 2.5) * 0.2,
      size: 1.1 + rand() * 0.65,
      tone: rand() < 0.12 ? "accent" : "soft",
      phase: rand() * Math.PI * 2,
    });
  }
  return sortCoherently(targets);
}

/**
 * WORK DETAIL (when viewing project screenshots) — Soft peripheral veil receding
 * cleanly out of the center so images read with 100% clarity.
 */
export function buildWorkDetailVeil(count: number): ParticleTarget[] {
  const rand = mulberry32(50101);
  const targets: ParticleTarget[] = [];
  for (let i = 0; i < count; i++) {
    const ang = (i / count) * Math.PI * 2 + rand() * 0.18;
    const r = 1.28 + rand() * 0.55;
    targets.push({
      x: Math.cos(ang) * r * 1.3,
      y: Math.sin(ang) * r * 0.95,
      z: (rand() - 0.5) * 0.6,
      size: 1.15 + rand() * 0.65,
      tone: rand() < 0.1 ? "accent" : "soft",
      phase: rand() * Math.PI * 2,
    });
  }
  return sortCoherently(targets);
}
