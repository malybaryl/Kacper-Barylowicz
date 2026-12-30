/**
 * Ultra-fast 60 fps 3D Morphing Canvas Stage (Zero external 3D dependencies).
 * Lazily imported ONLY in `data-motion="full"` + `data-contrast!="high"`.
 *
 * Batched wireframe + 3D div-wrapping ribbon architecture (< 0.5 ms/frame):
 * - 80 crisp architectural vertices (10 x 8 unified topology across all 5 forms)
 * - Capped DPR (<= 1.25) and buffer width (<= 1440px) for smooth 4K/5K rendering
 * - Zero per-frame radial gradients, depth-sorted quads, getBoundingClientRect() calls,
 *   or rgba() string allocations (precomputed theme hex colors + globalAlpha)
 * - Live Canvas2D `evenodd` cutout on `frontCtx` for `[data-video-exclude]` elements
 *   so zero foreground lines, tendrils, or dots ever render over the YouTube showcase
 * - Sculpture-to-div quadratic Bezier tether arcs + 3D helical perimeter-wrapping
 *   ribbons & velocity-reactive traveling signal nodes around active `[data-wrap-target]` divs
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
  refreshTargets: () => void;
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
  tetherEdge: string;
  ribbonPrimary: string;
  ribbonSecondary: string;
  signalNode: string;
}

interface CachedTarget {
  el: HTMLElement;
  top: number;
  left: number;
  width: number;
  height: number;
  radius: number;
  isWrapTarget: boolean;
  isVideoExclude: boolean;
}

interface ActiveTargetSlot {
  target: CachedTarget | null;
  vx: number;
  vy: number;
  weight: number;
}

interface PerimeterSample {
  px: number;
  py: number;
  nx: number;
  ny: number;
}

const DARK_COLORS: ThemeColors = {
  backEdge: 'rgba(16, 185, 129, 0.24)',
  frontPrimaryEdge: 'rgba(16, 185, 129, 0.84)',
  secondaryEdge: 'rgba(34, 211, 238, 0.56)',
  vertexDot: 'rgba(52, 211, 153, 0.9)',
  pulseColor: '#34D399',
  frontWeaveEdge: '#34D399',
  frontWeaveDot: '#6EE7B7',
  tetherEdge: '#10B981',
  ribbonPrimary: '#34D399',
  ribbonSecondary: '#22D3EE',
  signalNode: '#A7F3D0',
};

const LIGHT_COLORS: ThemeColors = {
  backEdge: 'rgba(37, 99, 235, 0.22)',
  frontPrimaryEdge: 'rgba(37, 99, 235, 0.8)',
  secondaryEdge: 'rgba(99, 102, 241, 0.54)',
  vertexDot: 'rgba(37, 99, 235, 0.86)',
  pulseColor: '#059669',
  frontWeaveEdge: '#2563EB',
  frontWeaveDot: '#3B82F6',
  tetherEdge: '#2563EB',
  ribbonPrimary: '#2563EB',
  ribbonSecondary: '#6366F1',
  signalNode: '#1D4ED8',
};

const U_COUNT = 10;
const V_COUNT = 8;
const VERTEX_COUNT = U_COUNT * V_COUNT; // 80 unified vertices across all 5 forms
const MAX_BUFFER_WIDTH = 1440;
const RIBBON_SAMPLES = 72;
const SIGNAL_NODES_PER_DIV = 4;

const PHI = (1 + Math.sqrt(5)) / 2;
const TAU = Math.PI * 2;
const HALF_PI = Math.PI * 0.5;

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
 * Portable Canvas2D rounded rectangle subpath helper (supports `evenodd` clipping).
 */
function roundedRectPath(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.max(0, Math.min(r, w * 0.5, h * 0.5));
  c.moveTo(x + radius, y);
  c.lineTo(x + w - radius, y);
  c.arcTo(x + w, y, x + w, y + radius, radius);
  c.lineTo(x + w, y + h - radius);
  c.arcTo(x + w, y + h, x + w - radius, y + h, radius);
  c.lineTo(x + radius, y + h);
  c.arcTo(x, y + h, x, y + h - radius, radius);
  c.lineTo(x, y + radius);
  c.arcTo(x, y, x + radius, y, radius);
  c.closePath();
}

/**
 * Computes untransformed document-space layout coordinates via offsetParent walk.
 * Immune to GSAP scale/translate/rotateX entrance transforms so cached target
 * bounds & video cutouts align with sub-pixel accuracy once settled.
 */
function getLayoutDocumentRect(el: HTMLElement): {
  top: number;
  left: number;
  width: number;
  height: number;
} {
  let top = 0;
  let left = 0;
  let curr: HTMLElement | null = el;
  while (curr) {
    top += curr.offsetTop;
    left += curr.offsetLeft;
    if (curr !== el) {
      top += curr.clientTop;
      left += curr.clientLeft;
    }
    curr = curr.offsetParent as HTMLElement | null;
  }
  return {
    top,
    left,
    width: el.offsetWidth,
    height: el.offsetHeight,
  };
}

/**
 * Zero-allocation point + outward unit normal sampler along a rounded rectangle's perimeter.
 */
function sampleRoundedRectPerimeter(
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
  uRaw: number,
  out: PerimeterSample
): void {
  const r = Math.max(0, Math.min(radius, w * 0.5, h * 0.5));
  const topLen = Math.max(0, w - 2 * r);
  const sideLen = Math.max(0, h - 2 * r);
  const arcLen = HALF_PI * r;
  const totalPerimeter = 2 * topLen + 2 * sideLen + 4 * arcLen;

  if (totalPerimeter <= 0) {
    out.px = x;
    out.py = y;
    out.nx = 0;
    out.ny = -1;
    return;
  }

  let d = (((uRaw % 1) + 1) % 1) * totalPerimeter;

  // 1. Top edge (left -> right)
  if (d <= topLen) {
    out.px = x + r + d;
    out.py = y;
    out.nx = 0;
    out.ny = -1;
    return;
  }
  d -= topLen;

  // 2. Top-right arc (-PI/2 -> 0)
  if (d <= arcLen && r > 0) {
    const a = -HALF_PI + (d / arcLen) * HALF_PI;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    out.px = x + w - r + ca * r;
    out.py = y + r + sa * r;
    out.nx = ca;
    out.ny = sa;
    return;
  }
  d -= arcLen;

  // 3. Right edge (top -> bottom)
  if (d <= sideLen) {
    out.px = x + w;
    out.py = y + r + d;
    out.nx = 1;
    out.ny = 0;
    return;
  }
  d -= sideLen;

  // 4. Bottom-right arc (0 -> PI/2)
  if (d <= arcLen && r > 0) {
    const a = (d / arcLen) * HALF_PI;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    out.px = x + w - r + ca * r;
    out.py = y + h - r + sa * r;
    out.nx = ca;
    out.ny = sa;
    return;
  }
  d -= arcLen;

  // 5. Bottom edge (right -> left)
  if (d <= topLen) {
    out.px = x + w - r - d;
    out.py = y + h;
    out.nx = 0;
    out.ny = 1;
    return;
  }
  d -= topLen;

  // 6. Bottom-left arc (PI/2 -> PI)
  if (d <= arcLen && r > 0) {
    const a = HALF_PI + (d / arcLen) * HALF_PI;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    out.px = x + r + ca * r;
    out.py = y + h - r + sa * r;
    out.nx = ca;
    out.ny = sa;
    return;
  }
  d -= arcLen;

  // 7. Left edge (bottom -> top)
  if (d <= sideLen) {
    out.px = x;
    out.py = y + h - r - d;
    out.nx = -1;
    out.ny = 0;
    return;
  }
  d -= sideLen;

  // 8. Top-left arc (PI -> 3*PI/2)
  if (r > 0 && arcLen > 0) {
    const a = Math.PI + clamp(d / arcLen, 0, 1) * HALF_PI;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    out.px = x + r + ca * r;
    out.py = y + r + sa * r;
    out.nx = ca;
    out.ny = sa;
    return;
  }

  out.px = x + r;
  out.py = y;
  out.nx = 0;
  out.ny = -1;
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
      refreshTargets: () => {},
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

  // Pre-allocated projection & ribbon buffers (zero per-frame allocations)
  const projX = new Float32Array(VERTEX_COUNT);
  const projY = new Float32Array(VERTEX_COUNT);
  const projZ = new Float32Array(VERTEX_COUNT);

  const rib1X = new Float32Array(RIBBON_SAMPLES + 1);
  const rib1Y = new Float32Array(RIBBON_SAMPLES + 1);
  const rib1D = new Float32Array(RIBBON_SAMPLES + 1);
  const rib2X = new Float32Array(RIBBON_SAMPLES + 1);
  const rib2Y = new Float32Array(RIBBON_SAMPLES + 1);
  const rib2D = new Float32Array(RIBBON_SAMPLES + 1);

  // Per-slot buffers for up to 2 simultaneous active wrap targets (pre-allocated)
  const activeSlots: [ActiveTargetSlot, ActiveTargetSlot] = [
    { target: null, vx: 0, vy: 0, weight: 0 },
    { target: null, vx: 0, vy: 0, weight: 0 },
  ];
  const anchorX = new Float32Array(4);
  const anchorY = new Float32Array(4);
  const sampleOut: PerimeterSample = { px: 0, py: 0, nx: 0, ny: 0 };

  let wrapTargets: CachedTarget[] = [];
  let videoExcludeTargets: CachedTarget[] = [];

  let width = 0;
  let height = 0;
  let destroyed = false;
  let rafId = 0;
  let targetRefreshRaf = 0;
  let lastTime = performance.now();

  let colors = readThemeColors();
  let isLightTheme = document.documentElement.dataset.theme === 'light';
  let targetProgress = 0;
  let smoothProgress = 0;
  let scrollVelocity = 0;
  let targetPointerX = 0;
  let targetPointerY = 0;
  let smoothPointerX = 0;
  let smoothPointerY = 0;
  let idleAngleY = 0;
  let nodeTravelPhase = 0;
  let hasPulsed = false;
  let pulsePhase = 0;

  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function refreshTargets(): void {
    if (destroyed) return;
    const nodes = document.querySelectorAll<HTMLElement>('[data-wrap-target], [data-video-exclude]');
    const nextWrap: CachedTarget[] = [];
    const nextVideo: CachedTarget[] = [];

    for (let i = 0; i < nodes.length; i += 1) {
      const el = nodes[i];
      if (el.offsetParent === null || el.offsetWidth <= 0 || el.offsetHeight <= 0) {
        continue;
      }
      const layoutRect = getLayoutDocumentRect(el);
      const radius = parseFloat(window.getComputedStyle(el).borderTopLeftRadius) || 16;
      const isWrapTarget = el.hasAttribute('data-wrap-target');
      const isVideoExclude = el.hasAttribute('data-video-exclude');

      const entry: CachedTarget = {
        el,
        top: layoutRect.top,
        left: layoutRect.left,
        width: layoutRect.width,
        height: layoutRect.height,
        radius,
        isWrapTarget,
        isVideoExclude,
      };

      if (isWrapTarget) nextWrap.push(entry);
      if (isVideoExclude) nextVideo.push(entry);
    }

    wrapTargets = nextWrap;
    videoExcludeTargets = nextVideo;
  }

  function scheduleRefreshTargets(): void {
    if (destroyed || targetRefreshRaf) return;
    targetRefreshRaf = window.requestAnimationFrame(() => {
      targetRefreshRaf = 0;
      refreshTargets();
    });
  }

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

    refreshTargets();
  }

  function onThemeChange(): void {
    colors = readThemeColors();
    isLightTheme = document.documentElement.dataset.theme === 'light';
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

  function findNearestSculptureVertex(targetX: number, targetY: number): number {
    let bestIdx = 0;
    let bestDistSq = Infinity;
    for (let i = 0; i < VERTEX_COUNT; i += 1) {
      const dx = projX[i] - targetX;
      const dy = projY[i] - targetY;
      const dSq = dx * dx + dy * dy;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        bestIdx = i;
      }
    }
    return bestIdx;
  }

  function drawTargetTethers(
    target: CachedTarget,
    vx: number,
    vy: number,
    weight: number,
    isDesktop: boolean
  ): void {
    const cornerIn = Math.min(target.radius * 0.42, 12);
    anchorX[0] = vx + cornerIn;
    anchorY[0] = vy + cornerIn;
    anchorX[1] = vx + target.width - cornerIn;
    anchorY[1] = vy + cornerIn;
    anchorX[2] = vx + target.width - cornerIn;
    anchorY[2] = vy + target.height - cornerIn;
    anchorX[3] = vx + cornerIn;
    anchorY[3] = vy + target.height - cornerIn;

    ctx!.beginPath();
    for (let a = 0; a < 4; a += 1) {
      const ax = anchorX[a];
      const ay = anchorY[a];
      const vIdx = findNearestSculptureVertex(ax, ay);
      const sx = projX[vIdx];
      const sy = projY[vIdx];

      const dx = ax - sx;
      const dy = ay - sy;
      const dist = Math.hypot(dx, dy) || 1;
      const nx = -dy / dist;
      const ny = dx / dist;
      const bend =
        Math.sin(idleAngleY * 1.15 + a * 1.65 + smoothProgress * 14) *
        Math.min(isDesktop ? 46 : 24, dist * 0.16);

      const cpx = (sx + ax) * 0.5 + nx * bend;
      const cpy = (sy + ay) * 0.5 + ny * bend;

      ctx!.moveTo(sx, sy);
      ctx!.quadraticCurveTo(cpx, cpy, ax, ay);
    }

    ctx!.globalAlpha = (isLightTheme ? 0.28 : 0.36) * weight;
    ctx!.strokeStyle = colors.tetherEdge;
    ctx!.lineWidth = isDesktop ? 1.15 : 0.95;
    ctx!.stroke();
    ctx!.globalAlpha = 1;
  }

  function drawTargetHelicalRibbon(
    target: CachedTarget,
    vx: number,
    vy: number,
    weight: number,
    ribbonPhase: number,
    slotIndex: number,
    isDesktop: boolean
  ): void {
    const w = target.width;
    const h = target.height;
    const r = target.radius;
    const baseOut = isDesktop ? 8 : 6.5;
    const waveAmp = isDesktop ? 4 : 2.5;

    // Sample primary + counter-phase helical strands around the rounded perimeter
    for (let s = 0; s <= RIBBON_SAMPLES; s += 1) {
      const u = s / RIBBON_SAMPLES;
      sampleRoundedRectPerimeter(vx, vy, w, h, r, u, sampleOut);

      const wave1 = u * 3 * TAU + ribbonPhase;
      const off1 = baseOut + waveAmp * Math.cos(wave1);
      rib1X[s] = sampleOut.px + sampleOut.nx * off1;
      rib1Y[s] = sampleOut.py + sampleOut.ny * off1;
      rib1D[s] = Math.sin(wave1);

      const wave2 = wave1 + Math.PI;
      const off2 = baseOut + waveAmp * Math.cos(wave2);
      rib2X[s] = sampleOut.px + sampleOut.nx * off2;
      rib2Y[s] = sampleOut.py + sampleOut.ny * off2;
      rib2D[s] = Math.sin(wave2);
    }

    // Back-layer helical segments (depth <= 0, behind cards on z-0)
    ctx!.beginPath();
    let hasBack1 = false;
    for (let s = 0; s < RIBBON_SAMPLES; s += 1) {
      if ((rib1D[s] + rib1D[s + 1]) * 0.5 <= 0) {
        ctx!.moveTo(rib1X[s], rib1Y[s]);
        ctx!.lineTo(rib1X[s + 1], rib1Y[s + 1]);
        hasBack1 = true;
      }
    }
    if (hasBack1) {
      ctx!.globalAlpha = (isLightTheme ? 0.34 : 0.4) * weight;
      ctx!.strokeStyle = colors.ribbonPrimary;
      ctx!.lineWidth = isDesktop ? 1.45 : 1.2;
      ctx!.stroke();
    }

    ctx!.beginPath();
    let hasBack2 = false;
    for (let s = 0; s < RIBBON_SAMPLES; s += 1) {
      if ((rib2D[s] + rib2D[s + 1]) * 0.5 <= 0) {
        ctx!.moveTo(rib2X[s], rib2Y[s]);
        ctx!.lineTo(rib2X[s + 1], rib2Y[s + 1]);
        hasBack2 = true;
      }
    }
    if (hasBack2) {
      ctx!.globalAlpha = (isLightTheme ? 0.22 : 0.26) * weight;
      ctx!.strokeStyle = colors.ribbonSecondary;
      ctx!.lineWidth = isDesktop ? 1.05 : 0.95;
      ctx!.stroke();
    }

    // Front-layer helical segments (depth > 0, sweeping over outer border on z-20;
    // already protected by frontCtx's evenodd video cutout!)
    if (frontCtx) {
      frontCtx.beginPath();
      let hasFront1 = false;
      for (let s = 0; s < RIBBON_SAMPLES; s += 1) {
        if ((rib1D[s] + rib1D[s + 1]) * 0.5 > 0) {
          frontCtx.moveTo(rib1X[s], rib1Y[s]);
          frontCtx.lineTo(rib1X[s + 1], rib1Y[s + 1]);
          hasFront1 = true;
        }
      }
      if (hasFront1) {
        frontCtx.globalAlpha = (isLightTheme ? 0.62 : 0.72) * weight;
        frontCtx.strokeStyle = colors.ribbonPrimary;
        frontCtx.lineWidth = isDesktop ? 1.85 : 1.45;
        frontCtx.stroke();
      }

      frontCtx.beginPath();
      let hasFront2 = false;
      for (let s = 0; s < RIBBON_SAMPLES; s += 1) {
        if ((rib2D[s] + rib2D[s + 1]) * 0.5 > 0) {
          frontCtx.moveTo(rib2X[s], rib2Y[s]);
          frontCtx.lineTo(rib2X[s + 1], rib2Y[s + 1]);
          hasFront2 = true;
        }
      }
      if (hasFront2) {
        frontCtx.globalAlpha = (isLightTheme ? 0.42 : 0.48) * weight;
        frontCtx.strokeStyle = colors.ribbonSecondary;
        frontCtx.lineWidth = isDesktop ? 1.25 : 1.05;
        frontCtx.stroke();
      }
    }

    // 4 Traveling Signal Nodes racing along the perimeter ribbon (velocity-reactive)
    const haloRadius = isDesktop ? 4.8 : 4.0;
    const coreRadius = isDesktop ? 2.4 : 2.0;
    const backDotRadius = isDesktop ? 2.0 : 1.7;

    let hasBackNodes = false;
    ctx!.beginPath();

    let hasFrontHalos = false;
    let hasFrontCores = false;
    if (frontCtx) {
      frontCtx.beginPath();
    }

    // Collect front node coords into first 4 elements of anchorX/anchorY (already finished with tethers)
    let frontNodeCount = 0;

    for (let n = 0; n < SIGNAL_NODES_PER_DIV; n += 1) {
      const u = (nodeTravelPhase + n / SIGNAL_NODES_PER_DIV + slotIndex * 0.125) % 1;
      sampleRoundedRectPerimeter(vx, vy, w, h, r, u, sampleOut);
      const wave = u * 3 * TAU + ribbonPhase;
      const off = baseOut + waveAmp * Math.cos(wave);
      const px = sampleOut.px + sampleOut.nx * off;
      const py = sampleOut.py + sampleOut.ny * off;
      const depth = Math.sin(wave);

      if (depth > 0 && frontCtx) {
        anchorX[frontNodeCount] = px;
        anchorY[frontNodeCount] = py;
        frontNodeCount += 1;
        frontCtx.moveTo(px + haloRadius, py);
        frontCtx.arc(px, py, haloRadius, 0, TAU);
        hasFrontHalos = true;
      } else {
        ctx!.moveTo(px + backDotRadius, py);
        ctx!.arc(px, py, backDotRadius, 0, TAU);
        hasBackNodes = true;
      }
    }

    if (hasBackNodes) {
      ctx!.globalAlpha = (isLightTheme ? 0.42 : 0.48) * weight;
      ctx!.fillStyle = colors.ribbonSecondary;
      ctx!.fill();
    }
    ctx!.globalAlpha = 1;

    if (frontCtx && hasFrontHalos) {
      frontCtx.globalAlpha = (isLightTheme ? 0.24 : 0.28) * weight;
      frontCtx.fillStyle = colors.ribbonPrimary;
      frontCtx.fill();

      frontCtx.beginPath();
      for (let i = 0; i < frontNodeCount; i += 1) {
        const px = anchorX[i];
        const py = anchorY[i];
        frontCtx.moveTo(px + coreRadius, py);
        frontCtx.arc(px, py, coreRadius, 0, TAU);
        hasFrontCores = true;
      }
      if (hasFrontCores) {
        frontCtx.globalAlpha = (isLightTheme ? 0.88 : 0.94) * weight;
        frontCtx.fillStyle = colors.signalNode;
        frontCtx.fill();
      }
      frontCtx.globalAlpha = 1;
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

    const absVel = Math.abs(scrollVelocity);
    const speedBoost = 1 + Math.min(3.2, absVel * 0.0015);
    idleAngleY += dt * 0.24 * speedBoost;
    nodeTravelPhase = (nodeTravelPhase + dt * (0.11 + Math.min(0.7, absVel * 0.00055))) % 1;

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

    const scrollX = window.scrollX;
    const scrollY = window.scrollY;

    // Select up to 2 most-centered visible `[data-wrap-target]` containers (zero allocations)
    activeSlots[0].target = null;
    activeSlots[0].weight = 0;
    activeSlots[1].target = null;
    activeSlots[1].weight = 0;

    const vhCenter = height * 0.5;
    for (let i = 0; i < wrapTargets.length; i += 1) {
      const t = wrapTargets[i];
      const vx = t.left - scrollX;
      const vy = t.top - scrollY;
      if (vy + t.height < -40 || vy > height + 40 || vx + t.width < -40 || vx > width + 40) {
        continue;
      }

      const cy = vy + t.height * 0.5;
      const normDist = Math.abs(cy - vhCenter) / (height * 0.62 + t.height * 0.28);
      const focusWeight = smoothstep(1 - normDist);
      if (focusWeight <= 0.06) continue;

      if (focusWeight > activeSlots[0].weight) {
        activeSlots[1].target = activeSlots[0].target;
        activeSlots[1].vx = activeSlots[0].vx;
        activeSlots[1].vy = activeSlots[0].vy;
        activeSlots[1].weight = activeSlots[0].weight;

        activeSlots[0].target = t;
        activeSlots[0].vx = vx;
        activeSlots[0].vy = vy;
        activeSlots[0].weight = focusWeight;
      } else if (focusWeight > activeSlots[1].weight) {
        activeSlots[1].target = t;
        activeSlots[1].vx = vx;
        activeSlots[1].vy = vy;
        activeSlots[1].weight = focusWeight;
      }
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

    // Foreground Weave Layer + Video Cutout + Cohesive Div-Wrapping Ribbons
    let hasVideoClip = false;
    if (frontCtx) {
      frontCtx.clearRect(0, 0, width, height);

      // Apply Canvas2D `evenodd` clip around ALL foreground drawing for any visible `[data-video-exclude]`
      for (let i = 0; i < videoExcludeTargets.length; i += 1) {
        const vt = videoExcludeTargets[i];
        const vx = vt.left - scrollX;
        const vy = vt.top - scrollY;
        if (vy + vt.height > 0 && vy < height && vx + vt.width > 0 && vx < width) {
          if (!hasVideoClip) {
            frontCtx.save();
            frontCtx.beginPath();
            frontCtx.rect(0, 0, width, height);
            hasVideoClip = true;
          }
          roundedRectPath(frontCtx, vx, vy, vt.width, vt.height, vt.radius);
        }
      }
      if (hasVideoClip) {
        frontCtx.clip('evenodd');
      }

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

    // Sculpture-to-Div Tether Arcs (backCtx) + 3D Helical Perimeter Ribbons (backCtx + frontCtx)
    const ribbonPhase = smoothProgress * 28 + idleAngleY * 1.45;
    for (let s = 0; s < 2; s += 1) {
      const slot = activeSlots[s];
      if (!slot.target) continue;
      drawTargetTethers(slot.target, slot.vx, slot.vy, slot.weight, isDesktop);
      drawTargetHelicalRibbon(
        slot.target,
        slot.vx,
        slot.vy,
        slot.weight,
        ribbonPhase,
        s,
        isDesktop
      );
    }

    if (frontCtx && hasVideoClip) {
      frontCtx.restore();
    }
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('kb:theme-change', onThemeChange);
  window.addEventListener('kb:projects-filter-change', scheduleRefreshTargets);
  window.addEventListener('kb:a11y-change', scheduleRefreshTargets);
  document.addEventListener('visibilitychange', onVisibilityChange);

  if (document.fonts && typeof document.fonts.ready?.then === 'function') {
    void document.fonts.ready.then(() => {
      if (!destroyed) refreshTargets();
    });
  }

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
    refreshTargets,
    destroy(): void {
      destroyed = true;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (targetRefreshRaf) {
        window.cancelAnimationFrame(targetRefreshRaf);
        targetRefreshRaf = 0;
      }
      window.removeEventListener('resize', resize);
      window.removeEventListener('kb:theme-change', onThemeChange);
      window.removeEventListener('kb:projects-filter-change', scheduleRefreshTargets);
      window.removeEventListener('kb:a11y-change', scheduleRefreshTargets);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (finePointer) {
        window.removeEventListener('pointermove', onPointerMove);
        document.removeEventListener('pointerleave', onPointerLeave);
      }
      wrapTargets = [];
      videoExcludeTargets = [];
      ctx.clearRect(0, 0, width, height);
      frontCtx?.clearRect(0, 0, width, height);
    },
  };
}
