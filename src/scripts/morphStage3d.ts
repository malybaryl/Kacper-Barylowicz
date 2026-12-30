/**
 * Ultra-fast 60 fps 3D Morphing Canvas Stage (Zero external 3D dependencies).
 * Lazily imported ONLY in `data-motion="full"` + `data-contrast!="high"`.
 *
 * Batched 4-draw-call wireframe architecture (< 0.3 ms/frame):
 * - 80 crisp architectural vertices (10 x 8 unified topology across all 5 forms)
 * - Capped DPR (<= 1.25) and buffer width (<= 1440px) for smooth 4K/5K rendering
 * - Zero per-frame radial gradients, depth-sorted quads, or rgba() string allocations
 *
 * 5 Scroll-Morphed Forms:
 *   0. Hero (01):              Faceted 3D icosahedron crystal
 *   1. About (02):             Open architectural 3D torus ring
 *   2. Skills & Exp (03-04):   3D double-helix / CI/CD data lattice
 *   3. Projects & Evo (05-06): Isometric nested 3D cube matrix
 *   4. Recs & Contact (07-08): Refined orbital precision sphere (+ 8/8 pulse)
 */

export interface MorphStageController {
  setScrollState: (progress: number, velocity: number, allPassed: boolean) => void;
  destroy: () => void;
}

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface ThemeColors {
  backEdge: string;
  frontPrimaryEdge: string;
  secondaryEdge: string;
  vertexDot: string;
  pulseColor: string;
  frontWeaveEdge: string;
  frontWeaveDot: string;
}

const DARK_COLORS: ThemeColors = {
  backEdge: 'rgba(16, 185, 129, 0.24)',
  frontPrimaryEdge: 'rgba(16, 185, 129, 0.84)',
  secondaryEdge: 'rgba(34, 211, 238, 0.56)',
  vertexDot: 'rgba(52, 211, 153, 0.9)',
  pulseColor: '#34D399',
  frontWeaveEdge: '#34D399',
  frontWeaveDot: '#6EE7B7',
};

const LIGHT_COLORS: ThemeColors = {
  backEdge: 'rgba(37, 99, 235, 0.22)',
  frontPrimaryEdge: 'rgba(37, 99, 235, 0.8)',
  secondaryEdge: 'rgba(99, 102, 241, 0.54)',
  vertexDot: 'rgba(37, 99, 235, 0.86)',
  pulseColor: '#059669',
  frontWeaveEdge: '#2563EB',
  frontWeaveDot: '#3B82F6',
};

const U_COUNT = 10;
const V_COUNT = 8;
const VERTEX_COUNT = U_COUNT * V_COUNT; // 80 unified vertices across all 5 forms
const MAX_BUFFER_WIDTH = 1440;

const PHI = (1 + Math.sqrt(5)) / 2;
const TAU = Math.PI * 2;

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function smoothstep(t: number): number {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
}

function normalize(v: Vec3): Vec3 {
  const len = Math.hypot(v.x, v.y, v.z) || 1;
  return { x: v.x / len, y: v.y / len, z: v.z / len };
}

/**
 * Generates the 20 outward face normals of a regular icosahedron
 * so spherical directions project onto crisp architectural facets.
 */
function buildIcosahedronFaceNormals(): Vec3[] {
  const rawVerts: Vec3[] = [
    { x: -1, y: PHI, z: 0 },
    { x: 1, y: PHI, z: 0 },
    { x: -1, y: -PHI, z: 0 },
    { x: 1, y: -PHI, z: 0 },
    { x: 0, y: -1, z: PHI },
    { x: 0, y: 1, z: PHI },
    { x: 0, y: -1, z: -PHI },
    { x: 0, y: 1, z: -PHI },
    { x: PHI, y: 0, z: -1 },
    { x: PHI, y: 0, z: 1 },
    { x: -PHI, y: 0, z: -1 },
    { x: -PHI, y: 0, z: 1 },
  ].map(normalize);

  const faces: [number, number, number][] = [
    [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
    [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
    [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
    [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
  ];

  return faces.map(([a, b, c]) =>
    normalize({
      x: (rawVerts[a].x + rawVerts[b].x + rawVerts[c].x) / 3,
      y: (rawVerts[a].y + rawVerts[b].y + rawVerts[c].y) / 3,
      z: (rawVerts[a].z + rawVerts[b].z + rawVerts[c].z) / 3,
    })
  );
}

/**
 * Form 0 (Hero): Faceted 3D Icosahedron Crystal.
 */
function buildCrystalForm(): Vec3[] {
  const normals = buildIcosahedronFaceNormals();
  const inradius = 0.88;
  const verts: Vec3[] = new Array(VERTEX_COUNT);

  for (let v = 0; v < V_COUNT; v += 1) {
    const lat = ((v + 0.5) / V_COUNT) * Math.PI;
    const sinLat = Math.sin(lat);
    const cosLat = Math.cos(lat);

    for (let u = 0; u < U_COUNT; u += 1) {
      const lon = (u / U_COUNT) * TAU;
      const dir: Vec3 = {
        x: sinLat * Math.cos(lon),
        y: cosLat,
        z: sinLat * Math.sin(lon),
      };

      let maxDot = 0.55;
      for (let f = 0; f < normals.length; f += 1) {
        const n = normals[f];
        const d = dir.x * n.x + dir.y * n.y + dir.z * n.z;
        if (d > maxDot) maxDot = d;
      }

      const r = inradius / maxDot;
      verts[v * U_COUNT + u] = {
        x: dir.x * r,
        y: dir.y * r,
        z: dir.z * r,
      };
    }
  }

  return verts;
}

/**
 * Form 1 (About): Open Architectural 3D Torus Ring.
 */
function buildTorusForm(): Vec3[] {
  const R = 0.9;
  const r = 0.3;
  const verts: Vec3[] = new Array(VERTEX_COUNT);

  for (let v = 0; v < V_COUNT; v += 1) {
    const phi = (v / V_COUNT) * TAU;
    const cosPhi = Math.cos(phi);
    const sinPhi = Math.sin(phi);

    for (let u = 0; u < U_COUNT; u += 1) {
      const theta = (u / U_COUNT) * TAU;
      const ringR = R + r * cosPhi;
      verts[v * U_COUNT + u] = {
        x: ringR * Math.cos(theta),
        y: ringR * Math.sin(theta),
        z: r * sinPhi * 1.15,
      };
    }
  }

  return verts;
}

/**
 * Form 2 (Skills & Experience): 3D Double-Helix / CI/CD Data Lattice.
 */
function buildHelixForm(): Vec3[] {
  const verts: Vec3[] = new Array(VERTEX_COUNT);
  const turns = 1.9;
  const halfV = V_COUNT / 2;

  for (let v = 0; v < V_COUNT; v += 1) {
    const isSecondStrand = v >= halfV;
    const localV = v % halfV;
    const tubeAngle = (localV / halfV) * TAU;
    const strandPhase = isSecondStrand ? Math.PI : 0;
    const tubeRadius = 0.16;
    const helixRadius = 0.62;

    for (let u = 0; u < U_COUNT; u += 1) {
      const t = u / (U_COUNT - 1);
      const y = (t * 2 - 1) * 1.08;
      const angle = t * turns * TAU + strandPhase;

      const cx = Math.cos(angle) * helixRadius;
      const cz = Math.sin(angle) * helixRadius;
      const radialOut = Math.cos(tubeAngle) * tubeRadius;
      const verticalOff = Math.sin(tubeAngle) * tubeRadius;

      verts[v * U_COUNT + u] = {
        x: cx + Math.cos(angle) * radialOut,
        y: y + verticalOff,
        z: cz + Math.sin(angle) * radialOut,
      };
    }
  }

  return verts;
}

/**
 * Form 3 (Projects & Evolution): Isometric Nested 3D Cube Matrix.
 */
function buildCubeMatrixForm(): Vec3[] {
  const verts: Vec3[] = new Array(VERTEX_COUNT);

  for (let v = 0; v < V_COUNT; v += 1) {
    const isInnerCore = v >= 5;
    const halfSize = isInnerCore ? 0.45 : 0.88;
    const localV = isInnerCore ? v - 5 : v;
    const localCount = isInnerCore ? 3 : 5;
    const lat = ((localV + 0.5) / localCount) * Math.PI;
    const sinLat = Math.sin(lat);
    const cosLat = Math.cos(lat);

    for (let u = 0; u < U_COUNT; u += 1) {
      const lon = (u / U_COUNT) * TAU + (isInnerCore ? Math.PI / 4 : 0);
      const dx = sinLat * Math.cos(lon);
      const dy = cosLat;
      const dz = sinLat * Math.sin(lon);

      const infNorm = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) || 1;
      const scale = halfSize / infNorm;

      verts[v * U_COUNT + u] = {
        x: dx * scale,
        y: dy * scale,
        z: dz * scale,
      };
    }
  }

  return verts;
}

/**
 * Form 4 (Recommendations & Contact): Refined Orbital Precision Sphere with Dual Halo Rings.
 */
function buildOrbitalSphereForm(): Vec3[] {
  const verts: Vec3[] = new Array(VERTEX_COUNT);

  for (let v = 0; v < V_COUNT; v += 1) {
    const isHalo = v === 0 || v === V_COUNT - 1;
    for (let u = 0; u < U_COUNT; u += 1) {
      const lon = (u / U_COUNT) * TAU;
      if (isHalo) {
        const ringR = v === 0 ? 1.18 : 1.04;
        const tilt = v === 0 ? 0.44 : -0.52;
        const rx = Math.cos(lon) * ringR;
        const rz = Math.sin(lon) * ringR;
        verts[v * U_COUNT + u] = {
          x: rx,
          y: rz * Math.sin(tilt),
          z: rz * Math.cos(tilt),
        };
      } else {
        const innerV = (v - 1 + 0.5) / (V_COUNT - 2);
        const lat = innerV * Math.PI;
        const r = 0.8;
        verts[v * U_COUNT + u] = {
          x: r * Math.sin(lat) * Math.cos(lon),
          y: r * Math.cos(lat),
          z: r * Math.sin(lat) * Math.sin(lon),
        };
      }
    }
  }

  return verts;
}

/**
 * Fixed structural edges shared by all 5 forms (zero popping during morphs).
 * Packed into flat typed arrays for cache-friendly, zero-GC batch rendering.
 */
function buildEdgeTopology(): {
  edgeA: Uint8Array;
  edgeB: Uint8Array;
  edgeGroup: Uint8Array; // 0 = primary, 1 = secondary accent
  edgeCount: number;
} {
  const aList: number[] = [];
  const bList: number[] = [];
  const gList: number[] = [];

  for (let v = 0; v < V_COUNT; v += 1) {
    for (let u = 0; u < U_COUNT; u += 1) {
      const curr = v * U_COUNT + u;
      const nextU = v * U_COUNT + ((u + 1) % U_COUNT);

      // Ring / horizontal structural edge
      aList.push(curr);
      bList.push(nextU);
      gList.push(v % 2 === 0 ? 0 : 1);

      // Meridian edge on alternating columns for clean architectural lines
      if (v < V_COUNT - 1 && u % 2 === 0) {
        const nextV = (v + 1) * U_COUNT + u;
        aList.push(curr);
        bList.push(nextV);
        gList.push(1);
      }
    }
  }

  return {
    edgeA: Uint8Array.from(aList),
    edgeB: Uint8Array.from(bList),
    edgeGroup: Uint8Array.from(gList),
    edgeCount: aList.length,
  };
}

function readThemeColors(): ThemeColors {
  return document.documentElement.dataset.theme === 'light' ? LIGHT_COLORS : DARK_COLORS;
}

export function initMorphStage3D(
  backCanvas: HTMLCanvasElement,
  frontCanvas?: HTMLCanvasElement | null
): MorphStageController {
  const ctx = backCanvas.getContext('2d', { alpha: true });
  if (!ctx) {
    return {
      setScrollState: () => {},
      destroy: () => {},
    };
  }
  const frontCtx = frontCanvas ? frontCanvas.getContext('2d', { alpha: true }) : null;

  const forms: Vec3[][] = [
    buildCrystalForm(),
    buildTorusForm(),
    buildHelixForm(),
    buildCubeMatrixForm(),
    buildOrbitalSphereForm(),
  ];
  const { edgeA, edgeB, edgeGroup, edgeCount } = buildEdgeTopology();

  // Pre-allocated projection buffers (zero per-frame allocations)
  const projX = new Float32Array(VERTEX_COUNT);
  const projY = new Float32Array(VERTEX_COUNT);
  const projZ = new Float32Array(VERTEX_COUNT);

  let width = 0;
  let height = 0;
  let destroyed = false;
  let rafId = 0;
  let lastTime = performance.now();

  let colors = readThemeColors();
  let targetProgress = 0;
  let smoothProgress = 0;
  let scrollVelocity = 0;
  let targetPointerX = 0;
  let targetPointerY = 0;
  let smoothPointerX = 0;
  let smoothPointerY = 0;
  let idleAngleY = 0;
  let hasPulsed = false;
  let pulsePhase = 0;

  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function resize(): void {
    width = Math.max(1, window.innerWidth);
    height = Math.max(1, window.innerHeight);
    const cappedDpr = Math.min(window.devicePixelRatio || 1, 1.25);
    const widthScaleCap = MAX_BUFFER_WIDTH / width;
    const renderScale = Math.min(cappedDpr, widthScaleCap);
    const bufW = Math.max(1, Math.floor(width * renderScale));
    const bufH = Math.max(1, Math.floor(height * renderScale));

    backCanvas.width = bufW;
    backCanvas.height = bufH;
    ctx!.setTransform(renderScale, 0, 0, renderScale, 0, 0);

    if (frontCanvas && frontCtx) {
      frontCanvas.width = bufW;
      frontCanvas.height = bufH;
      frontCtx.setTransform(renderScale, 0, 0, renderScale, 0, 0);
    }
  }

  function onThemeChange(): void {
    colors = readThemeColors();
  }

  function onPointerMove(event: PointerEvent): void {
    targetPointerX = (event.clientX / width - 0.5) * 2;
    targetPointerY = (event.clientY / height - 0.5) * 2;
  }

  function onPointerLeave(): void {
    targetPointerX = 0;
    targetPointerY = 0;
  }

  function onVisibilityChange(): void {
    if (destroyed) return;
    if (document.hidden) {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    } else if (!rafId) {
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(render);
    }
  }

  function render(now: number): void {
    if (destroyed) return;
    rafId = window.requestAnimationFrame(render);

    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;

    // Smooth interpolation toward scroll progress & pointer parallax
    const lerpFactor = 1 - Math.exp(-7.5 * dt);
    smoothProgress += (targetProgress - smoothProgress) * lerpFactor;
    scrollVelocity *= Math.exp(-5.0 * dt);
    smoothPointerX += (targetPointerX - smoothPointerX) * (1 - Math.exp(-5.5 * dt));
    smoothPointerY += (targetPointerY - smoothPointerY) * (1 - Math.exp(-5.5 * dt));

    const speedBoost = 1 + Math.min(3.2, Math.abs(scrollVelocity) * 0.0015);
    idleAngleY += dt * 0.24 * speedBoost;

    if (pulsePhase > 0) {
      pulsePhase += dt * 0.85;
      if (pulsePhase >= 1) {
        pulsePhase = 0;
      }
    }

    // Active morph pair across the 5 architectural forms
    const scaled = clamp(smoothProgress, 0, 1) * (forms.length - 1);
    const idxA = Math.min(forms.length - 1, Math.floor(scaled));
    const idxB = Math.min(forms.length - 1, idxA + 1);
    const localT = smoothstep(scaled - idxA);

    const formA = forms[idxA];
    const formB = forms[idxB];

    const rotY = idleAngleY + smoothProgress * Math.PI * 2.2 + smoothPointerX * 0.34;
    const rotX = 0.28 + Math.sin(smoothProgress * Math.PI * 2) * 0.42 - smoothPointerY * 0.26;
    const rotZ = Math.cos(smoothProgress * Math.PI * 1.5) * 0.16;

    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);
    const cosX = Math.cos(rotX);
    const sinX = Math.sin(rotX);
    const cosZ = Math.cos(rotZ);
    const sinZ = Math.sin(rotZ);

    const isDesktop = width >= 1024;
    const centerX =
      width * 0.5 +
      Math.sin(smoothProgress * Math.PI * 2.5) * (isDesktop ? width * 0.08 : width * 0.03);
    const centerY =
      height * 0.5 +
      Math.cos(smoothProgress * Math.PI * 2) * (isDesktop ? height * 0.035 : height * 0.02);

    const baseRadius = Math.min(width, height) * (isDesktop ? 0.36 : 0.4);
    const fov = 3.8;

    // Project all 80 morphed vertices
    for (let i = 0; i < VERTEX_COUNT; i += 1) {
      const a = formA[i];
      const b = formB[i];
      const mx = a.x + (b.x - a.x) * localT;
      const my = a.y + (b.y - a.y) * localT;
      const mz = a.z + (b.z - a.z) * localT;

      const x1 = mx * cosY + mz * sinY;
      const z1 = -mx * sinY + mz * cosY;

      const y2 = my * cosX - z1 * sinX;
      const z2 = my * sinX + z1 * cosX;

      const x3 = x1 * cosZ - y2 * sinZ;
      const y3 = x1 * sinZ + y2 * cosZ;

      const persp = fov / (fov + z2 + 1.45);
      projX[i] = centerX + x3 * baseRadius * persp;
      projY[i] = centerY + y3 * baseRadius * persp;
      projZ[i] = z2;
    }

    ctx!.clearRect(0, 0, width, height);

    // Draw Call 1: Back edges (avgZ > 0)
    ctx!.beginPath();
    for (let i = 0; i < edgeCount; i += 1) {
      const a = edgeA[i];
      const b = edgeB[i];
      if ((projZ[a] + projZ[b]) * 0.5 > 0) {
        ctx!.moveTo(projX[a], projY[a]);
        ctx!.lineTo(projX[b], projY[b]);
      }
    }
    ctx!.strokeStyle = colors.backEdge;
    ctx!.lineWidth = 1;
    ctx!.stroke();

    // Draw Call 2: Front primary edges (avgZ <= 0, group 0)
    ctx!.beginPath();
    for (let i = 0; i < edgeCount; i += 1) {
      if (edgeGroup[i] !== 0) continue;
      const a = edgeA[i];
      const b = edgeB[i];
      if ((projZ[a] + projZ[b]) * 0.5 <= 0) {
        ctx!.moveTo(projX[a], projY[a]);
        ctx!.lineTo(projX[b], projY[b]);
      }
    }
    ctx!.strokeStyle = colors.frontPrimaryEdge;
    ctx!.lineWidth = 1.5;
    ctx!.stroke();

    // Draw Call 3: Front secondary accent edges (avgZ <= 0, group 1)
    ctx!.beginPath();
    for (let i = 0; i < edgeCount; i += 1) {
      if (edgeGroup[i] !== 1) continue;
      const a = edgeA[i];
      const b = edgeB[i];
      if ((projZ[a] + projZ[b]) * 0.5 <= 0) {
        ctx!.moveTo(projX[a], projY[a]);
        ctx!.lineTo(projX[b], projY[b]);
      }
    }
    ctx!.strokeStyle = colors.secondaryEdge;
    ctx!.lineWidth = 1.1;
    ctx!.stroke();

    // Draw Call 4: Front vertex dots (single batched fill)
    const dotRadius = isDesktop ? 2.1 : 1.8;
    ctx!.beginPath();
    for (let i = 0; i < VERTEX_COUNT; i += 1) {
      if (projZ[i] <= 0.15) {
        const vx = projX[i];
        const vy = projY[i];
        ctx!.moveTo(vx + dotRadius, vy);
        ctx!.arc(vx, vy, dotRadius, 0, TAU);
      }
    }
    ctx!.fillStyle = colors.vertexDot;
    ctx!.fill();

    // Optional Draw Call 5: One-shot completion pulse ring when reaching 8/8 passed
    if (pulsePhase > 0) {
      const ease = 1 - Math.pow(1 - pulsePhase, 3);
      const ringRadius = baseRadius * (0.45 + ease * 1.25);
      const ringAlpha = (1 - pulsePhase) * 0.55;
      ctx!.globalAlpha = ringAlpha;
      ctx!.strokeStyle = colors.pulseColor;
      ctx!.lineWidth = 2.2 * (1 - pulsePhase * 0.5);
      ctx!.beginPath();
      ctx!.arc(centerX, centerY, ringRadius, 0, TAU);
      ctx!.stroke();
      ctx!.globalAlpha = 1;
    }

    // Foreground Weave Layer (+2 batched draw calls using same projected vertices & precomputed hex colors)
    if (frontCtx) {
      frontCtx.clearRect(0, 0, width, height);

      const weaveWave =
        0.25 +
        0.75 *
          Math.pow(
            Math.sin(smoothProgress * Math.PI * 5 + idleAngleY * 0.5) * 0.5 + 0.5,
            1.4
          );

      // Front Draw Call 1: Nearest connecting edges (avgZ < -0.36)
      frontCtx.beginPath();
      let hasFrontEdges = false;
      for (let i = 0; i < edgeCount; i += 1) {
        const a = edgeA[i];
        const b = edgeB[i];
        if ((projZ[a] + projZ[b]) * 0.5 < -0.36) {
          frontCtx.moveTo(projX[a], projY[a]);
          frontCtx.lineTo(projX[b], projY[b]);
          hasFrontEdges = true;
        }
      }
      if (hasFrontEdges) {
        frontCtx.globalAlpha = 0.34 * weaveWave;
        frontCtx.strokeStyle = colors.frontWeaveEdge;
        frontCtx.lineWidth = isDesktop ? 1.55 : 1.25;
        frontCtx.stroke();
      }

      // Front Draw Call 2: Nearest vertex dots (projZ < -0.40)
      const frontDotRadius = isDesktop ? 2.4 : 2.0;
      frontCtx.beginPath();
      let hasFrontDots = false;
      for (let i = 0; i < VERTEX_COUNT; i += 1) {
        if (projZ[i] < -0.4) {
          const vx = projX[i];
          const vy = projY[i];
          frontCtx.moveTo(vx + frontDotRadius, vy);
          frontCtx.arc(vx, vy, frontDotRadius, 0, TAU);
          hasFrontDots = true;
        }
      }
      if (hasFrontDots) {
        frontCtx.globalAlpha = 0.52 * weaveWave;
        frontCtx.fillStyle = colors.frontWeaveDot;
        frontCtx.fill();
      }
      frontCtx.globalAlpha = 1;
    }
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('kb:theme-change', onThemeChange);
  document.addEventListener('visibilitychange', onVisibilityChange);

  if (finePointer) {
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);
  }

  if (!document.hidden) {
    lastTime = performance.now();
    rafId = window.requestAnimationFrame(render);
  }

  return {
    setScrollState(progress: number, velocity: number, allPassed: boolean): void {
      targetProgress = clamp(progress, 0, 1);
      if (Math.abs(velocity) > Math.abs(scrollVelocity)) {
        scrollVelocity = velocity;
      }
      if (allPassed && !hasPulsed) {
        hasPulsed = true;
        pulsePhase = 0.01;
      } else if (!allPassed && progress < 0.85) {
        hasPulsed = false;
      }
    },
    destroy(): void {
      destroyed = true;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      window.removeEventListener('resize', resize);
      window.removeEventListener('kb:theme-change', onThemeChange);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (finePointer) {
        window.removeEventListener('pointermove', onPointerMove);
        document.removeEventListener('pointerleave', onPointerLeave);
      }
      ctx.clearRect(0, 0, width, height);
      frontCtx?.clearRect(0, 0, width, height);
    },
  };
}
