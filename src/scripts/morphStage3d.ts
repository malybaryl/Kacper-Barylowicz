/**
 * Ultra-fast 60 fps 3D Morphing Canvas Stage (Zero external 3D dependencies).
 * Lazily imported ONLY in `data-motion="full"` + `data-contrast!="high"`.
 *
 * Batched wireframe + traveling volumetric 3D faceted artifact + div-wrapping ribbons (< 0.8 ms/frame):
 * - 80 architectural backdrop vertices (10 x 8 unified topology across 5 forms)
 * - Heroic Traveling Volumetric 3D Faceted Artifact (18 unified vertices, 32 triangular facets,
 *   40 structural edges, twin tilted gyroscopic rings, luminous core) morphing smoothly via
 *   continuous C¹ weighted blending across 8 section-specific silhouettes & 3 spatial depth modes
 *   (`front-weave`, `behind-flight`, `screen-under`):
 *     0. Hero:                Faceted Diamond Crystal (front-weave)
 *     1. About Console:       Luminous Architectural Screen Plate (screen-under)
 *     2. Skills 2×2:          Tall Sculpted Twin-Ribbon DNA Helix (front-weave cross-gutter)
 *     3. Experience Timeline: Grand Hollow Sculpted Torus / Orbital Ring (behind-flight)
 *     4. Projects Grid:       Nested Tesseract / Hypercube (front-weave serpentine)
 *     5. Edu/Art/Cert/Evo:    Sweeping 3D Geometric Ribbon Wave / Wing (behind-flight)
 *     6. Recommendations:     Cinema Spotlight Aperture & Horizontal Stage Screen (screen-under)
 *     7. Contact Deploy:      Precision Docking Pad & Holographic Astrolabe Screen (screen-under)
 * - True "Passes Through Divs" 3D depth split (avgZ > 0 -> backCtx z-0 behind <main>,
 *   avgZ <= 0 -> frontCtx z-20 in front of <main>, strictly clipped by evenodd video cutout)
 * - Volumetric Lambertian shading batched into 2 solid hex fill tiers per layer + 1 wireframe
 *   stroke per layer + 1 gyro ring stroke per layer (zero GC, zero rgba() per frame, zero gradients)
 * - Capped DPR (<= 1.25), buffer width (<= 1440px), adaptive mobile sample budgets, zero
 *   getBoundingClientRect() in render(), pauses completely when document.hidden.
 */

export type PortalMode = 'prism' | 'split' | 'scan' | 'ripple' | 'finale';
export type MaterializerStyle =
  | 'laser-y'
  | 'laser-x'
  | 'holo-rise'
  | 'iris-split'
  | 'radial-bloom'
  | 'fission'
  | 'project-iris'
  | 'dock-iris';
export type StageFrameKind = 'default' | 'projects-grid' | 'grid-2x2' | 'timeline' | 'video';
export type StageDepthMode = 'front-weave' | 'behind-flight' | 'screen-under';

export interface MorphStageController {
  setScrollState: (progress: number, velocity: number, allPassed: boolean) => void;
  setPinnedShowcaseProgress: (progress: number, active: boolean) => void;
  setMaterializer: (
    slotId: number,
    targetEl: HTMLElement | null,
    progress: number,
    style: MaterializerStyle
  ) => void;
  clearMaterializers: () => void;
  refreshTargets: () => void;
  getArtifactOrigin: () => { x: number; y: number };
  triggerSectionPortal: (targetEl: HTMLElement, mode?: PortalMode, reverse?: boolean) => void;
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
  artifactFacetLit: string;
  artifactFacetShadow: string;
  artifactWireBack: string;
  artifactWireFront: string;
  artifactGyroBack: string;
  artifactGyroFront: string;
  artifactVertex: string;
  artifactCoreHalo: string;
  artifactCoreCenter: string;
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

interface PortalSlot {
  active: boolean;
  reverse: boolean;
  mode: PortalMode;
  phase: number;
  docLeft: number;
  docTop: number;
  width: number;
  height: number;
  radius: number;
  isVideoExclude: boolean;
  scanHorizontal: boolean;
  ringTiltX: number;
  ringTiltZ: number;
  spinOffset: number;
}

interface MaterializerSlot {
  active: boolean;
  el: HTMLElement | null;
  docLeft: number;
  docTop: number;
  width: number;
  height: number;
  radius: number;
  progress: number;
  style: MaterializerStyle;
  isVideoExclude: boolean;
}

interface StageFrameEntry {
  el: HTMLElement;
  kind: StageFrameKind;
  sectionId: string;
  depthMode: StageDepthMode;
  shapeIndex: number;
  targetScale: number;
  frontWeight: number;
  screenWeight: number;
  docLeft: number;
  docTop: number;
  width: number;
  height: number;
  radius: number;
  isVideoExclude: boolean;
  pinSpacerTop: number;
  pinRelTop: number;
  pinDistance: number;
  pinStartOffset: number;
}

interface ActiveLifecycleSlot {
  frame: StageFrameEntry | null;
  vx: number;
  vy: number;
  entryPhase: number;
  dwellWeight: number;
  dwellProgress: number;
  exitPhase: number;
  priority: number;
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
  artifactFacetLit: '#34D399',
  artifactFacetShadow: '#0D9488',
  artifactWireBack: '#10B981',
  artifactWireFront: '#6EE7B7',
  artifactGyroBack: '#0891B2',
  artifactGyroFront: '#22D3EE',
  artifactVertex: '#A7F3D0',
  artifactCoreHalo: '#34D399',
  artifactCoreCenter: '#ECFDF5',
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
  artifactFacetLit: '#3B82F6',
  artifactFacetShadow: '#4F46E5',
  artifactWireBack: '#2563EB',
  artifactWireFront: '#1D4ED8',
  artifactGyroBack: '#6366F1',
  artifactGyroFront: '#0284C7',
  artifactVertex: '#1E40AF',
  artifactCoreHalo: '#3B82F6',
  artifactCoreCenter: '#EFF6FF',
};

const U_COUNT = 10;
const V_COUNT = 8;
const VERTEX_COUNT = U_COUNT * V_COUNT; // 80 unified vertices across all 5 forms
const MAX_BUFFER_WIDTH = 1440;
const RIBBON_SAMPLES_DESKTOP = 72;
const RIBBON_SAMPLES_MOBILE = 44;
const SIGNAL_NODES_PER_DIV = 4;
const MAX_TEXT_SAFE_BOXES = 96;
const MAX_PROJ_GUTTERS = 4;
const MAX_PROJ_ROW_GAPS = 16;

// Traveling Volumetric 3D Faceted Artifact topology (18 unified vertices, 32 facets, 40 edges, 8 forms)
const ARTIFACT_RING_SEGS = 8;
const ARTIFACT_VERTEX_COUNT = 2 + ARTIFACT_RING_SEGS * 2; // 18
const ARTIFACT_FACET_COUNT = ARTIFACT_RING_SEGS * 4; // 32
const ARTIFACT_SHAPE_COUNT = 8;
const GYRO_SAMPLES_DESKTOP = 36;
const GYRO_SAMPLES_MOBILE = 20;
const MATERIALIZER_SLOT_COUNT = 4;
const PORTAL_DURATION_SEC = 0.85;
const PORTAL_SURGE_DURATION_SEC = 0.62;
const SPARK_POOL_DESKTOP = 24;
const SPARK_POOL_MOBILE = 12;
const SPARK_DURATION_SEC = 0.65;
const CONSTELLATION_DESKTOP = 28;
const CONSTELLATION_MOBILE = 14;
const AMBIENT_PULSE_PERIOD_SEC = 4.5;
const AMBIENT_PULSE_WAVE_SEC = 1.15;

// Tier 2 zero-overhead live FPS guard thresholds (piggybacks on existing RAF loop)
const FPS_WARMUP_FRAMES = 12;
const FPS_RESUME_SKIP_FRAMES = 6;
const FPS_WINDOW_FRAMES = 30;
const FPS_MAX_VALID_DELTA_MS = 400;
const FPS_SLOW_AVG_DELTA_MS = 38;
const FPS_SLOW_FRAME_MS = 45;
const FPS_SLOW_FRAME_COUNT_THRESHOLD = 12;
const FPS_CONSECUTIVE_WINDOWS_REQUIRED = 2;

// Normalized directional studio key light (upper-left-front)
const LIGHT_X = -0.48;
const LIGHT_Y = -0.62;
const LIGHT_Z = -0.62;

// 10-waypoint margin-first flight path across desktop viewport (zero per-frame alloc)
// Favors outer right whitespace corridor on desktop (PipelineRail occupies left edge)
// so the traveling 3D object stays cleanly out of readable copy centers by default.
const FLIGHT_WAYPOINTS_X = new Float32Array([
  0.91, // 0.00 Hero Stage 1 (right whitespace corridor)
  0.92, // 0.11 Hero Stage 2 (Portrait & Quote outer margin)
  0.92, // 0.22 About Video (cleanly outside centered YouTube video)
  0.91, // 0.33 About Console & Metrics
  0.90, // 0.44 Skills (glides into central cross-gutter in Act II)
  0.91, // 0.56 Experience
  0.91, // 0.67 Projects (glides into real inter-card gutters in Act II)
  0.92, // 0.78 Education / Articles / Evolution
  0.91, // 0.89 Recommendations
  0.90, // 1.00 Contact Deploy Finale (frames right flank cleanly)
]);

const FLIGHT_WAYPOINTS_Y = new Float32Array([
  0.38, // Hero Stage 1
  0.46, // Hero Stage 2
  0.34, // About Video
  0.52, // About Console
  0.46, // Skills
  0.48, // Experience
  0.48, // Projects
  0.50, // Evolution
  0.48, // Recommendations
  0.50, // Contact Finale
]);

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
 * Zero-allocation rotated rounded/chamfered rectangle subpath for expanding 3D prism shells.
 * Unwinds cleanly into an exact roundedRectPath as rotation reaches 0.
 */
function traceMorphPrismFrame(
  c: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  r: number,
  rot: number
): void {
  const hw = w * 0.5;
  const hh = h * 0.5;
  if (Math.abs(rot) <= 0.015) {
    roundedRectPath(c, cx - hw, cy - hh, w, h, r);
    return;
  }

  const rad = Math.max(0, Math.min(r, hw * 0.45, hh * 0.45));
  const cr = Math.cos(rot);
  const sr = Math.sin(rot);

  // 8 chamfered perimeter points rotated around (cx, cy) — zero allocations
  const x0 = -hw + rad;
  const y0 = -hh;
  const x1 = hw - rad;
  const y1 = -hh;
  const x2 = hw;
  const y2 = -hh + rad;
  const x3 = hw;
  const y3 = hh - rad;
  const x4 = hw - rad;
  const y4 = hh;
  const x5 = -hw + rad;
  const y5 = hh;
  const x6 = -hw;
  const y6 = hh - rad;
  const x7 = -hw;
  const y7 = -hh + rad;

  c.moveTo(cx + x0 * cr - y0 * sr, cy + x0 * sr + y0 * cr);
  c.lineTo(cx + x1 * cr - y1 * sr, cy + x1 * sr + y1 * cr);
  c.lineTo(cx + x2 * cr - y2 * sr, cy + x2 * sr + y2 * cr);
  c.lineTo(cx + x3 * cr - y3 * sr, cy + x3 * sr + y3 * cr);
  c.lineTo(cx + x4 * cr - y4 * sr, cy + x4 * sr + y4 * cr);
  c.lineTo(cx + x5 * cr - y5 * sr, cy + x5 * sr + y5 * cr);
  c.lineTo(cx + x6 * cr - y6 * sr, cy + x6 * sr + y6 * cr);
  c.lineTo(cx + x7 * cr - y7 * sr, cy + x7 * sr + y7 * cr);
  c.closePath();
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

/**
 * Zero-allocation 1D Catmull-Rom spline evaluator across precomputed waypoints.
 */
function sampleCatmullRom(pts: Float32Array, tRaw: number): number {
  const n = pts.length;
  const u = clamp(tRaw, 0, 1) * (n - 1);
  const i = Math.min(n - 2, Math.floor(u));
  const f = u - i;
  const f2 = f * f;
  const f3 = f2 * f;

  const p0 = pts[Math.max(0, i - 1)];
  const p1 = pts[i];
  const p2 = pts[Math.min(n - 1, i + 1)];
  const p3 = pts[Math.min(n - 1, i + 2)];

  return (
    0.5 *
    (2 * p1 +
      (-p0 + p2) * f +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * f2 +
      (-p0 + 3 * p1 - 3 * p2 + p3) * f3)
  );
}

/**
 * Traveling Volumetric 3D Artifact — 8 Dramatically Distinct Unified Low-Poly Forms (18 vertices each).
 * Topology: 0 = top apex, 1..8 = upper ring, 9..16 = lower ring, 17 = bottom apex.
 */

// Shape 0 (Hero): Faceted Diamond Crystal
function buildArtifactDiamondForm(): Vec3[] {
  const verts: Vec3[] = new Array(ARTIFACT_VERTEX_COUNT);
  verts[0] = { x: 0, y: -1.34, z: 0 };
  for (let k = 0; k < ARTIFACT_RING_SEGS; k += 1) {
    const aUpper = (k / ARTIFACT_RING_SEGS) * TAU;
    const rUpper = k % 2 === 0 ? 0.98 : 0.64;
    verts[1 + k] = {
      x: Math.cos(aUpper) * rUpper,
      y: -0.34,
      z: Math.sin(aUpper) * rUpper,
    };

    const aLower = aUpper + Math.PI / ARTIFACT_RING_SEGS;
    const rLower = k % 2 === 0 ? 0.64 : 0.98;
    verts[9 + k] = {
      x: Math.cos(aLower) * rLower,
      y: 0.34,
      z: Math.sin(aLower) * rLower,
    };
  }
  verts[17] = { x: 0, y: 1.34, z: 0 };
  return verts;
}

// Shape 1 (About Console): Luminous Architectural Screen Plate (ultra-flattened wide slab)
function buildArtifactScreenPlateForm(): Vec3[] {
  const verts: Vec3[] = new Array(ARTIFACT_VERTEX_COUNT);
  verts[0] = { x: 0, y: -0.92, z: -0.05 };
  for (let k = 0; k < ARTIFACT_RING_SEGS; k += 1) {
    const a = (k / ARTIFACT_RING_SEGS) * TAU + Math.PI * 0.125;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const inf = Math.max(Math.abs(ca), Math.abs(sa)) || 1;
    // Outer rectangular screen frame in XY plane, razor-thin in Z (~0.06)
    verts[1 + k] = {
      x: (ca / inf) * 1.62,
      y: (sa / inf) * 0.88,
      z: (k % 2 === 0 ? -0.055 : 0.055),
    };
    // Inner recessed screen grid frame
    verts[9 + k] = {
      x: (ca / inf) * 1.04,
      y: (sa / inf) * 0.54,
      z: (k % 2 === 0 ? 0.06 : -0.06),
    };
  }
  verts[17] = { x: 0, y: 0.92, z: 0.05 };
  return verts;
}

// Shape 2 (Skills 2x2): Tall Sculpted Twin-Ribbon DNA Helix (narrow vertical double-strand spiral)
function buildArtifactHelixRibbonForm(): Vec3[] {
  const verts: Vec3[] = new Array(ARTIFACT_VERTEX_COUNT);
  verts[0] = { x: 0, y: -1.66, z: 0 };
  for (let k = 0; k < ARTIFACT_RING_SEGS; k += 1) {
    const baseA = (k / ARTIFACT_RING_SEGS) * TAU;
    const isStrandA = k % 2 === 0;
    const rUpper = isStrandA ? 0.56 : 0.16;
    const aUpper = baseA + 0.92;
    verts[1 + k] = {
      x: Math.cos(aUpper) * rUpper,
      y: -0.68 + (isStrandA ? -0.22 : 0.18),
      z: Math.sin(aUpper) * rUpper,
    };

    const rLower = isStrandA ? 0.16 : 0.56;
    const aLower = baseA - 0.92;
    verts[9 + k] = {
      x: Math.cos(aLower) * rLower,
      y: 0.68 + (isStrandA ? 0.22 : -0.18),
      z: Math.sin(aLower) * rLower,
    };
  }
  verts[17] = { x: 0, y: 1.66, z: 0 };
  return verts;
}

// Shape 3 (Experience Timeline): Grand Hollow Sculpted Torus / Orbital Ring (wide open ring)
function buildArtifactTorusRingForm(): Vec3[] {
  const verts: Vec3[] = new Array(ARTIFACT_VERTEX_COUNT);
  verts[0] = { x: 0, y: -0.18, z: 0 };
  for (let k = 0; k < ARTIFACT_RING_SEGS; k += 1) {
    const a = (k / ARTIFACT_RING_SEGS) * TAU;
    const wave = Math.sin(a * 2) * 0.28;
    verts[1 + k] = {
      x: Math.cos(a) * 1.4,
      y: wave - 0.16,
      z: Math.sin(a) * 1.4,
    };

    const aInner = a + Math.PI / ARTIFACT_RING_SEGS;
    verts[9 + k] = {
      x: Math.cos(aInner) * 0.88,
      y: -wave + 0.2,
      z: Math.sin(aInner) * 0.88,
    };
  }
  verts[17] = { x: 0, y: 0.18, z: 0 };
  return verts;
}

// Shape 4 (Projects Grid): Nested Tesseract / Hypercube (sharp nested cubic wireframe)
function buildArtifactHypercubeForm(): Vec3[] {
  const verts: Vec3[] = new Array(ARTIFACT_VERTEX_COUNT);
  verts[0] = { x: 0, y: -0.98, z: 0 };
  for (let k = 0; k < ARTIFACT_RING_SEGS; k += 1) {
    const a = (k / ARTIFACT_RING_SEGS) * TAU + Math.PI * 0.25;
    const isOuter = k % 2 === 0;
    const r = isOuter ? 1.08 : 0.5;
    const yOff = isOuter ? 0.76 : 0.38;
    verts[1 + k] = {
      x: Math.cos(a) * r,
      y: -yOff,
      z: Math.sin(a) * r,
    };
    verts[9 + k] = {
      x: Math.cos(a) * r,
      y: yOff,
      z: Math.sin(a) * r,
    };
  }
  verts[17] = { x: 0, y: 0.98, z: 0 };
  return verts;
}

// Shape 5 (Education / Articles / Certificates / Evolution): Sweeping 3D Geometric Ribbon Wave / Wing
function buildArtifactRibbonWaveForm(): Vec3[] {
  const verts: Vec3[] = new Array(ARTIFACT_VERTEX_COUNT);
  verts[0] = { x: 0, y: -0.52, z: -0.34 };
  for (let k = 0; k < ARTIFACT_RING_SEGS; k += 1) {
    const a = (k / ARTIFACT_RING_SEGS) * TAU;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    // Wide swept aerodynamic wingtips in X with undulating Z camber
    verts[1 + k] = {
      x: ca * 1.74,
      y: -0.26 + Math.abs(ca) * 0.44 - sa * 0.2,
      z: sa * 0.52 + Math.cos(a * 2) * 0.24,
    };
    verts[9 + k] = {
      x: ca * 1.28,
      y: 0.28 - Math.abs(ca) * 0.32 + sa * 0.22,
      z: sa * 0.38 - Math.cos(a * 2) * 0.26,
    };
  }
  verts[17] = { x: 0, y: 0.52, z: 0.34 };
  return verts;
}

// Shape 6 (Recommendations): Cinema Spotlight Aperture & Horizontal Stage Screen (panoramic 3.2:1)
function buildArtifactCinemaApertureForm(): Vec3[] {
  const verts: Vec3[] = new Array(ARTIFACT_VERTEX_COUNT);
  verts[0] = { x: 0, y: -0.58, z: -0.05 };
  for (let k = 0; k < ARTIFACT_RING_SEGS; k += 1) {
    const a = (k / ARTIFACT_RING_SEGS) * TAU + Math.PI * 0.125;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const inf = Math.max(Math.abs(ca), Math.abs(sa)) || 1;
    verts[1 + k] = {
      x: (ca / inf) * 1.88,
      y: (sa / inf) * 0.56,
      z: k % 2 === 0 ? -0.065 : 0.065,
    };
    verts[9 + k] = {
      x: ca * 1.18,
      y: sa * 0.34,
      z: k % 2 === 0 ? 0.07 : -0.07,
    };
  }
  verts[17] = { x: 0, y: 0.58, z: 0.05 };
  return verts;
}

// Shape 7 (Contact): Precision Docking Pad & Holographic Astrolabe Screen
function buildArtifactAstrolabePadForm(): Vec3[] {
  const verts: Vec3[] = new Array(ARTIFACT_VERTEX_COUNT);
  verts[0] = { x: 0, y: -0.14, z: -0.08 };
  for (let k = 0; k < ARTIFACT_RING_SEGS; k += 1) {
    const a = (k / ARTIFACT_RING_SEGS) * TAU;
    const rOuter = k % 2 === 0 ? 1.44 : 1.18;
    const rInner = k % 2 === 0 ? 0.72 : 0.94;
    verts[1 + k] = {
      x: Math.cos(a) * rOuter,
      y: Math.sin(a) * rOuter * 0.86,
      z: k % 2 === 0 ? -0.07 : 0.07,
    };
    const aIn = a + Math.PI / ARTIFACT_RING_SEGS;
    verts[9 + k] = {
      x: Math.cos(aIn) * rInner,
      y: Math.sin(aIn) * rInner * 0.86,
      z: k % 2 === 0 ? 0.08 : -0.08,
    };
  }
  verts[17] = { x: 0, y: 0.14, z: 0.08 };
  return verts;
}

/**
 * Unified 32-facet + 40-edge topology shared by all 5 traveling artifact forms.
 */
function buildArtifactTopology(): {
  facetA: Uint8Array;
  facetB: Uint8Array;
  facetC: Uint8Array;
  edgeA: Uint8Array;
  edgeB: Uint8Array;
  edgeCount: number;
} {
  const fA: number[] = [];
  const fB: number[] = [];
  const fC: number[] = [];
  const eA: number[] = [];
  const eB: number[] = [];

  for (let k = 0; k < ARTIFACT_RING_SEGS; k += 1) {
    const next = (k + 1) % ARTIFACT_RING_SEGS;
    const u0 = 1 + k;
    const u1 = 1 + next;
    const l0 = 9 + k;
    const l1 = 9 + next;

    // Top cap (8 facets)
    fA.push(0);
    fB.push(u1);
    fC.push(u0);

    // Middle band (16 facets)
    fA.push(u0);
    fB.push(u1);
    fC.push(l0);

    fA.push(u1);
    fB.push(l1);
    fC.push(l0);

    // Bottom cap (8 facets)
    fA.push(17);
    fB.push(l0);
    fC.push(l1);

    // 40 clean structural wireframe edges (top spokes, upper ring, struts, lower ring, bottom spokes)
    eA.push(0, u0, u0, l0, 17);
    eB.push(u0, u1, l0, l1, l0);
  }

  return {
    facetA: Uint8Array.from(fA),
    facetB: Uint8Array.from(fB),
    facetC: Uint8Array.from(fC),
    edgeA: Uint8Array.from(eA),
    edgeB: Uint8Array.from(eB),
    edgeCount: eA.length,
  };
}

function readThemeColors(): ThemeColors {
  return document.documentElement.dataset.theme === 'light' ? LIGHT_COLORS : DARK_COLORS;
}

export function initMorphStage3D(
  backCanvas: HTMLCanvasElement,
  frontCanvas?: HTMLCanvasElement | null,
  onLowFps?: () => void
): MorphStageController {
  const ctx = backCanvas.getContext('2d', { alpha: true });
  if (!ctx) {
    return {
      setScrollState: () => {},
      setPinnedShowcaseProgress: () => {},
      setMaterializer: () => {},
      clearMaterializers: () => {},
      refreshTargets: () => {},
      getArtifactOrigin: () => ({ x: window.innerWidth * 0.5, y: window.innerHeight * 0.5 }),
      triggerSectionPortal: () => {},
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

  const artifactForms: Vec3[][] = [
    buildArtifactDiamondForm(),
    buildArtifactScreenPlateForm(),
    buildArtifactHelixRibbonForm(),
    buildArtifactTorusRingForm(),
    buildArtifactHypercubeForm(),
    buildArtifactRibbonWaveForm(),
    buildArtifactCinemaApertureForm(),
    buildArtifactAstrolabePadForm(),
  ];
  const artifactTopo = buildArtifactTopology();

  // Pre-allocated projection, artifact, gyro & ribbon buffers (zero per-frame allocations)
  const projX = new Float32Array(VERTEX_COUNT);
  const projY = new Float32Array(VERTEX_COUNT);
  const projZ = new Float32Array(VERTEX_COUNT);

  const artRotX = new Float32Array(ARTIFACT_VERTEX_COUNT);
  const artRotY = new Float32Array(ARTIFACT_VERTEX_COUNT);
  const artRotZ = new Float32Array(ARTIFACT_VERTEX_COUNT);
  const artProjX = new Float32Array(ARTIFACT_VERTEX_COUNT);
  const artProjY = new Float32Array(ARTIFACT_VERTEX_COUNT);
  const artFacetLayer = new Uint8Array(ARTIFACT_FACET_COUNT); // 0 = backCtx, 1 = frontCtx
  const artFacetLit = new Uint8Array(ARTIFACT_FACET_COUNT); // 0 = shadow, 1 = lit

  const gyro1X = new Float32Array(GYRO_SAMPLES_DESKTOP + 1);
  const gyro1Y = new Float32Array(GYRO_SAMPLES_DESKTOP + 1);
  const gyro1Z = new Float32Array(GYRO_SAMPLES_DESKTOP + 1);
  const gyro2X = new Float32Array(GYRO_SAMPLES_DESKTOP + 1);
  const gyro2Y = new Float32Array(GYRO_SAMPLES_DESKTOP + 1);
  const gyro2Z = new Float32Array(GYRO_SAMPLES_DESKTOP + 1);

  const rib1X = new Float32Array(RIBBON_SAMPLES_DESKTOP + 1);
  const rib1Y = new Float32Array(RIBBON_SAMPLES_DESKTOP + 1);
  const rib1D = new Float32Array(RIBBON_SAMPLES_DESKTOP + 1);
  const rib2X = new Float32Array(RIBBON_SAMPLES_DESKTOP + 1);
  const rib2Y = new Float32Array(RIBBON_SAMPLES_DESKTOP + 1);
  const rib2D = new Float32Array(RIBBON_SAMPLES_DESKTOP + 1);

  // Per-slot buffers for up to 2 simultaneous active wrap targets (pre-allocated)
  const activeSlots: [ActiveTargetSlot, ActiveTargetSlot] = [
    { target: null, vx: 0, vy: 0, weight: 0 },
    { target: null, vx: 0, vy: 0, weight: 0 },
  ];
  // Fixed 2-slot pool for 3D section emergence portals (zero per-frame GC)
  const portalSlots: [PortalSlot, PortalSlot] = [
    {
      active: false,
      reverse: false,
      mode: 'prism',
      phase: 0,
      docLeft: 0,
      docTop: 0,
      width: 0,
      height: 0,
      radius: 16,
      isVideoExclude: false,
      scanHorizontal: false,
      ringTiltX: 0.62,
      ringTiltZ: 0.34,
      spinOffset: 0,
    },
    {
      active: false,
      reverse: false,
      mode: 'prism',
      phase: 0,
      docLeft: 0,
      docTop: 0,
      width: 0,
      height: 0,
      radius: 16,
      isVideoExclude: false,
      scanHorizontal: false,
      ringTiltX: 0.78,
      ringTiltZ: -0.34,
      spinOffset: 0,
    },
  ];

  // Fixed 4-slot pool for live scrub-synced 3D laser & object materializers (zero per-frame GC)
  const materializerSlots: MaterializerSlot[] = [
    {
      active: false,
      el: null,
      docLeft: 0,
      docTop: 0,
      width: 0,
      height: 0,
      radius: 16,
      progress: 0,
      style: 'laser-y',
      isVideoExclude: false,
    },
    {
      active: false,
      el: null,
      docLeft: 0,
      docTop: 0,
      width: 0,
      height: 0,
      radius: 16,
      progress: 0,
      style: 'laser-y',
      isVideoExclude: false,
    },
    {
      active: false,
      el: null,
      docLeft: 0,
      docTop: 0,
      width: 0,
      height: 0,
      radius: 16,
      progress: 0,
      style: 'laser-y',
      isVideoExclude: false,
    },
    {
      active: false,
      el: null,
      docLeft: 0,
      docTop: 0,
      width: 0,
      height: 0,
      radius: 16,
      progress: 0,
      style: 'laser-y',
      isVideoExclude: false,
    },
  ];

  // Pre-allocated 2-slot pool for simultaneous entering/departing 3-Act stage frames (zero GC)
  const lifecycleSlots: [ActiveLifecycleSlot, ActiveLifecycleSlot] = [
    {
      frame: null,
      vx: 0,
      vy: 0,
      entryPhase: 0,
      dwellWeight: 0,
      dwellProgress: 0,
      exitPhase: 0,
      priority: 0,
    },
    {
      frame: null,
      vx: 0,
      vy: 0,
      entryPhase: 0,
      dwellWeight: 0,
      dwellProgress: 0,
      exitPhase: 0,
      priority: 0,
    },
  ];

  // Pre-allocated flat typed-array caches for text-safe boxes & real inter-card gutters (zero GC)
  const textSafeBoxes = new Float32Array(MAX_TEXT_SAFE_BOXES * 4);
  let textSafeCount = 0;
  const projGutterX = new Float32Array(MAX_PROJ_GUTTERS);
  let projGutterCount = 0;
  const projRowGapY = new Float32Array(MAX_PROJ_ROW_GAPS);
  let projRowGapCount = 0;
  let projGridLeft = 0;
  let projGridTop = 0;
  let projGridWidth = 0;
  let projGridHeight = 0;
  let projColCount = 0;
  let projRowCount = 0;
  let projHasFullWidthFirstRow = false;

  let skillsHasCrossGutter = false;
  let skillsCrossX = 0;
  let skillsCrossY = 0;
  let skillsGridLeft = 0;
  let skillsGridTop = 0;
  let skillsGridWidth = 0;
  let skillsGridHeight = 0;

  // Fixed pre-allocated Corner Burst Sparks pool (24 desktop / 12 mobile, zero GC)
  const sparkX = new Float32Array(SPARK_POOL_DESKTOP);
  const sparkY = new Float32Array(SPARK_POOL_DESKTOP);
  const sparkVx = new Float32Array(SPARK_POOL_DESKTOP);
  const sparkVy = new Float32Array(SPARK_POOL_DESKTOP);
  const sparkLife = new Float32Array(SPARK_POOL_DESKTOP);
  const sparkLen = new Float32Array(SPARK_POOL_DESKTOP);
  let sparkCursor = 0;

  // Fixed pre-allocated Living Ambient 3D Constellation pool (28 desktop / 14 mobile, zero GC)
  const partX = new Float32Array(CONSTELLATION_DESKTOP);
  const partY = new Float32Array(CONSTELLATION_DESKTOP);
  const partZ = new Float32Array(CONSTELLATION_DESKTOP);
  const partPhase = new Float32Array(CONSTELLATION_DESKTOP);
  const partSpeed = new Float32Array(CONSTELLATION_DESKTOP);
  for (let i = 0; i < CONSTELLATION_DESKTOP; i += 1) {
    // Deterministic golden-ratio spread across 3D perspective volume
    const u = ((i + 0.5) * 0.61803398875) % 1;
    const v = ((i * 0.38196601125 + 0.17) % 1);
    const depthSlot = (i % 7) / 6; // ensures balanced foreground (< 0.92) & backdrop layers
    partX[i] = (u - 0.5) * 2.15;
    partY[i] = (v - 0.5) * 2.1;
    partZ[i] = 0.52 + depthSlot * 1.55;
    partPhase[i] = i * 1.37;
    partSpeed[i] = 0.45 + (i % 5) * 0.16;
  }

  const anchorX = new Float32Array(4);
  const anchorY = new Float32Array(4);
  const sampleOut: PerimeterSample = { px: 0, py: 0, nx: 0, ny: 0 };

  let wrapTargets: CachedTarget[] = [];
  let videoExcludeTargets: CachedTarget[] = [];
  let stageFrames: StageFrameEntry[] = [];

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
  let prevScrollY = window.scrollY;
  let targetPointerX = 0;
  let targetPointerY = 0;
  let smoothPointerX = 0;
  let smoothPointerY = 0;
  let idleTime = 0;
  let idleAngleY = 0;
  let artifactSpin = 0;
  let nodeTravelPhase = 0;
  let ambientPulseTimer = 1.6;
  let hasPulsed = false;
  let pulsePhase = 0;
  let portalSurge = 0;
  let portalTriggerSeq = 0;
  let lastPortalReverse = false;
  let lastArtCenterX = 0;
  let lastArtCenterY = 0;
  let lastArtRadius = 90;
  let hasArtifactFrame = false;

  // Continuous C¹ weighted staging & critically-damped state (zero per-frame allocations)
  const targetShapeWeights = new Float32Array(ARTIFACT_SHAPE_COUNT);
  const smoothShapeWeights = new Float32Array(ARTIFACT_SHAPE_COUNT);
  smoothShapeWeights[0] = 1;

  let targetArtX = 0;
  let targetArtY = 0;
  let targetArtScale = 1;
  let targetFrontWeight = 0.92;
  let targetScreenWeight = 0;

  let smoothArtX = 0;
  let smoothArtY = 0;
  let smoothArtScale = 1;
  let smoothFrontWeight = 0.92;
  let smoothScreenWeight = 0;

  let targetScrX = 0;
  let targetScrY = 0;
  let targetScrW = 0;
  let targetScrH = 0;
  let targetScrR = 18;
  let targetScrKindRec = 0;
  let targetScrKindContact = 0;

  let smoothScrX = 0;
  let smoothScrY = 0;
  let smoothScrW = 0;
  let smoothScrH = 0;
  let smoothScrR = 18;
  let smoothScrKindRec = 0;
  let smoothScrKindContact = 0;

  let hasSmoothInit = false;
  let needsSmoothSnap = true;
  let activeShapeIdx = 0;
  let pinnedShowcaseProgress = 0;
  let pinnedShowcaseActive = false;

  let inSafeGutter = false;
  let smoothRepelX = 0;
  let smoothTextOverlap = 0;
  let frontReadabilityAlpha = 1;
  let activeProjRowGapIdx = -1;
  let lastLifecycleKind: StageFrameKind | 'none' = 'none';
  let lastEntryPhase = 0;
  let lastDwellWeight = 0;
  let lastExitPhase = 0;

  // Gated read-only debug snapshot (populated ONLY when window.__KB_ENABLE_PERF_PROBE__ is truthy)
  const debugSnapshot = {
    artX: 0,
    artY: 0,
    artRadius: 0,
    artScale: 1,
    frontWeight: 0.92,
    screenWeight: 0,
    frontAlpha: 1,
    activeShape: 0,
    inSafeGutter: false,
    pinnedProgress: 0,
    pinnedActive: false,
    textOverlap: 0,
    activeFrameKind: 'none' as StageFrameKind | 'none',
    entryPhase: 0,
    dwellWeight: 0,
    exitPhase: 0,
    projGutterCount: 0,
    projRowGapCount: 0,
    projColCount: 0,
    projRowCount: 0,
    projGutterX,
    projRowGapY,
    skillsHasCrossGutter: false,
    skillsCrossX: 0,
    skillsCrossY: 0,
    textSafeCount: 0,
    artifactSpin: 0,
    scrollVelocity: 0,
    lastPortalReverse: false,
    activeMaterializerCount: 0,
  };

  // Tier 2 live FPS monitor state (zero allocations, zero extra RAF loops)
  let fpsProbeDone = !onLowFps;
  let fpsSkipFrames = FPS_WARMUP_FRAMES;
  let fpsPrevNow = 0;
  let fpsWindowFrames = 0;
  let fpsWindowDeltaSum = 0;
  let fpsWindowSlowFrames = 0;
  let fpsConsecutiveSlowWindows = 0;

  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function parseStageFrameKind(raw: string | undefined): StageFrameKind {
    if (
      raw === 'projects-grid' ||
      raw === 'grid-2x2' ||
      raw === 'timeline' ||
      raw === 'video'
    ) {
      return raw;
    }
    return 'default';
  }

  function resolveSectionStageProfile(sectionId: string): {
    depthMode: StageDepthMode;
    shapeIndex: number;
    targetScale: number;
    frontWeight: number;
    screenWeight: number;
  } {
    switch (sectionId) {
      case 'hero':
        return { depthMode: 'front-weave', shapeIndex: 0, targetScale: 1.0, frontWeight: 0.92, screenWeight: 0 };
      case 'about':
        return { depthMode: 'screen-under', shapeIndex: 1, targetScale: 1.18, frontWeight: 0, screenWeight: 1.0 };
      case 'skills':
        return { depthMode: 'front-weave', shapeIndex: 2, targetScale: 0.62, frontWeight: 0.88, screenWeight: 0 };
      case 'experience':
        return { depthMode: 'behind-flight', shapeIndex: 3, targetScale: 1.38, frontWeight: 0, screenWeight: 0 };
      case 'projects':
        return { depthMode: 'front-weave', shapeIndex: 4, targetScale: 0.58, frontWeight: 0.88, screenWeight: 0 };
      case 'education':
      case 'articles':
      case 'certificates':
      case 'evolution':
        return { depthMode: 'behind-flight', shapeIndex: 5, targetScale: 1.32, frontWeight: 0.06, screenWeight: 0 };
      case 'recommendations':
        return { depthMode: 'screen-under', shapeIndex: 6, targetScale: 1.24, frontWeight: 0.12, screenWeight: 1.0 };
      case 'contact':
        return { depthMode: 'screen-under', shapeIndex: 7, targetScale: 1.22, frontWeight: 0.25, screenWeight: 1.0 };
      default:
        return { depthMode: 'behind-flight', shapeIndex: 0, targetScale: 1.0, frontWeight: 0.45, screenWeight: 0 };
    }
  }

  /**
   * Computes an element's offset relative to an ancestor container (immune to fixed/transform pin on ancestor).
   */
  function getRelativeOffset(el: HTMLElement, ancestor: HTMLElement): { top: number; left: number } {
    let top = 0;
    let left = 0;
    let curr: HTMLElement | null = el;
    while (curr && curr !== ancestor) {
      top += curr.offsetTop;
      left += curr.offsetLeft;
      if (curr !== el) {
        top += curr.clientTop;
        left += curr.clientLeft;
      }
      curr = curr.offsetParent as HTMLElement | null;
    }
    return { top, left };
  }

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

    // 1. Measure semantic [data-stage-frame] containers with explicit section ID, depth mode & pin spacer bounds
    const frameNodes = document.querySelectorAll<HTMLElement>('[data-stage-frame]');
    const nextFrames: StageFrameEntry[] = [];
    for (let i = 0; i < frameNodes.length; i += 1) {
      const el = frameNodes[i];
      if (el.offsetParent === null || el.offsetWidth <= 0 || el.offsetHeight <= 0) {
        continue;
      }
      const sectionEl = el.closest<HTMLElement>('section[id]');
      const sectionId = sectionEl?.id ?? '';
      const profile = resolveSectionStageProfile(sectionId);
      const radius = parseFloat(window.getComputedStyle(el).borderTopLeftRadius) || 18;

      // Detect GSAP ScrollTrigger .pin-spacer wrapper so pinned sections stay pixel-locked without getBoundingClientRect in render()
      const pinSpacer = sectionEl?.parentElement?.classList.contains('pin-spacer')
        ? sectionEl.parentElement
        : null;
      let docLeft: number;
      let docTop: number;
      let pinSpacerTop = 0;
      let pinRelTop = 0;
      let pinDistance = 0;
      const pinStartOffset = 72;

      if (pinSpacer && sectionEl) {
        const spacerRect = getLayoutDocumentRect(pinSpacer);
        const rel = getRelativeOffset(el, sectionEl);
        pinSpacerTop = spacerRect.top;
        pinRelTop = rel.top;
        pinDistance = Math.max(0, spacerRect.height - sectionEl.offsetHeight);
        docLeft = spacerRect.left + rel.left;
        docTop = spacerRect.top + rel.top;
      } else {
        const rect = getLayoutDocumentRect(el);
        docLeft = rect.left;
        docTop = rect.top;
      }

      nextFrames.push({
        el,
        kind: parseStageFrameKind(el.dataset.stageFrame),
        sectionId,
        depthMode: profile.depthMode,
        shapeIndex: profile.shapeIndex,
        targetScale: profile.targetScale,
        frontWeight: profile.frontWeight,
        screenWeight: profile.screenWeight,
        docLeft,
        docTop,
        width: el.offsetWidth,
        height: el.offsetHeight,
        radius,
        isVideoExclude: el.hasAttribute('data-video-exclude'),
        pinSpacerTop,
        pinRelTop,
        pinDistance,
        pinStartOffset,
      });
    }
    stageFrames = nextFrames;

    // 2. Measure [data-text-safe] readable copy boxes into flat Float32Array (zero GC in render)
    const safeNodes = document.querySelectorAll<HTMLElement>('[data-text-safe]');
    let safeIdx = 0;
    for (let i = 0; i < safeNodes.length && safeIdx < MAX_TEXT_SAFE_BOXES; i += 1) {
      const el = safeNodes[i];
      if (el.hidden || el.offsetParent === null || el.offsetWidth <= 0 || el.offsetHeight <= 0) {
        continue;
      }
      const rect = getLayoutDocumentRect(el);
      const off = safeIdx * 4;
      textSafeBoxes[off] = rect.left;
      textSafeBoxes[off + 1] = rect.top;
      textSafeBoxes[off + 2] = rect.width;
      textSafeBoxes[off + 3] = rect.height;
      safeIdx += 1;
    }
    textSafeCount = safeIdx;

    // 3. Measure exact real inter-card column gutters & row gaps inside [data-projects-track]
    projGutterCount = 0;
    projRowGapCount = 0;
    projGridLeft = 0;
    projGridTop = 0;
    projGridWidth = 0;
    projGridHeight = 0;
    projColCount = 0;
    projRowCount = 0;
    projHasFullWidthFirstRow = false;

    const projectsTrack = document.querySelector<HTMLElement>('[data-projects-track]');
    if (projectsTrack && projectsTrack.offsetParent !== null) {
      const cardEls = projectsTrack.querySelectorAll<HTMLElement>('[data-project-card]');
      const visibleCards: Array<{ left: number; top: number; width: number; height: number }> = [];
      let minL = Infinity;
      let minT = Infinity;
      let maxR = -Infinity;
      let maxB = -Infinity;

      for (let i = 0; i < cardEls.length; i += 1) {
        const card = cardEls[i];
        if (card.hidden || card.offsetParent === null || card.offsetWidth <= 0 || card.offsetHeight <= 0) {
          continue;
        }
        const rect = getLayoutDocumentRect(card);
        visibleCards.push(rect);
        if (rect.left < minL) minL = rect.left;
        if (rect.top < minT) minT = rect.top;
        if (rect.left + rect.width > maxR) maxR = rect.left + rect.width;
        if (rect.top + rect.height > maxB) maxB = rect.top + rect.height;
      }

      if (visibleCards.length > 0 && Number.isFinite(minL)) {
        projGridLeft = minL;
        projGridTop = minT;
        projGridWidth = Math.max(1, maxR - minL);
        projGridHeight = Math.max(1, maxB - minT);

        // Cluster visible cards into layout rows by top coordinate (24px tolerance)
        visibleCards.sort((a, b) => (Math.abs(a.top - b.top) <= 24 ? a.left - b.left : a.top - b.top));
        const rows: Array<{
          minTop: number;
          maxBottom: number;
          cards: Array<{ left: number; top: number; width: number; height: number }>;
        }> = [];

        for (let i = 0; i < visibleCards.length; i += 1) {
          const c = visibleCards[i];
          const lastRow = rows[rows.length - 1];
          if (lastRow && Math.abs(c.top - lastRow.minTop) <= 24) {
            lastRow.cards.push(c);
            if (c.top < lastRow.minTop) lastRow.minTop = c.top;
            const bot = c.top + c.height;
            if (bot > lastRow.maxBottom) lastRow.maxBottom = bot;
          } else {
            rows.push({
              minTop: c.top,
              maxBottom: c.top + c.height,
              cards: [c],
            });
          }
        }

        projRowCount = rows.length;

        // Horizontal row gap midpoints strictly between consecutive rows
        for (let r = 0; r < rows.length - 1 && projRowGapCount < MAX_PROJ_ROW_GAPS; r += 1) {
          const topGapEdge = rows[r].maxBottom;
          const botGapEdge = rows[r + 1].minTop;
          if (botGapEdge > topGapEdge + 2) {
            projRowGapY[projRowGapCount] = (topGapEdge + botGapEdge) * 0.5;
            projRowGapCount += 1;
          }
        }

        // Find the widest multi-column row (automatically ignores full-width flagship row)
        let widestRowIdx = -1;
        let widestCols = 1;
        for (let r = 0; r < rows.length; r += 1) {
          if (rows[r].cards.length > widestCols) {
            widestCols = rows[r].cards.length;
            widestRowIdx = r;
          }
        }
        projColCount = widestCols;

        if (widestRowIdx >= 0 && widestCols >= 2) {
          const refCards = rows[widestRowIdx].cards.slice().sort((a, b) => a.left - b.left);
          for (let c = 0; c < refCards.length - 1 && projGutterCount < MAX_PROJ_GUTTERS; c += 1) {
            const rightEdge = refCards[c].left + refCards[c].width;
            const nextLeftEdge = refCards[c + 1].left;
            if (nextLeftEdge > rightEdge + 2) {
              projGutterX[projGutterCount] = (rightEdge + nextLeftEdge) * 0.5;
              projGutterCount += 1;
            }
          }
          projHasFullWidthFirstRow =
            rows.length >= 2 &&
            rows[0].cards.length === 1 &&
            rows[0].cards[0].width > projGridWidth * 0.72;
        }
      }
    }

    // 4. Measure central cross-gutter for Skills 2x2 grid
    skillsHasCrossGutter = false;
    const skillsGrid = document.querySelector<HTMLElement>('#skills [data-stage-frame="grid-2x2"]');
    if (skillsGrid && skillsGrid.offsetParent !== null) {
      const skillCards = skillsGrid.querySelectorAll<HTMLElement>('article');
      if (skillCards.length >= 4) {
        const r0 = getLayoutDocumentRect(skillCards[0]);
        const r1 = getLayoutDocumentRect(skillCards[1]);
        const r2 = getLayoutDocumentRect(skillCards[2]);
        const r3 = getLayoutDocumentRect(skillCards[3]);
        const gridRect = getLayoutDocumentRect(skillsGrid);
        skillsGridLeft = gridRect.left;
        skillsGridTop = gridRect.top;
        skillsGridWidth = gridRect.width;
        skillsGridHeight = gridRect.height;

        if (r1.left > r0.left + r0.width + 4 && r2.top > r0.top + r0.height + 4) {
          skillsCrossX = (r0.left + r0.width + r1.left) * 0.5;
          const row0Bottom = Math.max(r0.top + r0.height, r1.top + r1.height);
          const row1Top = Math.min(r2.top, r3.top);
          skillsCrossY = (row0Bottom + row1Top) * 0.5;
          skillsHasCrossGutter = true;
        }
      }
    }

    // 5. Refresh untransformed layout rects for any currently active live materializer slots
    for (let m = 0; m < MATERIALIZER_SLOT_COUNT; m += 1) {
      const slot = materializerSlots[m];
      if (!slot.active || !slot.el) continue;
      if (!cacheMaterializerRect(slot, slot.el)) {
        slot.active = false;
        slot.el = null;
        slot.progress = 0;
      }
    }
  }

  function cacheMaterializerRect(slot: MaterializerSlot, targetEl: HTMLElement): boolean {
    for (let i = 0; i < stageFrames.length; i += 1) {
      const f = stageFrames[i];
      if (f.el === targetEl) {
        slot.docLeft = f.docLeft;
        slot.docTop = f.docTop;
        slot.width = f.width;
        slot.height = f.height;
        slot.radius = f.radius;
        slot.isVideoExclude = f.isVideoExclude || targetEl.hasAttribute('data-video-exclude');
        return true;
      }
    }

    for (let i = 0; i < wrapTargets.length; i += 1) {
      const t = wrapTargets[i];
      if (t.el === targetEl) {
        slot.docLeft = t.left;
        slot.docTop = t.top;
        slot.width = t.width;
        slot.height = t.height;
        slot.radius = t.radius;
        slot.isVideoExclude = t.isVideoExclude || targetEl.hasAttribute('data-video-exclude');
        return true;
      }
    }

    for (let i = 0; i < videoExcludeTargets.length; i += 1) {
      const vt = videoExcludeTargets[i];
      if (vt.el === targetEl) {
        slot.docLeft = vt.left;
        slot.docTop = vt.top;
        slot.width = vt.width;
        slot.height = vt.height;
        slot.radius = vt.radius;
        slot.isVideoExclude = true;
        return true;
      }
    }

    if (targetEl.offsetParent === null || targetEl.offsetWidth <= 0 || targetEl.offsetHeight <= 0) {
      return false;
    }

    const rect = getLayoutDocumentRect(targetEl);
    slot.docLeft = rect.left;
    slot.docTop = rect.top;
    slot.width = rect.width;
    slot.height = rect.height;
    slot.radius = 16;
    slot.isVideoExclude = targetEl.hasAttribute('data-video-exclude');
    return true;
  }

  function clearMaterializers(): void {
    for (let m = 0; m < MATERIALIZER_SLOT_COUNT; m += 1) {
      const slot = materializerSlots[m];
      slot.active = false;
      slot.el = null;
      slot.progress = 0;
    }
  }

  function scheduleRefreshTargets(): void {
    if (destroyed || targetRefreshRaf) return;
    targetRefreshRaf = window.requestAnimationFrame(() => {
      targetRefreshRaf = 0;
      refreshTargets();
    });
  }

  function resize(): void {
    const prevWidth = width;
    const prevIsDesktop = prevWidth >= 1024;
    // Match exact CSS layout box (excludes classic scrollbars so video cutout aligns 1:1)
    width = Math.max(
      1,
      backCanvas.clientWidth || document.documentElement.clientWidth || window.innerWidth
    );
    height = Math.max(1, backCanvas.clientHeight || window.innerHeight);
    if (prevWidth > 0 && (width >= 1024) !== prevIsDesktop) {
      // Clear active sparks when crossing desktop/mobile pool budget so hidden slots never pop back in
      sparkLife.fill(0);
    }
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

    needsSmoothSnap = true;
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
      if (!fpsProbeDone) {
        fpsSkipFrames = Math.max(fpsSkipFrames, FPS_RESUME_SKIP_FRAMES);
        fpsPrevNow = 0;
        fpsWindowFrames = 0;
        fpsWindowDeltaSum = 0;
        fpsWindowSlowFrames = 0;
        fpsConsecutiveSlowWindows = 0;
      }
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
    const samples = isDesktop ? RIBBON_SAMPLES_DESKTOP : RIBBON_SAMPLES_MOBILE;

    // Sample primary + counter-phase helical strands around the rounded perimeter
    for (let s = 0; s <= samples; s += 1) {
      const u = s / samples;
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
    for (let s = 0; s < samples; s += 1) {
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
    for (let s = 0; s < samples; s += 1) {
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
      for (let s = 0; s < samples; s += 1) {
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
      for (let s = 0; s < samples; s += 1) {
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

  function projectGyroRing(
    outX: Float32Array,
    outY: Float32Array,
    outZ: Float32Array,
    gyroSamples: number,
    radius: number,
    spin: number,
    tiltX: number,
    tiltZ: number,
    cY: number,
    sY: number,
    cX: number,
    sX: number,
    fov: number,
    artCenterX: number,
    artCenterY: number,
    artRadius: number
  ): void {
    const cgx = Math.cos(tiltX);
    const sgx = Math.sin(tiltX);
    const cgz = Math.cos(tiltZ);
    const sgz = Math.sin(tiltZ);
    for (let s = 0; s <= gyroSamples; s += 1) {
      const a = (s / gyroSamples) * TAU + spin;
      const lx = Math.cos(a) * radius;
      const lz = Math.sin(a) * radius;
      const ty = -lz * sgx;
      const tz = lz * cgx;
      const rx = lx * cgz - ty * sgz;
      const ry = lx * sgz + ty * cgz;
      const wx = rx * cY + tz * sY;
      const wz1 = -rx * sY + tz * cY;
      const wy = ry * cX - wz1 * sX;
      const wz = ry * sX + wz1 * cX;
      const p = fov / (fov + wz + 1.4);
      outX[s] = artCenterX + wx * artRadius * p;
      outY[s] = artCenterY + wy * artRadius * p;
      outZ[s] = wz;
    }
  }

  function fillArtifactFacetBucket(
    targetCtx: CanvasRenderingContext2D,
    layerFlag: number,
    litFlag: number,
    alpha: number,
    fill: string
  ): void {
    const { facetA, facetB, facetC } = artifactTopo;
    targetCtx.beginPath();
    for (let f = 0; f < ARTIFACT_FACET_COUNT; f += 1) {
      if (artFacetLayer[f] === layerFlag && artFacetLit[f] === litFlag) {
        const ia = facetA[f];
        const ib = facetB[f];
        const ic = facetC[f];
        targetCtx.moveTo(artProjX[ia], artProjY[ia]);
        targetCtx.lineTo(artProjX[ib], artProjY[ib]);
        targetCtx.lineTo(artProjX[ic], artProjY[ic]);
        targetCtx.closePath();
      }
    }
    targetCtx.globalAlpha = alpha;
    targetCtx.fillStyle = fill;
    targetCtx.fill();
  }

  function drawArtifactLayer(
    targetCtx: CanvasRenderingContext2D,
    layerFlag: number,
    gyroSamples: number,
    hasShadow: boolean,
    hasLit: boolean,
    shadowAlpha: number,
    litAlpha: number,
    wireColor: string,
    wireAlpha: number,
    wireWidth: number,
    gyroColor: string,
    gyroAlpha: number,
    gyroWidth: number
  ): void {
    if (hasShadow) {
      fillArtifactFacetBucket(targetCtx, layerFlag, 0, shadowAlpha, colors.artifactFacetShadow);
    }
    if (hasLit) {
      fillArtifactFacetBucket(targetCtx, layerFlag, 1, litAlpha, colors.artifactFacetLit);
    }

    const { edgeA: aEdgeA, edgeB: aEdgeB, edgeCount: aEdgeCount } = artifactTopo;
    const isFrontLayer = layerFlag === 1;
    targetCtx.beginPath();
    let hasEdges = false;
    for (let e = 0; e < aEdgeCount; e += 1) {
      const a = aEdgeA[e];
      const b = aEdgeB[e];
      const zMid = (artRotZ[a] + artRotZ[b]) * 0.5;
      if (isFrontLayer ? zMid <= 0 : zMid > 0) {
        targetCtx.moveTo(artProjX[a], artProjY[a]);
        targetCtx.lineTo(artProjX[b], artProjY[b]);
        hasEdges = true;
      }
    }
    if (hasEdges) {
      targetCtx.globalAlpha = wireAlpha;
      targetCtx.strokeStyle = wireColor;
      targetCtx.lineWidth = wireWidth;
      targetCtx.stroke();
    }

    targetCtx.beginPath();
    let hasGyro = false;
    for (let s = 0; s < gyroSamples; s += 1) {
      const z1 = (gyro1Z[s] + gyro1Z[s + 1]) * 0.5;
      if (isFrontLayer ? z1 <= 0 : z1 > 0) {
        targetCtx.moveTo(gyro1X[s], gyro1Y[s]);
        targetCtx.lineTo(gyro1X[s + 1], gyro1Y[s + 1]);
        hasGyro = true;
      }
      const z2 = (gyro2Z[s] + gyro2Z[s + 1]) * 0.5;
      if (isFrontLayer ? z2 <= 0 : z2 > 0) {
        targetCtx.moveTo(gyro2X[s], gyro2Y[s]);
        targetCtx.lineTo(gyro2X[s + 1], gyro2Y[s + 1]);
        hasGyro = true;
      }
    }
    if (hasGyro) {
      targetCtx.globalAlpha = gyroAlpha;
      targetCtx.strokeStyle = gyroColor;
      targetCtx.lineWidth = gyroWidth;
      targetCtx.stroke();
    }
  }

  /**
   * Zero-allocation helper returning the exact document-space X midpoint of the
   * column gutter assigned to a given project grid row in serpentine order.
   */
  function getProjRowGutterDocX(rowIdx: number, rightMarginDocX: number): number {
    if (projGutterCount <= 0) return rightMarginDocX;
    if (projHasFullWidthFirstRow && rowIdx <= 0) return rightMarginDocX;
    const multiRow = Math.max(0, projHasFullWidthFirstRow ? rowIdx - 1 : rowIdx);
    if (projGutterCount === 1) return projGutterX[0];
    const period = (projGutterCount - 1) * 2;
    const step = multiRow % period;
    const forwardIdx = step < projGutterCount ? step : period - step;
    const gIdx = projHasFullWidthFirstRow ? projGutterCount - 1 - forwardIdx : forwardIdx;
    return projGutterX[clamp(gIdx, 0, projGutterCount - 1)];
  }

  /**
   * Computes continuous C¹ weighted targets across ALL visible section frames (zero GC).
   * Eliminates winner-takes-all position teleports between adjacent sections by blending
   * position, scale, depth mode (`front-weave`, `behind-flight`, `screen-under`), active
   * screen-plate geometry, and all 8 shape weights smoothly via smoothstep visibility windows.
   */
  function evaluateStageLifecycle(scrollX: number, scrollY: number, isDesktop: boolean): void {
    lifecycleSlots[0].frame = null;
    lifecycleSlots[0].priority = 0;
    lifecycleSlots[1].frame = null;
    lifecycleSlots[1].priority = 0;

    // Smooth margin-first corridor fallback (contributes continuous baseW = 0.08)
    const rawX = sampleCatmullRom(FLIGHT_WAYPOINTS_X, smoothProgress);
    const rawY = sampleCatmullRom(FLIGHT_WAYPOINTS_Y, smoothProgress);
    const mobileHeroBlend = 1 - smoothstep(smoothProgress / 0.1);
    const normX = isDesktop
      ? rawX
      : 0.885 + Math.sin(smoothProgress * Math.PI * 6) * 0.02;
    const normY = isDesktop
      ? rawY
      : (0.32 + (rawY - 0.32) * 0.65) * (1 - mobileHeroBlend) + 0.16 * mobileHeroBlend;
    const baseFlightX = width * normX;
    const baseFlightY = height * normY;

    const baseW = 0.08;
    let totalW = baseW;
    let accX = baseFlightX * baseW;
    let accY = baseFlightY * baseW;
    let accScale = 1.0 * baseW;
    let accFrontW = 0.45 * baseW;
    let accScreenW = 0;
    let gutterWeightAcc = 0;

    let screenRectTotalW = 0;
    let accScrL = 0;
    let accScrT = 0;
    let accScrW = 0;
    let accScrH = 0;
    let accScrR = 0;
    let accScrKindRec = 0;
    let accScrKindContact = 0;

    targetShapeWeights.fill(0);
    const fallbackShape = clamp(
      Math.floor(smoothProgress * ARTIFACT_SHAPE_COUNT),
      0,
      ARTIFACT_SHAPE_COUNT - 1
    );
    targetShapeWeights[fallbackShape] += baseW;
    activeProjRowGapIdx = -1;

    for (let i = 0; i < stageFrames.length; i += 1) {
      const f = stageFrames[i];
      const vx = f.docLeft - scrollX;
      // Pin-aware effective document top (exact before pin, locked during pin, offset after pin)
      const effectiveDocTop =
        f.pinDistance > 0
          ? f.pinSpacerTop +
            clamp(scrollY - (f.pinSpacerTop - f.pinStartOffset), 0, f.pinDistance) +
            f.pinRelTop
          : f.docTop;
      const vy = effectiveDocTop - scrollY;
      const vBottom = vy + f.height;
      if (vBottom < -height * 0.18 || vy > height * 1.18) continue;

      const entryPhase = smoothstep((height * 1.06 - vy) / (height * 0.64));
      const exitPhase = smoothstep((height * 0.52 - vBottom) / (height * 0.62));
      const w = entryPhase * (1 - exitPhase);
      const dwellProgress = clamp(
        (height * 0.45 - vy) / Math.max(1, f.height - height * 0.15),
        0,
        1
      );

      // Keep top-2 slots strictly for subtle Act I/II/III registration marks & gutter filaments
      const entryAct = entryPhase > 0.01 && entryPhase < 0.99 ? Math.sin(entryPhase * Math.PI) : 0;
      const exitAct = exitPhase > 0.01 && exitPhase < 0.99 ? Math.sin(exitPhase * Math.PI) : 0;
      const priority = w * 1.2 + Math.max(entryAct, exitAct) * 0.75;
      if (priority > 0.02) {
        if (priority > lifecycleSlots[0].priority) {
          lifecycleSlots[1].frame = lifecycleSlots[0].frame;
          lifecycleSlots[1].vx = lifecycleSlots[0].vx;
          lifecycleSlots[1].vy = lifecycleSlots[0].vy;
          lifecycleSlots[1].entryPhase = lifecycleSlots[0].entryPhase;
          lifecycleSlots[1].dwellWeight = lifecycleSlots[0].dwellWeight;
          lifecycleSlots[1].dwellProgress = lifecycleSlots[0].dwellProgress;
          lifecycleSlots[1].exitPhase = lifecycleSlots[0].exitPhase;
          lifecycleSlots[1].priority = lifecycleSlots[0].priority;

          lifecycleSlots[0].frame = f;
          lifecycleSlots[0].vx = vx;
          lifecycleSlots[0].vy = vy;
          lifecycleSlots[0].entryPhase = entryPhase;
          lifecycleSlots[0].dwellWeight = w;
          lifecycleSlots[0].dwellProgress = dwellProgress;
          lifecycleSlots[0].exitPhase = exitPhase;
          lifecycleSlots[0].priority = priority;
        } else if (priority > lifecycleSlots[1].priority) {
          lifecycleSlots[1].frame = f;
          lifecycleSlots[1].vx = vx;
          lifecycleSlots[1].vy = vy;
          lifecycleSlots[1].entryPhase = entryPhase;
          lifecycleSlots[1].dwellWeight = w;
          lifecycleSlots[1].dwellProgress = dwellProgress;
          lifecycleSlots[1].exitPhase = exitPhase;
          lifecycleSlots[1].priority = priority;
        }
      }

      if (w <= 0.001) continue;

      let fx = isDesktop ? width * 0.91 : width * 0.89;
      let fy = height * (0.44 + dwellProgress * 0.1);
      let fScale = f.targetScale;
      let fFrontW = f.frontWeight;
      const fScreenW = f.screenWeight;
      let fInGutter = false;

      if (f.sectionId === 'hero') {
        fx = isDesktop ? width * 0.9 : width * 0.885;
        fy = isDesktop ? height * (0.37 + dwellProgress * 0.11) : height * 0.21;
      } else if (f.sectionId === 'about') {
        fx = vx + f.width * 0.5;
        fy = clamp(vy + f.height * 0.5, height * 0.22, height * 0.78);
        fScale = isDesktop ? 1.18 : 0.94;
      } else if (f.sectionId === 'skills') {
        if (skillsHasCrossGutter && width >= 768) {
          const crossPulse = Math.sin(clamp((dwellProgress - 0.34) / 0.32, 0, 1) * Math.PI);
          const swayX =
            Math.sin(dwellProgress * TAU) *
            Math.min(24, skillsGridWidth * 0.032) *
            crossPulse;
          fx = skillsCrossX - scrollX + swayX;
          fy = clamp(
            height * 0.48,
            skillsGridTop - scrollY + 32,
            skillsGridTop + skillsGridHeight - scrollY - 32
          );
          fInGutter = true;
        } else {
          fx = width * 0.89;
          fy = height * (0.42 + dwellProgress * 0.14);
          fScale = 0.68;
          fFrontW = 0.78;
        }
      } else if (f.sectionId === 'experience') {
        fx = isDesktop
          ? vx + f.width * (0.56 + Math.sin(dwellProgress * Math.PI * 1.5) * 0.18)
          : width * 0.54;
        fy = height * (0.45 + Math.cos(dwellProgress * Math.PI) * 0.07);
        fScale = isDesktop ? 1.38 : 1.15;
      } else if (f.sectionId === 'projects') {
        if (isDesktop && projGutterCount >= 1 && projRowGapCount >= 1) {
          // Smooth C¹ continuous serpentine path inside measured column gutters & row gaps
          const docCenterY = scrollY + height * 0.48;
          const rightMarginDocX =
            scrollX +
            clamp(
              Math.max(width * 0.91, projGridLeft + projGridWidth - scrollX + 26),
              width * 0.86,
              width - 48
            );

          let minGapStep = 120;
          for (let r = 1; r < projRowGapCount; r += 1) {
            const diff = projRowGapY[r] - projRowGapY[r - 1];
            if (diff > 10 && diff < minGapStep) minGapStep = diff;
          }
          const band = Math.min(44, minGapStep * 0.42);

          let rowIdx = 0;
          let gapIdx = -1;
          for (let r = 0; r < projRowGapCount; r += 1) {
            if (Math.abs(docCenterY - projRowGapY[r]) <= band) {
              gapIdx = r;
            }
            if (projRowGapY[r] <= docCenterY) {
              rowIdx = r + 1;
            }
          }

          let targetDocX = getProjRowGutterDocX(rowIdx, rightMarginDocX);
          let targetDocY = clamp(docCenterY, projGridTop + 34, projGridTop + projGridHeight - 34);

          if (gapIdx >= 0) {
            const gapY = projRowGapY[gapIdx];
            const u = clamp((docCenterY - (gapY - band)) / (band * 2), 0, 1);
            const xBlend = smoothstep(u);
            const fromX = getProjRowGutterDocX(gapIdx, rightMarginDocX);
            const toX = getProjRowGutterDocX(gapIdx + 1, rightMarginDocX);
            targetDocX = fromX + (toX - fromX) * xBlend;
            const yLock = Math.sin(u * Math.PI);
            targetDocY = docCenterY + (gapY - docCenterY) * yLock;
            activeProjRowGapIdx = gapIdx;
          }

          fx = targetDocX - scrollX;
          fy = targetDocY - scrollY;
          fInGutter = !(projHasFullWidthFirstRow && rowIdx === 0 && gapIdx !== 0);
        } else {
          fx = isDesktop
            ? clamp(Math.max(width * 0.91, vx + f.width + 24), width * 0.87, width - 48)
            : width * 0.89;
          fy = height * (0.44 + dwellProgress * 0.12);
          fScale = 0.64;
          fFrontW = 0.82;
        }
      } else if (f.sectionId === 'recommendations') {
        const spotNorm = pinnedShowcaseActive
          ? 0.14 + pinnedShowcaseProgress * 0.72
          : 0.5 + Math.sin(dwellProgress * Math.PI) * 0.14;
        fx = vx + f.width * spotNorm;
        fy = clamp(vy + f.height * 0.46, height * 0.22, height * 0.78);
        fScale = isDesktop ? 1.24 : 0.94;
      } else if (f.sectionId === 'contact') {
        fx = vx + f.width * 0.5;
        fy = clamp(vy + f.height * 0.5, height * 0.22, height * 0.78);
        fScale = isDesktop ? 1.22 : 0.94;
      } else if (f.depthMode === 'behind-flight') {
        // Education, Articles, Certificates, Evolution: wide sweeping wave behind cards on backCtx
        const phaseOff = i * 0.42;
        fx = isDesktop
          ? vx + f.width * (0.48 + Math.sin(dwellProgress * Math.PI * 1.25 + phaseOff) * 0.22)
          : width * 0.5;
        fy = height * (0.46 + Math.sin(dwellProgress * Math.PI) * 0.06);
        fScale = isDesktop ? 1.32 : 1.12;
      }

      totalW += w;
      accX += fx * w;
      accY += fy * w;
      accScale += fScale * w;
      accFrontW += fFrontW * w;
      accScreenW += fScreenW * w;
      targetShapeWeights[f.shapeIndex] += w;
      if (fInGutter) {
        gutterWeightAcc += w;
      }

      if (fScreenW > 0.1) {
        const scrW = w * fScreenW;
        const scrH = Math.min(f.height, height * 0.86);
        screenRectTotalW += scrW;
        accScrL += vx * scrW;
        accScrT += vy * scrW;
        accScrW += f.width * scrW;
        accScrH += scrH * scrW;
        accScrR += f.radius * scrW;
        if (f.sectionId === 'recommendations') {
          accScrKindRec += scrW;
        } else if (f.sectionId === 'contact') {
          accScrKindContact += scrW;
        }
      }
    }

    const invTotal = 1 / totalW;
    targetArtX = accX * invTotal;
    targetArtY = accY * invTotal;
    targetArtScale = accScale * invTotal;
    targetFrontWeight = clamp(accFrontW * invTotal, 0, 1);
    targetScreenWeight = clamp(accScreenW * invTotal, 0, 1);
    inSafeGutter = gutterWeightAcc * invTotal > 0.45;

    for (let k = 0; k < ARTIFACT_SHAPE_COUNT; k += 1) {
      targetShapeWeights[k] *= invTotal;
    }

    if (screenRectTotalW > 0.001) {
      const invScr = 1 / screenRectTotalW;
      targetScrX = accScrL * invScr;
      targetScrY = accScrT * invScr;
      targetScrW = accScrW * invScr;
      targetScrH = accScrH * invScr;
      targetScrR = accScrR * invScr;
      targetScrKindRec = accScrKindRec * invScr;
      targetScrKindContact = accScrKindContact * invScr;
    }

    // Apply deterministic video detour on targetArtX BEFORE exponential damping so video avoidance is C¹ smooth
    const estRadius =
      (isDesktop ? Math.min(width, height) * 0.125 : Math.min(34, width * 0.085)) *
      targetArtScale;
    const safeMargin = estRadius * 1.6 + 20;
    for (let i = 0; i < videoExcludeTargets.length; i += 1) {
      const vt = videoExcludeTargets[i];
      const vx = vt.left - scrollX;
      const vy = vt.top - scrollY;
      if (vy + vt.height < -safeMargin || vy > height + safeMargin) continue;

      const vCenterY = vy + vt.height * 0.5;
      const yDist = Math.abs(targetArtY - vCenterY);
      const yReach = vt.height * 0.5 + safeMargin;
      if (yDist < yReach) {
        const proximity = smoothstep(1 - yDist / yReach);
        const rightClearX = Math.min(width - estRadius * 0.85, vx + vt.width + estRadius * 1.25);
        const targetAvoidX =
          rightClearX > vx + vt.width * 0.78
            ? rightClearX
            : Math.max(estRadius * 0.85, vx - estRadius * 1.15);
        const isRightDetour = targetAvoidX > vx + vt.width * 0.5;
        if (
          isRightDetour
            ? targetArtX > vx - safeMargin && targetArtX < targetAvoidX
            : targetArtX > targetAvoidX && targetArtX < vx + vt.width + safeMargin
        ) {
          targetArtX += (targetAvoidX - targetArtX) * proximity;
        }
      }
    }

    const primary = lifecycleSlots[0];
    if (primary.frame) {
      lastLifecycleKind = primary.frame.kind;
      lastEntryPhase = primary.entryPhase;
      lastDwellWeight = primary.dwellWeight;
      lastExitPhase = primary.exitPhase;
    } else {
      lastLifecycleKind = 'none';
      lastEntryPhase = 0;
      lastDwellWeight = 0;
      lastExitPhase = 0;
    }
  }

  /**
   * Renders the Luminous Architectural Screen-Under Mode directly on `backCtx` (z-0,
   * strictly underneath `<main>`!). Strictly <= 2 batched draw calls, hex palette +
   * `globalAlpha` only (zero `shadowBlur`, zero gradients, zero `rgba()` strings, zero GC).
   */
  function drawScreenPlateMode(isDesktop: boolean): void {
    if (smoothScreenWeight <= 0.02 || smoothScrW <= 24 || smoothScrH <= 24) return;

    const sw = smoothScreenWeight;
    const pad = isDesktop ? 16 : 9;
    const sx = smoothScrX - pad;
    const sy = smoothScrY - pad;
    const bw = smoothScrW + pad * 2;
    const bh = smoothScrH + pad * 2;
    const br = smoothScrR + pad * 0.45;
    const cornerArm = Math.min(isDesktop ? 28 : 16, bw * 0.09, bh * 0.14);

    // Draw Call 1 (backCtx z-0): Luminous screen bezel + inner frame + corner L-brackets + perspective grid
    ctx!.beginPath();
    roundedRectPath(ctx!, sx, sy, bw, bh, br);
    const innerPad = isDesktop ? 6 : 4;
    if (bw > innerPad * 4 && bh > innerPad * 4) {
      roundedRectPath(
        ctx!,
        sx + innerPad,
        sy + innerPad,
        bw - innerPad * 2,
        bh - innerPad * 2,
        Math.max(4, br - innerPad * 0.6)
      );
    }
    traceCornerRegistrationMarks(ctx!, sx - 5, sy - 5, bw + 10, bh + 10, cornerArm);

    // Subtle flattened architectural perspective grid lines extending cleanly across plate
    const vCols = isDesktop ? 6 : 4;
    for (let c = 1; c < vCols; c += 1) {
      const gx = sx + (bw * c) / vCols;
      ctx!.moveTo(gx, sy + 2);
      ctx!.lineTo(gx, sy + bh - 2);
    }
    const hRows = isDesktop ? 4 : 3;
    for (let r = 1; r < hRows; r += 1) {
      const gy = sy + (bh * r) / hRows;
      ctx!.moveTo(sx + 2, gy);
      ctx!.lineTo(sx + bw - 2, gy);
    }

    ctx!.globalAlpha = sw * (isLightTheme ? 0.34 : 0.46);
    ctx!.strokeStyle = colors.ribbonPrimary;
    ctx!.lineWidth = isDesktop ? 1.35 : 1.05;
    ctx!.stroke();

    // Draw Call 2 (backCtx z-0): Section-specific luminous stage accent
    ctx!.beginPath();
    let hasAccent = false;

    // Recommendations: sweeping vertical Cinema Spotlight Aperture beam + glowing rail synced 1:1 to pinnedShowcaseProgress
    if (smoothScrKindRec > 0.05) {
      const beamNorm = pinnedShowcaseActive
        ? 0.08 + pinnedShowcaseProgress * 0.84
        : 0.5 + Math.sin(idleTime * 0.65) * 0.24;
      const beamX = sx + bw * beamNorm;
      const beamHalf = isDesktop ? Math.min(86, bw * 0.075) : Math.min(44, bw * 0.08);
      const railY = sy + bh + (isDesktop ? 8 : 5);
      const topRailY = sy - (isDesktop ? 8 : 5);

      // Sweeping vertical aperture flanks + center focal reticle
      ctx!.moveTo(beamX, topRailY);
      ctx!.lineTo(beamX, railY);
      ctx!.moveTo(beamX - beamHalf, sy - 2);
      ctx!.lineTo(beamX - beamHalf, sy + bh + 2);
      ctx!.moveTo(beamX + beamHalf, sy - 2);
      ctx!.lineTo(beamX + beamHalf, sy + bh + 2);

      // Horizontal stage rail track + glowing active travel span
      ctx!.moveTo(sx + cornerArm, topRailY);
      ctx!.lineTo(beamX, topRailY);
      ctx!.moveTo(sx + cornerArm, railY);
      ctx!.lineTo(beamX, railY);

      // Caliper ticks framing the active spotlight aperture
      const cal = isDesktop ? 9 : 6;
      ctx!.moveTo(beamX - cal, topRailY - 3);
      ctx!.lineTo(beamX + cal, topRailY - 3);
      ctx!.moveTo(beamX - cal, railY + 3);
      ctx!.lineTo(beamX + cal, railY + 3);
      hasAccent = true;
    }

    // Contact: counter-rotating precision astrolabe docking rings + cardinal docking ticks
    if (smoothScrKindContact > 0.05) {
      const cx = sx + bw * 0.5;
      const cy = sy + bh * 0.5;
      const padR = Math.min(bw, bh) * 0.56;
      const sides = isDesktop ? 16 : 10;

      traceFacetedPortalRing(ctx!, cx, cy, padR, sides, idleTime * 0.28, 0.34, 0.16);
      traceFacetedPortalRing(ctx!, cx, cy, padR * 0.74, sides, -idleTime * 0.36, 0.48, -0.22);

      // 4 cardinal docking crosshairs protruding beyond the Contact bezel
      const tickOut = isDesktop ? 18 : 11;
      ctx!.moveTo(cx, sy - tickOut);
      ctx!.lineTo(cx, sy + 6);
      ctx!.moveTo(cx, sy + bh - 6);
      ctx!.lineTo(cx, sy + bh + tickOut);
      ctx!.moveTo(sx - tickOut, cy);
      ctx!.lineTo(sx + 6, cy);
      ctx!.moveTo(sx + bw - 6, cy);
      ctx!.lineTo(sx + bw + tickOut, cy);
      hasAccent = true;
    }

    // About Console (default screen-under): subtle architectural side calibration ticks
    const aboutShare = Math.max(0, 1 - smoothScrKindRec - smoothScrKindContact);
    if (aboutShare > 0.15) {
      const tickCount = isDesktop ? 6 : 4;
      const tickLen = isDesktop ? 11 : 7;
      for (let t = 1; t < tickCount; t += 1) {
        const tx = sx + (bw * t) / tickCount;
        ctx!.moveTo(tx, sy - tickLen);
        ctx!.lineTo(tx, sy - 2);
        ctx!.moveTo(tx, sy + bh + 2);
        ctx!.lineTo(tx, sy + bh + tickLen);
      }
      hasAccent = true;
    }

    if (hasAccent) {
      ctx!.globalAlpha = sw * (isLightTheme ? 0.46 : 0.62);
      ctx!.strokeStyle =
        smoothScrKindContact > 0.5 ? colors.pulseColor : colors.artifactGyroFront;
      ctx!.lineWidth = isDesktop ? 1.85 : 1.35;
      ctx!.stroke();
    }

    ctx!.globalAlpha = 1;
  }

  /**
   * Renders the Artistic 3-Act Section Lifecycle:
   * - Act I (Unfold/Fold): architectural wireframe screen frame unfolding from artifact -> section perimeter
   * - Act II (Gutter Levitation): luminous inter-card gap filaments & intersection node glints
   * - Act III (Gather/Re-Expand): 4 converging collector filaments + collapsing corner brackets
   * Strictly batched: 1 draw call on backCtx (z-0) + 1 draw call on frontCtx (z-20, video-clipped).
   */
  function drawStageLifecycle(scrollX: number, scrollY: number, isDesktop: boolean): void {
    const ox = lastArtCenterX;
    const oy = lastArtCenterY;
    const startSize = isDesktop ? 44 : 28;
    const cornerArmBase = isDesktop ? 22 : 14;

    let hasBack = false;
    let hasFront = false;
    let maxBackAlpha = 0;
    let maxFrontAlpha = 0;

    ctx!.beginPath();
    if (frontCtx) {
      frontCtx.beginPath();
    }

    for (let s = 0; s < 2; s += 1) {
      const slot = lifecycleSlots[s];
      const f = slot.frame;
      if (!f) continue;

      // Clamp very tall sections (e.g. #projects) to a crisp viewport-scale architectural aperture
      const frameW = f.width;
      const frameH = Math.min(f.height, height * 0.88);
      const frameX = slot.vx;
      const entryFrameY = slot.vy;
      const exitFrameY = slot.vy + f.height - frameH;

      // ACT I: Unfold / Fold Architectural Screen Frame
      if (slot.entryPhase > 0.02 && slot.entryPhase < 0.98) {
        const u = slot.entryPhase;
        const vis = Math.sin(u * Math.PI);
        const curW = startSize + (frameW - startSize) * u;
        const curH = startSize + (frameH - startSize) * u;
        const targetCx = frameX + frameW * 0.5;
        const targetCy = entryFrameY + frameH * 0.5;
        const curCx = ox + (targetCx - ox) * u;
        const curCy = oy + (targetCy - oy) * u;
        const curR = 6 + (f.radius - 6) * u;
        const curRot = (1 - u) * (s === 0 ? 0.18 : -0.18);

        // Luminous depth frame + 4 perspective projection rails on backCtx
        traceMorphPrismFrame(ctx!, curCx, curCy, curW, curH, curR, curRot);
        const railWeight = 1 - u * 0.7;
        const lx = curCx - curW * 0.5;
        const rx = curCx + curW * 0.5;
        const ty = curCy - curH * 0.5;
        const by = curCy + curH * 0.5;
        ctx!.moveTo(ox + (lx - ox) * (1 - railWeight), oy + (ty - oy) * (1 - railWeight));
        ctx!.lineTo(lx, ty);
        ctx!.moveTo(ox + (rx - ox) * (1 - railWeight), oy + (ty - oy) * (1 - railWeight));
        ctx!.lineTo(rx, ty);
        ctx!.moveTo(ox + (rx - ox) * (1 - railWeight), oy + (by - oy) * (1 - railWeight));
        ctx!.lineTo(rx, by);
        ctx!.moveTo(ox + (lx - ox) * (1 - railWeight), oy + (by - oy) * (1 - railWeight));
        ctx!.lineTo(lx, by);
        hasBack = true;
        maxBackAlpha = Math.max(maxBackAlpha, vis * (isLightTheme ? 0.34 : 0.44));

        // Crisp outer corner registration brackets on frontCtx (strictly outside text & video cutout)
        if (frontCtx && !f.isVideoExclude) {
          const pad = isDesktop ? 6 : 4;
          const arm = Math.min(cornerArmBase, curW * 0.14, curH * 0.18);
          traceCornerRegistrationMarks(
            frontCtx,
            lx - pad,
            ty - pad,
            curW + pad * 2,
            curH + pad * 2,
            arm
          );
          hasFront = true;
          maxFrontAlpha = Math.max(maxFrontAlpha, vis * (isLightTheme ? 0.48 : 0.58));
        }
      }

      // ACT II: Luminous Inter-Card Gutter Filaments & Cross-Gutter Guides
      if (slot.dwellWeight > 0.08) {
        const dw = slot.dwellWeight;
        if (f.kind === 'projects-grid' && isDesktop && projGutterCount >= 1) {
          const gridTopV = Math.max(12, projGridTop - scrollY);
          const gridBotV = Math.min(height - 12, projGridTop + projGridHeight - scrollY);
          const multiStartY =
            projHasFullWidthFirstRow && projRowGapCount > 0
              ? Math.max(gridTopV, projRowGapY[0] - scrollY)
              : gridTopV;

          if (gridBotV > multiStartY + 12) {
            for (let g = 0; g < projGutterCount; g += 1) {
              const gx = projGutterX[g] - scrollX;
              ctx!.moveTo(gx, multiStartY);
              ctx!.lineTo(gx, gridBotV);
            }
            hasBack = true;
            maxBackAlpha = Math.max(maxBackAlpha, dw * (isLightTheme ? 0.22 : 0.3));
          }

          for (let r = 0; r < projRowGapCount; r += 1) {
            const gy = projRowGapY[r] - scrollY;
            if (gy < -16 || gy > height + 16) continue;
            const leftV = projGridLeft - scrollX;
            const rightV = projGridLeft + projGridWidth - scrollX;
            const isNearCrystal = Math.abs(gy - oy) < 160 || r === activeProjRowGapIdx;
            if (isNearCrystal) {
              ctx!.moveTo(leftV, gy);
              ctx!.lineTo(rightV, gy);
              hasBack = true;
              maxBackAlpha = Math.max(maxBackAlpha, dw * (isLightTheme ? 0.24 : 0.34));
            }
            // Ultra-faint intersection node glints strictly inside inter-card gaps
            if (frontCtx) {
              const crossR = r === activeProjRowGapIdx ? 5.5 : 3.5;
              for (let g = 0; g < projGutterCount; g += 1) {
                const gx = projGutterX[g] - scrollX;
                frontCtx.moveTo(gx - crossR, gy);
                frontCtx.lineTo(gx + crossR, gy);
                frontCtx.moveTo(gx, gy - crossR);
                frontCtx.lineTo(gx, gy + crossR);
                hasFront = true;
                maxFrontAlpha = Math.max(maxFrontAlpha, dw * (isLightTheme ? 0.34 : 0.42));
              }
            }
          }
        } else if (f.kind === 'grid-2x2' && skillsHasCrossGutter && width >= 768) {
          const cx = skillsCrossX - scrollX;
          const cy = skillsCrossY - scrollY;
          const topV = Math.max(0, skillsGridTop - scrollY);
          const botV = Math.min(height, skillsGridTop + skillsGridHeight - scrollY);
          const leftV = skillsGridLeft - scrollX;
          const rightV = skillsGridLeft + skillsGridWidth - scrollX;

          if (botV > topV) {
            ctx!.moveTo(cx, topV);
            ctx!.lineTo(cx, botV);
            if (cy >= -12 && cy <= height + 12) {
              ctx!.moveTo(leftV, cy);
              ctx!.lineTo(rightV, cy);
            }
            hasBack = true;
            maxBackAlpha = Math.max(maxBackAlpha, dw * (isLightTheme ? 0.24 : 0.34));
          }

          if (frontCtx && cy >= -12 && cy <= height + 12) {
            const nodeR = 5.5;
            frontCtx.moveTo(cx, cy - nodeR);
            frontCtx.lineTo(cx + nodeR, cy);
            frontCtx.lineTo(cx, cy + nodeR);
            frontCtx.lineTo(cx - nodeR, cy);
            frontCtx.closePath();
            hasFront = true;
            maxFrontAlpha = Math.max(maxFrontAlpha, dw * (isLightTheme ? 0.4 : 0.5));
          }
        }
      }

      // ACT III: Gather Departing Section (4 Converging Collector Filaments + Collapsing Brackets)
      if (slot.exitPhase > 0.02 && slot.exitPhase < 0.98) {
        const g = slot.exitPhase;
        const gVis = Math.sin(g * Math.PI);
        const keep = 1 - g;
        const curW = startSize + (frameW - startSize) * keep;
        const curH = startSize + (frameH - startSize) * keep;
        const srcCx = frameX + frameW * 0.5;
        const srcCy = exitFrameY + frameH * 0.5;
        const curCx = ox + (srcCx - ox) * keep;
        const curCy = oy + (srcCy - oy) * keep;
        const lx = curCx - curW * 0.5;
        const rx = curCx + curW * 0.5;
        const ty = curCy - curH * 0.5;
        const by = curCy + curH * 0.5;

        // 4 converging collector filaments pulling from section corners back into the artifact
        const tail = g * 0.65;
        ctx!.moveTo(lx + (ox - lx) * tail, ty + (oy - ty) * tail);
        ctx!.lineTo(ox, oy);
        ctx!.moveTo(rx + (ox - rx) * tail, ty + (oy - ty) * tail);
        ctx!.lineTo(ox, oy);
        ctx!.moveTo(rx + (ox - rx) * tail, by + (oy - by) * tail);
        ctx!.lineTo(ox, oy);
        ctx!.moveTo(lx + (ox - lx) * tail, by + (oy - by) * tail);
        ctx!.lineTo(ox, oy);
        traceMorphPrismFrame(ctx!, curCx, curCy, curW, curH, 6 + (f.radius - 6) * keep, g * 0.2);
        hasBack = true;
        maxBackAlpha = Math.max(maxBackAlpha, gVis * (isLightTheme ? 0.36 : 0.48));

        // 4 collapsing corner brackets shrinking back into the crystal
        if (frontCtx && !f.isVideoExclude) {
          const arm = Math.min(cornerArmBase * (0.45 + 0.55 * keep), curW * 0.16, curH * 0.2);
          traceCornerRegistrationMarks(frontCtx, lx - 4, ty - 4, curW + 8, curH + 8, arm);
          hasFront = true;
          maxFrontAlpha = Math.max(maxFrontAlpha, gVis * (isLightTheme ? 0.5 : 0.62));
        }
      }
    }

    const screenMod = 1 - smoothScreenWeight * 0.62;
    if (hasBack && maxBackAlpha > 0.006) {
      ctx!.globalAlpha = maxBackAlpha * screenMod;
      ctx!.strokeStyle = colors.ribbonPrimary;
      ctx!.lineWidth = isDesktop ? 1.2 : 0.95;
      ctx!.stroke();
      ctx!.globalAlpha = 1;
    }

    if (frontCtx && hasFront && maxFrontAlpha > 0.006) {
      // Attenuate foreground lifecycle marks slightly when crystal is ghosting near text or under screen plate
      const frontMod = (0.35 + 0.65 * frontReadabilityAlpha) * (0.4 + 0.6 * screenMod);
      frontCtx.globalAlpha = maxFrontAlpha * frontMod;
      frontCtx.strokeStyle = colors.artifactGyroFront;
      frontCtx.lineWidth = isDesktop ? 1.35 : 1.1;
      frontCtx.stroke();
      frontCtx.globalAlpha = 1;
    }
  }

  /**
   * Projects and renders the Heroic Traveling Volumetric 3D Faceted Artifact.
   * Uses frame-rate-independent exponential damping across C¹ continuous weighted targets
   * and blends all 18 vertices smoothly across 8 section-specific silhouettes & 3 depth modes:
   * - `behind-flight`: smoothFrontWeight ~ 0 -> flies grandly behind cards on backCtx (z-0)
   * - `screen-under`:  smoothScreenWeight -> 1 -> flattens face-on into glowing screen plate on backCtx
   * - `front-weave`:   smoothFrontWeight ~ 0.88-0.92 -> true Z-depth split across backCtx & frontCtx
   * Strictly batched: 2 facet fill buckets + 1 wireframe stroke + 1 gyro stroke per layer.
   */
  function drawTravelingArtifact(
    dt: number,
    scrollX: number,
    scrollY: number,
    isDesktop: boolean
  ): void {
    const damp = 1 - Math.exp(-8.5 * dt);
    if (!hasSmoothInit || needsSmoothSnap) {
      smoothArtX = targetArtX;
      smoothArtY = targetArtY;
      smoothArtScale = targetArtScale;
      smoothFrontWeight = targetFrontWeight;
      smoothScreenWeight = targetScreenWeight;
      smoothScrX = targetScrX;
      smoothScrY = targetScrY;
      smoothScrW = targetScrW;
      smoothScrH = targetScrH;
      smoothScrR = targetScrR;
      smoothScrKindRec = targetScrKindRec;
      smoothScrKindContact = targetScrKindContact;
      for (let k = 0; k < ARTIFACT_SHAPE_COUNT; k += 1) {
        smoothShapeWeights[k] = targetShapeWeights[k];
      }
      hasSmoothInit = true;
      needsSmoothSnap = false;
    } else {
      const posDamp = 1 - Math.exp(-6.8 * dt);
      let stepX = (targetArtX - smoothArtX) * posDamp;
      let stepY = (targetArtY - smoothArtY) * posDamp;
      const stepDist = Math.hypot(stepX, stepY);
      const maxPosStep = (isDesktop ? 1350 : 900) * dt;
      if (stepDist > maxPosStep && stepDist > 0.001) {
        const ratio = maxPosStep / stepDist;
        stepX *= ratio;
        stepY *= ratio;
      }
      smoothArtX += stepX;
      smoothArtY += stepY;
      smoothArtScale += (targetArtScale - smoothArtScale) * damp;
      smoothFrontWeight += (targetFrontWeight - smoothFrontWeight) * damp;
      smoothScreenWeight += (targetScreenWeight - smoothScreenWeight) * damp;
      if (targetScrW > 20 && targetScrH > 20) {
        if (smoothScrW <= 20 || smoothScreenWeight <= 0.02) {
          smoothScrX = targetScrX;
          smoothScrY = targetScrY;
          smoothScrW = targetScrW;
          smoothScrH = targetScrH;
          smoothScrR = targetScrR;
          smoothScrKindRec = targetScrKindRec;
          smoothScrKindContact = targetScrKindContact;
        } else {
          smoothScrX += (targetScrX - smoothScrX) * damp;
          smoothScrY += (targetScrY - smoothScrY) * damp;
          smoothScrW += (targetScrW - smoothScrW) * damp;
          smoothScrH += (targetScrH - smoothScrH) * damp;
          smoothScrR += (targetScrR - smoothScrR) * damp;
          smoothScrKindRec += (targetScrKindRec - smoothScrKindRec) * damp;
          smoothScrKindContact += (targetScrKindContact - smoothScrKindContact) * damp;
        }
      } else {
        smoothScrKindRec += (targetScrKindRec - smoothScrKindRec) * damp;
        smoothScrKindContact += (targetScrKindContact - smoothScrKindContact) * damp;
      }
      for (let k = 0; k < ARTIFACT_SHAPE_COUNT; k += 1) {
        smoothShapeWeights[k] += (targetShapeWeights[k] - smoothShapeWeights[k]) * damp;
      }
    }

    // Track dominant shape index for telemetry (zero allocations)
    let bestShape = 0;
    let bestWeight = -1;
    for (let k = 0; k < ARTIFACT_SHAPE_COUNT; k += 1) {
      if (smoothShapeWeights[k] > bestWeight) {
        bestWeight = smoothShapeWeights[k];
        bestShape = k;
      }
    }
    activeShapeIdx = bestShape;

    const parallaxMod = 1 - smoothScreenWeight * 0.65;
    const parallaxX = isDesktop ? smoothPointerX * 16 * parallaxMod : 0;
    const parallaxY = isDesktop ? smoothPointerY * 12 * parallaxMod : 0;
    const hoverBobY =
      Math.sin(idleTime * 1.55) *
      (isDesktop ? 6.5 : 3.5) *
      (1 - (inSafeGutter ? 0.55 : 0)) *
      (1 - smoothScreenWeight * 0.72);
    const breathScale = 1 + Math.sin(idleTime * 1.55) * 0.022;

    let artCenterX = smoothArtX + parallaxX;
    const artCenterY = smoothArtY + parallaxY + hoverBobY;

    const pulseScale = pulsePhase > 0 ? 1 + Math.sin(pulsePhase * Math.PI) * 0.16 : 1;
    const surgeEnvelope = portalSurge > 0 ? Math.sin(Math.pow(portalSurge, 0.55) * Math.PI) : 0;
    const surgeScale = 1 + surgeEnvelope * 0.2;
    const baseArtSize = isDesktop ? Math.min(width, height) * 0.125 : Math.min(34, width * 0.085);
    const artRadius = baseArtSize * smoothArtScale * pulseScale * surgeScale * breathScale;

    // Text-Safe Proximity Repulsion & Auto-Ghosting (O(N) zero-GC scan over cached [data-text-safe] boxes)
    const textPad = isDesktop ? 18 : 10;
    const probeReach = artRadius * 1.15;
    let maxTextOverlap = 0;
    let targetRepelX = 0;
    const allowRepel = !inSafeGutter && smoothFrontWeight > 0.25 && smoothScreenWeight < 0.35;

    for (let i = 0; i < textSafeCount; i += 1) {
      const off = i * 4;
      const bx = textSafeBoxes[off] - scrollX;
      const by = textSafeBoxes[off + 1] - scrollY;
      const bw = textSafeBoxes[off + 2];
      const bh = textSafeBoxes[off + 3];

      if (by + bh + textPad < artCenterY - probeReach || by - textPad > artCenterY + probeReach) {
        continue;
      }

      const leftP = bx - textPad;
      const rightP = bx + bw + textPad;
      const topP = by - textPad;
      const botP = by + bh + textPad;
      const closestX = clamp(artCenterX, leftP, rightP);
      const closestY = clamp(artCenterY, topP, botP);
      const dist = Math.hypot(artCenterX - closestX, artCenterY - closestY);

      if (dist < probeReach) {
        const overlap = smoothstep(1 - dist / probeReach);
        if (overlap > maxTextOverlap) {
          maxTextOverlap = overlap;
        }
        if (allowRepel) {
          const boxCenterX = bx + bw * 0.5;
          const pushDir = isDesktop
            ? artCenterX >= boxCenterX - 24
              ? 1
              : -1
            : artCenterX >= boxCenterX
              ? 1
              : -1;
          const nudge = pushDir * overlap * (isDesktop ? 42 : 20);
          if (Math.abs(nudge) > Math.abs(targetRepelX)) {
            targetRepelX = nudge;
          }
        }
      }
    }

    const repelLerp = 1 - Math.exp(-8.0 * dt);
    smoothRepelX +=
      (clamp(targetRepelX, -(isDesktop ? 56 : 24), isDesktop ? 56 : 24) - smoothRepelX) *
      repelLerp;
    artCenterX = clamp(artCenterX + smoothRepelX, artRadius * 0.55, width - artRadius * 0.55);

    const overlapLerp = 1 - Math.exp(-10.0 * dt);
    smoothTextOverlap += (maxTextOverlap - smoothTextOverlap) * overlapLerp;
    frontReadabilityAlpha = 1 - smoothTextOverlap * 0.89;
    const behindBoost = (1 - smoothFrontWeight) * (1 - smoothScreenWeight) * 0.34;
    const backReadabilityAlpha = (0.82 + 0.18 * (1 - smoothTextOverlap)) * (1 + behindBoost);

    lastArtCenterX = artCenterX;
    lastArtCenterY = artCenterY;
    lastArtRadius = artRadius;
    hasArtifactFrame = true;

    // Velocity-reactive 3-axis rotation; aligns calmly face-on when flattening into `screen-under` plate
    const spinFlatten = 1 - smoothScreenWeight * 0.82;
    const aRotY =
      (artifactSpin + smoothProgress * Math.PI * 4.4) * spinFlatten +
      smoothPointerX * 0.42 +
      Math.sin(idleTime * 0.9) * 0.14 * smoothScreenWeight;
    const aRotX =
      (0.36 + Math.sin(smoothProgress * Math.PI * 3.5 + artifactSpin * 0.45) * 0.52) *
        spinFlatten -
      smoothPointerY * 0.32 +
      Math.cos(idleTime * 0.7) * 0.1 * smoothScreenWeight;
    const aRotZ =
      Math.cos(smoothProgress * Math.PI * 2.5 + artifactSpin * 0.25) * 0.32 * spinFlatten;

    const cY = Math.cos(aRotY);
    const sY = Math.sin(aRotY);
    const cX = Math.cos(aRotX);
    const sX = Math.sin(aRotX);
    const cZ = Math.cos(aRotZ);
    const sZ = Math.sin(aRotZ);
    const fov = 3.6;

    // 1. Project all 18 unified vertices by directly blending across all 8 shape weights (zero popping!)
    const w0 = smoothShapeWeights[0];
    const w1 = smoothShapeWeights[1];
    const w2 = smoothShapeWeights[2];
    const w3 = smoothShapeWeights[3];
    const w4 = smoothShapeWeights[4];
    const w5 = smoothShapeWeights[5];
    const w6 = smoothShapeWeights[6];
    const w7 = smoothShapeWeights[7];
    const f0 = artifactForms[0];
    const f1 = artifactForms[1];
    const f2 = artifactForms[2];
    const f3 = artifactForms[3];
    const f4 = artifactForms[4];
    const f5 = artifactForms[5];
    const f6 = artifactForms[6];
    const f7 = artifactForms[7];

    for (let i = 0; i < ARTIFACT_VERTEX_COUNT; i += 1) {
      const mx =
        f0[i].x * w0 +
        f1[i].x * w1 +
        f2[i].x * w2 +
        f3[i].x * w3 +
        f4[i].x * w4 +
        f5[i].x * w5 +
        f6[i].x * w6 +
        f7[i].x * w7;
      const my =
        f0[i].y * w0 +
        f1[i].y * w1 +
        f2[i].y * w2 +
        f3[i].y * w3 +
        f4[i].y * w4 +
        f5[i].y * w5 +
        f6[i].y * w6 +
        f7[i].y * w7;
      const mz =
        f0[i].z * w0 +
        f1[i].z * w1 +
        f2[i].z * w2 +
        f3[i].z * w3 +
        f4[i].z * w4 +
        f5[i].z * w5 +
        f6[i].z * w6 +
        f7[i].z * w7;

      const x1 = mx * cY + mz * sY;
      const z1 = -mx * sY + mz * cY;
      const y2 = my * cX - z1 * sX;
      const z2 = my * sX + z1 * cX;
      const x3 = x1 * cZ - y2 * sZ;
      const y3 = x1 * sZ + y2 * cZ;

      const persp = fov / (fov + z2 + 1.4);
      artRotX[i] = x3;
      artRotY[i] = y3;
      artRotZ[i] = z2;
      artProjX[i] = artCenterX + x3 * artRadius * persp;
      artProjY[i] = artCenterY + y3 * artRadius * persp;
    }

    // 2. Classify all 32 facets by Z-depth layer & Lambertian light bucket
    // In `behind-flight` / `screen-under` (low smoothFrontWeight), route all facets to backCtx so the
    // full solid 3D silhouette renders completely behind the section without missing front faces!
    const routeAllBack = smoothFrontWeight < 0.22;
    const { facetA, facetB, facetC } = artifactTopo;

    let hasBackShadow = false;
    let hasBackLit = false;
    let hasFrontShadow = false;
    let hasFrontLit = false;

    for (let f = 0; f < ARTIFACT_FACET_COUNT; f += 1) {
      const ia = facetA[f];
      const ib = facetB[f];
      const ic = facetC[f];

      const ax = artRotX[ia];
      const ay = artRotY[ia];
      const az = artRotZ[ia];
      const bx = artRotX[ib];
      const by = artRotY[ib];
      const bz = artRotZ[ib];
      const cx = artRotX[ic];
      const cy = artRotY[ic];
      const cz = artRotZ[ic];

      const avgZ = (az + bz + cz) / 3;
      const isFront = !routeAllBack && avgZ <= 0 ? 1 : 0;

      // Outward-oriented facet normal
      const e1x = bx - ax;
      const e1y = by - ay;
      const e1z = bz - az;
      const e2x = cx - ax;
      const e2y = cy - ay;
      const e2z = cz - az;
      let nx = e1y * e2z - e1z * e2y;
      let ny = e1z * e2x - e1x * e2z;
      let nz = e1x * e2y - e1y * e2x;

      const centroidDot = nx * (ax + bx + cx) + ny * (ay + by + cy) + nz * (az + bz + cz);
      if (centroidDot < 0) {
        nx = -nx;
        ny = -ny;
        nz = -nz;
      }

      const nLen = Math.hypot(nx, ny, nz) || 1;
      const ndotl = (nx * LIGHT_X + ny * LIGHT_Y + nz * LIGHT_Z) / nLen;
      const isLit = ndotl > 0.2 ? 1 : 0;

      artFacetLayer[f] = isFront;
      artFacetLit[f] = isLit;

      if (isFront) {
        if (isLit) hasFrontLit = true;
        else hasFrontShadow = true;
      } else {
        if (isLit) hasBackLit = true;
        else hasBackShadow = true;
      }
    }

    // 3. Project twin tilted gyroscopic orbital rings (adaptive sample budget, zero GC)
    const gyroSamples = isDesktop ? GYRO_SAMPLES_DESKTOP : GYRO_SAMPLES_MOBILE;
    projectGyroRing(
      gyro1X,
      gyro1Y,
      gyro1Z,
      gyroSamples,
      1.32,
      artifactSpin * 1.35 + smoothProgress * 5.2,
      0.68 + Math.sin(smoothProgress * Math.PI * 3) * 0.24,
      0.42,
      cY,
      sY,
      cX,
      sX,
      fov,
      artCenterX,
      artCenterY,
      artRadius
    );
    projectGyroRing(
      gyro2X,
      gyro2Y,
      gyro2Z,
      gyroSamples,
      1.48,
      -artifactSpin * 1.05 - smoothProgress * 3.8,
      -0.82 + Math.cos(smoothProgress * Math.PI * 2.5) * 0.22,
      -0.56,
      cY,
      sY,
      cX,
      sX,
      fov,
      artCenterX,
      artCenterY,
      artRadius
    );

    // 4. BACK LAYER (`backCtx`, z-0, BEHIND <main> divs)
    drawArtifactLayer(
      ctx!,
      0,
      gyroSamples,
      hasBackShadow,
      hasBackLit,
      clamp((isLightTheme ? 0.08 : 0.1) * backReadabilityAlpha, 0, 0.22),
      clamp((isLightTheme ? 0.12 : 0.15) * backReadabilityAlpha, 0, 0.28),
      colors.artifactWireBack,
      clamp((isLightTheme ? 0.56 : 0.62) * backReadabilityAlpha, 0, 0.85),
      isDesktop ? 1.2 : 0.95,
      colors.artifactGyroBack,
      clamp((isLightTheme ? 0.52 : 0.58) * backReadabilityAlpha, 0, 0.82),
      isDesktop ? 1.25 : 1.0
    );

    // When routing full silhouette behind cards (`behind-flight` / `screen-under`), draw front-facing
    // edges & gyro halves on `backCtx` as well so the behind-section sculpture is 100% complete!
    if (routeAllBack) {
      const { edgeA: aEdgeA, edgeB: aEdgeB, edgeCount: aEdgeCount } = artifactTopo;
      ctx!.beginPath();
      let hasFrontOnBackEdges = false;
      for (let e = 0; e < aEdgeCount; e += 1) {
        const a = aEdgeA[e];
        const b = aEdgeB[e];
        if ((artRotZ[a] + artRotZ[b]) * 0.5 <= 0) {
          ctx!.moveTo(artProjX[a], artProjY[a]);
          ctx!.lineTo(artProjX[b], artProjY[b]);
          hasFrontOnBackEdges = true;
        }
      }
      if (hasFrontOnBackEdges) {
        ctx!.globalAlpha = clamp((isLightTheme ? 0.58 : 0.66) * backReadabilityAlpha, 0, 0.88);
        ctx!.strokeStyle = colors.artifactWireFront;
        ctx!.lineWidth = isDesktop ? 1.45 : 1.15;
        ctx!.stroke();
      }

      ctx!.beginPath();
      let hasFrontOnBackGyro = false;
      for (let s = 0; s < gyroSamples; s += 1) {
        if ((gyro1Z[s] + gyro1Z[s + 1]) * 0.5 <= 0) {
          ctx!.moveTo(gyro1X[s], gyro1Y[s]);
          ctx!.lineTo(gyro1X[s + 1], gyro1Y[s + 1]);
          hasFrontOnBackGyro = true;
        }
        if ((gyro2Z[s] + gyro2Z[s + 1]) * 0.5 <= 0) {
          ctx!.moveTo(gyro2X[s], gyro2Y[s]);
          ctx!.lineTo(gyro2X[s + 1], gyro2Y[s + 1]);
          hasFrontOnBackGyro = true;
        }
      }
      if (hasFrontOnBackGyro) {
        ctx!.globalAlpha = clamp((isLightTheme ? 0.54 : 0.62) * backReadabilityAlpha, 0, 0.82);
        ctx!.strokeStyle = colors.artifactGyroFront;
        ctx!.lineWidth = isDesktop ? 1.55 : 1.15;
        ctx!.stroke();
      }
    }

    // Orbiting gyroscopic satellite nodes behind the artifact (zero extra trig)
    const halfGyro = gyroSamples >> 1;
    const satBackR = isDesktop ? 2.6 : 2.0;
    let hasBackSats = false;
    ctx!.beginPath();
    if (gyro1Z[0] > 0 || routeAllBack) {
      ctx!.moveTo(gyro1X[0] + satBackR, gyro1Y[0]);
      ctx!.arc(gyro1X[0], gyro1Y[0], satBackR, 0, TAU);
      hasBackSats = true;
    }
    if (gyro1Z[halfGyro] > 0 || routeAllBack) {
      ctx!.moveTo(gyro1X[halfGyro] + satBackR, gyro1Y[halfGyro]);
      ctx!.arc(gyro1X[halfGyro], gyro1Y[halfGyro], satBackR, 0, TAU);
      hasBackSats = true;
    }
    if (gyro2Z[0] > 0 || routeAllBack) {
      ctx!.moveTo(gyro2X[0] + satBackR, gyro2Y[0]);
      ctx!.arc(gyro2X[0], gyro2Y[0], satBackR, 0, TAU);
      hasBackSats = true;
    }
    if (gyro2Z[halfGyro] > 0 || routeAllBack) {
      ctx!.moveTo(gyro2X[halfGyro] + satBackR, gyro2Y[halfGyro]);
      ctx!.arc(gyro2X[halfGyro], gyro2Y[halfGyro], satBackR, 0, TAU);
      hasBackSats = true;
    }
    if (hasBackSats) {
      ctx!.globalAlpha = isLightTheme ? 0.52 : 0.62;
      ctx!.fillStyle = colors.artifactGyroBack;
      ctx!.fill();
    }
    ctx!.globalAlpha = 1;

    // 5. FRONT LAYER (`frontCtx`, z-20, IN FRONT OF <main> divs, modulated by smoothFrontWeight & text-safe ghosting!)
    if (!frontCtx) return;
    const fAlpha = frontReadabilityAlpha * smoothFrontWeight;
    if (fAlpha <= 0.015) return;

    drawArtifactLayer(
      frontCtx,
      1,
      gyroSamples,
      hasFrontShadow,
      hasFrontLit,
      (isLightTheme ? 0.095 : 0.115) * fAlpha,
      (isLightTheme ? 0.15 : 0.185) * fAlpha,
      colors.artifactWireFront,
      (isLightTheme ? 0.78 : 0.86) * fAlpha,
      isDesktop ? 1.6 : 1.25,
      colors.artifactGyroFront,
      (isLightTheme ? 0.72 : 0.82) * fAlpha,
      isDesktop ? 1.8 : 1.35
    );

    // Batched front vertex cores + orbiting front gyro satellite nodes
    const artDotR = isDesktop ? 2.6 : 2.0;
    const satFrontR = isDesktop ? 3.2 : 2.4;
    frontCtx.beginPath();
    let hasArtVerts = false;
    for (let i = 0; i < ARTIFACT_VERTEX_COUNT; i += 1) {
      if (artRotZ[i] <= 0.1) {
        const vx = artProjX[i];
        const vy = artProjY[i];
        frontCtx.moveTo(vx + artDotR, vy);
        frontCtx.arc(vx, vy, artDotR, 0, TAU);
        hasArtVerts = true;
      }
    }
    if (gyro1Z[0] <= 0) {
      frontCtx.moveTo(gyro1X[0] + satFrontR, gyro1Y[0]);
      frontCtx.arc(gyro1X[0], gyro1Y[0], satFrontR, 0, TAU);
      hasArtVerts = true;
    }
    if (gyro1Z[halfGyro] <= 0) {
      frontCtx.moveTo(gyro1X[halfGyro] + satFrontR, gyro1Y[halfGyro]);
      frontCtx.arc(gyro1X[halfGyro], gyro1Y[halfGyro], satFrontR, 0, TAU);
      hasArtVerts = true;
    }
    if (gyro2Z[0] <= 0) {
      frontCtx.moveTo(gyro2X[0] + satFrontR, gyro2Y[0]);
      frontCtx.arc(gyro2X[0], gyro2Y[0], satFrontR, 0, TAU);
      hasArtVerts = true;
    }
    if (gyro2Z[halfGyro] <= 0) {
      frontCtx.moveTo(gyro2X[halfGyro] + satFrontR, gyro2Y[halfGyro]);
      frontCtx.arc(gyro2X[halfGyro], gyro2Y[halfGyro], satFrontR, 0, TAU);
      hasArtVerts = true;
    }
    if (hasArtVerts) {
      frontCtx.globalAlpha = (isLightTheme ? 0.84 : 0.94) * fAlpha;
      frontCtx.fillStyle = colors.artifactVertex;
      frontCtx.fill();
    }

    // Luminous energy core vertex (desktop: halo + core; mobile: single crisp core)
    if (isDesktop) {
      frontCtx.beginPath();
      frontCtx.arc(artCenterX, artCenterY, (9.5 + surgeEnvelope * 5.5) * pulseScale, 0, TAU);
      frontCtx.globalAlpha = ((isLightTheme ? 0.18 : 0.24) + surgeEnvelope * 0.16) * fAlpha;
      frontCtx.fillStyle = colors.artifactCoreHalo;
      frontCtx.fill();
    }
    frontCtx.beginPath();
    frontCtx.arc(artCenterX, artCenterY, (isDesktop ? 3.5 : 2.7) + surgeEnvelope * 1.1, 0, TAU);
    frontCtx.globalAlpha = (isLightTheme ? 0.88 : 0.95) * fAlpha;
    frontCtx.fillStyle = colors.artifactCoreCenter;
    frontCtx.fill();

    // Calm periodic ambient breathing pulse ring every ~4.5s (strictly inside video cutout!)
    if (ambientPulseTimer < AMBIENT_PULSE_WAVE_SEC && pulsePhase <= 0) {
      const ap = ambientPulseTimer / AMBIENT_PULSE_WAVE_SEC;
      const apEase = 1 - Math.pow(1 - ap, 3);
      const apAlpha = (1 - ap) * (1 - ap) * (isLightTheme ? 0.24 : 0.3) * fAlpha;
      if (apAlpha > 0.008) {
        frontCtx.beginPath();
        frontCtx.arc(artCenterX, artCenterY, artRadius * (1.05 + apEase * 0.95), 0, TAU);
        frontCtx.globalAlpha = apAlpha;
        frontCtx.strokeStyle = colors.artifactGyroFront;
        frontCtx.lineWidth = (isDesktop ? 1.5 : 1.15) * (1 - ap * 0.4);
        frontCtx.stroke();
      }
    }

    // Expanding astrolabe completion pulse ring on 8/8 passed
    if (pulsePhase > 0) {
      const ease = 1 - Math.pow(1 - pulsePhase, 3);
      frontCtx.beginPath();
      frontCtx.arc(artCenterX, artCenterY, artRadius * (1.1 + ease * 1.45), 0, TAU);
      frontCtx.globalAlpha = (1 - pulsePhase) * 0.62 * fAlpha;
      frontCtx.strokeStyle = colors.pulseColor;
      frontCtx.lineWidth = 2.0 * (1 - pulsePhase * 0.45);
      frontCtx.stroke();
    }

    frontCtx.globalAlpha = 1;
  }

  function traceFacetedPortalRing(
    targetCtx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    radius: number,
    sides: number,
    spin: number,
    tiltX: number,
    tiltZ: number
  ): void {
    const cTx = Math.cos(tiltX);
    const sTx = Math.sin(tiltX);
    const cTz = Math.cos(tiltZ);
    const sTz = Math.sin(tiltZ);
    const fov = 3.6;

    for (let k = 0; k <= sides; k += 1) {
      const a = (k / sides) * TAU + spin;
      const lx = Math.cos(a);
      const ly = Math.sin(a);
      const y1 = ly * cTx;
      const z1 = ly * sTx;
      const rx = lx * cTz - y1 * sTz;
      const ry = lx * sTz + y1 * cTz;
      const persp = fov / (fov + z1 + 1.4);
      const px = cx + rx * radius * persp;
      const py = cy + ry * radius * persp;
      if (k === 0) {
        targetCtx.moveTo(px, py);
      } else {
        targetCtx.lineTo(px, py);
      }
    }
  }

  /**
   * Renders the Continuous Living Ambient 3D Constellation (28 desktop / 14 mobile).
   * Zero allocations, 1 batched stroke on backCtx (z-0) + 1 batched micro-highlight stroke
   * on frontCtx (z-20, strictly inside evenodd video cutout). Elongates smoothly into
   * sleek velocity warp-streaks during fast scroll!
   */
  function drawAmbientConstellation(dt: number, isDesktop: boolean): void {
    const count = isDesktop ? CONSTELLATION_DESKTOP : CONSTELLATION_MOBILE;
    const halfW = width * 0.5;
    const halfH = height * 0.5;
    const scrollDrift = -scrollVelocity * dt * 0.00024;
    const baseWarp = clamp(scrollVelocity * 0.0125, -24, 24);

    let hasBack = false;
    let hasFront = false;

    ctx!.beginPath();
    if (frontCtx) {
      frontCtx.beginPath();
    }

    for (let i = 0; i < count; i += 1) {
      const z = partZ[i];
      const invZ = 1 / z;

      // Continuous gentle scroll parallax + seamless vertical wrap
      let ny = partY[i] + scrollDrift * invZ;
      if (ny < -1.15) ny += 2.3;
      else if (ny > 1.15) ny -= 2.3;
      partY[i] = ny;

      const phase = partPhase[i] + idleTime * partSpeed[i];
      const ox = partX[i] + Math.sin(phase * 0.72) * 0.055;
      const oy = ny + Math.cos(phase * 0.61) * 0.045;

      const px = halfW + ox * halfW * invZ + (isDesktop ? smoothPointerX * 22 * invZ : 0);
      const py = halfH + oy * halfH * invZ + (isDesktop ? smoothPointerY * 14 * invZ : 0);

      if (px < -30 || px > width + 30 || py < -30 || py > height + 30) {
        continue;
      }

      const streakHalf = 0.3 + Math.abs(baseWarp) * invZ * 0.52;
      if (z < 0.92 && frontCtx) {
        frontCtx.moveTo(px, py - streakHalf);
        frontCtx.lineTo(px, py + streakHalf);
        hasFront = true;
      } else {
        ctx!.moveTo(px, py - streakHalf);
        ctx!.lineTo(px, py + streakHalf);
        hasBack = true;
      }
    }

    if (hasBack) {
      ctx!.lineCap = 'round';
      ctx!.globalAlpha = isLightTheme ? 0.28 : 0.36;
      ctx!.strokeStyle = colors.ribbonPrimary;
      ctx!.lineWidth = isDesktop ? 2.4 : 1.9;
      ctx!.stroke();
      ctx!.lineCap = 'butt';
      ctx!.globalAlpha = 1;
    }

    if (frontCtx && hasFront) {
      frontCtx.lineCap = 'round';
      frontCtx.globalAlpha = isLightTheme ? 0.42 : 0.52;
      frontCtx.strokeStyle = colors.artifactVertex;
      frontCtx.lineWidth = isDesktop ? 2.8 : 2.2;
      frontCtx.stroke();
      frontCtx.lineCap = 'butt';
      frontCtx.globalAlpha = 1;
    }
  }

  /**
   * Advances and renders Corner Burst Sparks in 1 single batched draw call on frontCtx
   * (strictly inside evenodd video cutout!). Zero per-frame allocations.
   */
  function updateAndDrawSparks(dt: number, isDesktop: boolean): void {
    const budget = isDesktop ? SPARK_POOL_DESKTOP : SPARK_POOL_MOBILE;
    const drag = Math.exp(-3.8 * dt);
    let hasSparks = false;

    if (frontCtx) {
      frontCtx.beginPath();
    }

    for (let i = 0; i < budget; i += 1) {
      const life = sparkLife[i];
      if (life <= 0) continue;

      const nextLife = life - dt / SPARK_DURATION_SEC;
      if (nextLife <= 0) {
        sparkLife[i] = 0;
        continue;
      }
      sparkLife[i] = nextLife;

      sparkVx[i] *= drag;
      sparkVy[i] *= drag;
      const sx = sparkX[i] + sparkVx[i] * dt;
      const sy = sparkY[i] + sparkVy[i] * dt;
      sparkX[i] = sx;
      sparkY[i] = sy;

      if (frontCtx) {
        const tailScale = 0.042 * sparkLen[i] * nextLife;
        frontCtx.moveTo(sx, sy);
        frontCtx.lineTo(sx - sparkVx[i] * tailScale, sy - sparkVy[i] * tailScale);
        hasSparks = true;
      }
    }

    if (frontCtx && hasSparks) {
      frontCtx.lineCap = 'round';
      frontCtx.globalAlpha = isLightTheme ? 0.78 : 0.9;
      frontCtx.strokeStyle = colors.signalNode;
      frontCtx.lineWidth = isDesktop ? 2.1 : 1.65;
      frontCtx.stroke();
      frontCtx.lineCap = 'butt';
      frontCtx.globalAlpha = 1;
    }
  }

  function traceCornerRegistrationMarks(
    targetCtx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    arm: number
  ): void {
    // Top-left
    targetCtx.moveTo(x, y + arm);
    targetCtx.lineTo(x, y);
    targetCtx.lineTo(x + arm, y);
    // Top-right
    targetCtx.moveTo(x + w - arm, y);
    targetCtx.lineTo(x + w, y);
    targetCtx.lineTo(x + w, y + arm);
    // Bottom-right
    targetCtx.moveTo(x + w, y + h - arm);
    targetCtx.lineTo(x + w, y + h);
    targetCtx.lineTo(x + w - arm, y + h);
    // Bottom-left
    targetCtx.moveTo(x + arm, y + h);
    targetCtx.lineTo(x, y + h);
    targetCtx.lineTo(x, y + h - arm);
  }

  function drawPrismPortal(
    slot: PortalSlot,
    ox: number,
    oy: number,
    vx: number,
    vy: number,
    targetW: number,
    targetH: number,
    targetR: number,
    fade: number,
    isDesktop: boolean
  ): void {
    const phase = slot.phase;
    const ringSides = isDesktop ? 8 : 6;
    const startSize = isDesktop ? 38 : 28;
    const rayReach = smoothstep(Math.min(1, phase / 0.28));
    const rayTail = smoothstep(Math.max(0, (phase - 0.36) / 0.64)) * 0.46;
    const targetCx = vx + targetW * 0.5;
    const targetCy = vy + targetH * 0.5;
    const rotSign = slot.ringTiltZ >= 0 ? 1 : -1;

    const cornerIn = Math.min(targetR * 0.3, 10);
    anchorX[0] = vx + cornerIn;
    anchorY[0] = vy + cornerIn;
    anchorX[1] = vx + targetW - cornerIn;
    anchorY[1] = vy + cornerIn;
    anchorX[2] = vx + targetW - cornerIn;
    anchorY[2] = vy + targetH - cornerIn;
    anchorX[3] = vx + cornerIn;
    anchorY[3] = vy + targetH - cornerIn;

    // Batched Draw Call 1 (backCtx z-0): 4 energy projection beams + 2 trailing 3D prism frames
    ctx!.beginPath();
    for (let c = 0; c < 4; c += 1) {
      const dx = anchorX[c] - ox;
      const dy = anchorY[c] - oy;
      ctx!.moveTo(ox + dx * rayTail, oy + dy * rayTail);
      ctx!.lineTo(ox + dx * rayReach, oy + dy * rayReach);
    }

    for (let f = 1; f <= 2; f += 1) {
      const fRaw = clamp((phase - f * 0.085) / 0.58, 0, 1);
      if (fRaw <= 0.01) continue;
      const fMorph = 1 - Math.pow(1 - fRaw, 3);
      const fCx = ox + (targetCx - ox) * fMorph;
      const fCy = oy + (targetCy - oy) * fMorph;
      const fW = startSize + (targetW - startSize) * fMorph;
      const fH = startSize + (targetH - startSize) * fMorph;
      const fR = 4 + (targetR - 4) * fMorph;
      const fRot = (1 - fMorph) * (0.46 + f * 0.16) * rotSign;
      traceMorphPrismFrame(ctx!, fCx, fCy, fW, fH, fR, fRot);
    }

    ctx!.globalAlpha = (isLightTheme ? 0.52 : 0.66) * fade;
    ctx!.strokeStyle = colors.ribbonPrimary;
    ctx!.lineWidth = isDesktop ? 1.55 : 1.2;
    ctx!.stroke();
    ctx!.globalAlpha = 1;

    // Batched Draw Call 2 (frontCtx z-20, strictly inside evenodd video cutout)
    if (frontCtx) {
      const coreTip = Math.min(rayReach, 0.38);
      const coreTail = rayTail * 0.55;
      const ringEase = 1 - Math.pow(1 - phase, 3);
      const ringRadius = lastArtRadius * (0.25 + ringEase * 1.55);
      const ringSpin = slot.spinOffset + phase * 1.1;

      const leadRaw = clamp(phase / 0.56, 0, 1);
      const leadMorph = 1 - Math.pow(1 - leadRaw, 3);
      const leadCx = ox + (targetCx - ox) * leadMorph;
      const leadCy = oy + (targetCy - oy) * leadMorph;
      const leadW = startSize + (targetW - startSize) * leadMorph;
      const leadH = startSize + (targetH - startSize) * leadMorph;
      const leadR = 4 + (targetR - 4) * leadMorph;
      const leadRot = (1 - leadMorph) * 0.52 * rotSign;

      frontCtx.beginPath();
      if (coreTip > coreTail) {
        for (let c = 0; c < 4; c += 1) {
          const dx = anchorX[c] - ox;
          const dy = anchorY[c] - oy;
          frontCtx.moveTo(ox + dx * coreTail, oy + dy * coreTail);
          frontCtx.lineTo(ox + dx * coreTip, oy + dy * coreTip);
        }
      }

      traceMorphPrismFrame(frontCtx, leadCx, leadCy, leadW, leadH, leadR, leadRot);

      traceFacetedPortalRing(
        frontCtx,
        ox,
        oy,
        ringRadius,
        ringSides,
        ringSpin,
        slot.ringTiltX,
        slot.ringTiltZ
      );
      if (isDesktop) {
        traceFacetedPortalRing(
          frontCtx,
          ox,
          oy,
          ringRadius * 0.74,
          ringSides,
          -ringSpin * 0.85,
          slot.ringTiltX * 0.8,
          -slot.ringTiltZ
        );
      }

      frontCtx.globalAlpha = (isLightTheme ? 0.76 : 0.9) * fade;
      frontCtx.strokeStyle = colors.artifactGyroFront;
      frontCtx.lineWidth = isDesktop ? 1.85 : 1.4;
      frontCtx.stroke();
      frontCtx.globalAlpha = 1;
    }
  }

  /**
   * 'split' mode (Skills 4-way Mitosis):
   * 4 diverging wireframe sub-prisms erupt symmetrically from the artifact/grid center
   * outward toward the 4 quadrants (tl, tr, bl, br) of the Skills grid.
   */
  function drawSplitPortal(
    slot: PortalSlot,
    ox: number,
    oy: number,
    vx: number,
    vy: number,
    targetW: number,
    targetH: number,
    targetR: number,
    fade: number,
    isDesktop: boolean
  ): void {
    const phase = slot.phase;
    const startSize = isDesktop ? 32 : 22;
    const targetCx = vx + targetW * 0.5;
    const targetCy = vy + targetH * 0.5;

    const gapX = Math.min(24, targetW * 0.04);
    const gapY = Math.min(24, targetH * 0.04);
    const qW = Math.max(24, (targetW - gapX) * 0.5);
    const qH = Math.max(24, (targetH - gapY) * 0.5);
    const qR = Math.min(targetR, 16);

    // 4 quadrant target centers (tl, tr, bl, br) stored in pre-allocated anchorX/anchorY
    anchorX[0] = vx + qW * 0.5;
    anchorY[0] = vy + qH * 0.5;
    anchorX[1] = vx + targetW - qW * 0.5;
    anchorY[1] = vy + qH * 0.5;
    anchorX[2] = vx + qW * 0.5;
    anchorY[2] = vy + targetH - qH * 0.5;
    anchorX[3] = vx + targetW - qW * 0.5;
    anchorY[3] = vy + targetH - qH * 0.5;

    const splitRaw = clamp(phase / 0.62, 0, 1);
    const splitEase = 1 - Math.pow(1 - splitRaw, 3);
    const trailRaw = clamp((phase - 0.1) / 0.58, 0, 1);
    const trailEase = 1 - Math.pow(1 - trailRaw, 3);

    const seedBlend = smoothstep(clamp(phase / 0.24, 0, 1));
    const seedX = ox + (targetCx - ox) * seedBlend;
    const seedY = oy + (targetCy - oy) * seedBlend;

    const rayReach = smoothstep(clamp(phase / 0.34, 0, 1));
    const rayTail = smoothstep(clamp((phase - 0.34) / 0.66, 0, 1)) * 0.5;

    // Batched Draw Call 1 (backCtx z-0): artifact conduit + 4 fission vectors + 4 trailing sub-prisms
    ctx!.beginPath();
    const cdx = targetCx - ox;
    const cdy = targetCy - oy;
    ctx!.moveTo(ox + cdx * rayTail, oy + cdy * rayTail);
    ctx!.lineTo(ox + cdx * rayReach, oy + cdy * rayReach);

    for (let q = 0; q < 4; q += 1) {
      const qdx = anchorX[q] - targetCx;
      const qdy = anchorY[q] - targetCy;
      ctx!.moveTo(targetCx + qdx * rayTail * 0.7, targetCy + qdy * rayTail * 0.7);
      ctx!.lineTo(targetCx + qdx * rayReach, targetCy + qdy * rayReach);

      if (trailRaw > 0.01) {
        const tCx = seedX + (anchorX[q] - seedX) * trailEase;
        const tCy = seedY + (anchorY[q] - seedY) * trailEase;
        const tW = startSize + (qW - startSize) * trailEase;
        const tH = startSize + (qH - startSize) * trailEase;
        const tR = 4 + (qR - 4) * trailEase;
        const qSign = q === 0 || q === 3 ? 1 : -1;
        const tRot = (1 - trailEase) * 0.54 * qSign;
        traceMorphPrismFrame(ctx!, tCx, tCy, tW, tH, tR, tRot);
      }
    }

    ctx!.globalAlpha = (isLightTheme ? 0.5 : 0.64) * fade;
    ctx!.strokeStyle = colors.ribbonPrimary;
    ctx!.lineWidth = isDesktop ? 1.5 : 1.15;
    ctx!.stroke();
    ctx!.globalAlpha = 1;

    // Batched Draw Call 2 (frontCtx z-20, strictly inside evenodd video cutout):
    // 4 leading diverging wireframe sub-prisms + center mitosis fission ring
    if (frontCtx) {
      const ringEase = 1 - Math.pow(1 - phase, 3);
      const ringR = Math.min(targetW, targetH) * (0.09 + ringEase * 0.28);

      frontCtx.beginPath();
      for (let q = 0; q < 4; q += 1) {
        const lCx = seedX + (anchorX[q] - seedX) * splitEase;
        const lCy = seedY + (anchorY[q] - seedY) * splitEase;
        const lW = startSize + (qW - startSize) * splitEase;
        const lH = startSize + (qH - startSize) * splitEase;
        const lR = 4 + (qR - 4) * splitEase;
        const qSign = q === 0 || q === 3 ? 1 : -1;
        const lRot = (1 - splitEase) * 0.44 * qSign;
        traceMorphPrismFrame(frontCtx, lCx, lCy, lW, lH, lR, lRot);
      }

      traceFacetedPortalRing(
        frontCtx,
        targetCx,
        targetCy,
        ringR,
        isDesktop ? 8 : 6,
        slot.spinOffset + phase * 1.3,
        slot.ringTiltX,
        slot.ringTiltZ
      );

      // Center seam split cross
      const crossSpan = Math.min(28, ringR * 0.55) * (1 - phase * 0.5);
      frontCtx.moveTo(targetCx - crossSpan, targetCy);
      frontCtx.lineTo(targetCx + crossSpan, targetCy);
      frontCtx.moveTo(targetCx, targetCy - crossSpan);
      frontCtx.lineTo(targetCx, targetCy + crossSpan);

      frontCtx.globalAlpha = (isLightTheme ? 0.74 : 0.88) * fade;
      frontCtx.strokeStyle = colors.artifactGyroFront;
      frontCtx.lineWidth = isDesktop ? 1.8 : 1.35;
      frontCtx.stroke();
      frontCtx.globalAlpha = 1;
    }
  }

  /**
   * 'scan' mode (About Console / Portfolio Evolution):
   * Holographic blueprint scanline bar + flanking calibration ticks sweeping smoothly
   * top-to-bottom on tall containers or left-to-right on wide grids.
   */
  function drawScanPortal(
    slot: PortalSlot,
    ox: number,
    oy: number,
    vx: number,
    vy: number,
    targetW: number,
    targetH: number,
    targetR: number,
    fade: number,
    isDesktop: boolean
  ): void {
    const phase = slot.phase;
    const scanEase = smoothstep(clamp(phase / 0.84, 0, 1));
    const tickLen = isDesktop ? 10 : 6;
    const cornerArm = Math.min(22, targetW * 0.08, targetH * 0.14);
    const horizontal = slot.scanHorizontal;

    // Batched Draw Call 1 (backCtx z-0): blueprint outline + flanking calibration ticks + beam guides
    ctx!.beginPath();
    roundedRectPath(ctx!, vx, vy, targetW, targetH, targetR);

    const tickCount = isDesktop ? 6 : 4;
    if (horizontal) {
      const scanX = vx + targetW * scanEase;
      for (let t = 0; t <= tickCount; t += 1) {
        const tx = vx + (targetW * t) / tickCount;
        ctx!.moveTo(tx, vy - tickLen);
        ctx!.lineTo(tx, vy - 2);
        ctx!.moveTo(tx, vy + targetH + 2);
        ctx!.lineTo(tx, vy + targetH + tickLen);
      }
      ctx!.moveTo(ox, oy);
      ctx!.lineTo(scanX, vy);
      ctx!.moveTo(ox, oy);
      ctx!.lineTo(scanX, vy + targetH);
    } else {
      const scanY = vy + targetH * scanEase;
      for (let t = 0; t <= tickCount; t += 1) {
        const ty = vy + (targetH * t) / tickCount;
        ctx!.moveTo(vx - tickLen, ty);
        ctx!.lineTo(vx - 2, ty);
        ctx!.moveTo(vx + targetW + 2, ty);
        ctx!.lineTo(vx + targetW + tickLen, ty);
      }
      ctx!.moveTo(ox, oy);
      ctx!.lineTo(vx, scanY);
      ctx!.moveTo(ox, oy);
      ctx!.lineTo(vx + targetW, scanY);
    }

    ctx!.globalAlpha = (isLightTheme ? 0.46 : 0.6) * fade;
    ctx!.strokeStyle = colors.ribbonPrimary;
    ctx!.lineWidth = isDesktop ? 1.4 : 1.1;
    ctx!.stroke();
    ctx!.globalAlpha = 1;

    // Batched Draw Call 2 (frontCtx z-20, strictly inside evenodd video cutout):
    // Holographic scanline bar + echo line + sliding calipers + corner registration marks
    if (frontCtx) {
      frontCtx.beginPath();
      const caliperHalf = isDesktop ? 7 : 5;

      if (horizontal) {
        const scanX = vx + targetW * scanEase;
        const echoX = Math.max(vx, scanX - 7);
        frontCtx.moveTo(scanX, vy - tickLen);
        frontCtx.lineTo(scanX, vy + targetH + tickLen);
        if (scanX - vx > 8) {
          frontCtx.moveTo(echoX, vy + 4);
          frontCtx.lineTo(echoX, vy + targetH - 4);
        }
        // Top & bottom sliding calibration calipers
        frontCtx.moveTo(scanX - caliperHalf, vy - tickLen - 3);
        frontCtx.lineTo(scanX + caliperHalf, vy - tickLen - 3);
        frontCtx.moveTo(scanX - caliperHalf, vy + targetH + tickLen + 3);
        frontCtx.lineTo(scanX + caliperHalf, vy + targetH + tickLen + 3);
      } else {
        const scanY = vy + targetH * scanEase;
        const echoY = Math.max(vy, scanY - 7);
        frontCtx.moveTo(vx - tickLen, scanY);
        frontCtx.lineTo(vx + targetW + tickLen, scanY);
        if (scanY - vy > 8) {
          frontCtx.moveTo(vx + 4, echoY);
          frontCtx.lineTo(vx + targetW - 4, echoY);
        }
        // Left & right sliding calibration calipers
        frontCtx.moveTo(vx - tickLen - 3, scanY - caliperHalf);
        frontCtx.lineTo(vx - tickLen - 3, scanY + caliperHalf);
        frontCtx.moveTo(vx + targetW + tickLen + 3, scanY - caliperHalf);
        frontCtx.lineTo(vx + targetW + tickLen + 3, scanY + caliperHalf);
      }

      traceCornerRegistrationMarks(frontCtx, vx - 3, vy - 3, targetW + 6, targetH + 6, cornerArm);

      frontCtx.globalAlpha = (isLightTheme ? 0.78 : 0.92) * fade;
      frontCtx.strokeStyle = colors.artifactGyroFront;
      frontCtx.lineWidth = isDesktop ? 2.0 : 1.5;
      frontCtx.stroke();
      frontCtx.globalAlpha = 1;
    }
  }

  /**
   * 'ripple' mode (Experience Timeline Nodes):
   * Concentric circular 3D shockwave rings + spine-locking vector ray firing from
   * the left timeline spine as each experience card swings open on its left hinge.
   */
  function drawRipplePortal(
    slot: PortalSlot,
    ox: number,
    oy: number,
    vx: number,
    vy: number,
    targetW: number,
    targetH: number,
    targetR: number,
    fade: number,
    isDesktop: boolean
  ): void {
    const phase = slot.phase;
    const rippleEase = 1 - Math.pow(1 - phase, 3);
    const rayReach = smoothstep(clamp(phase / 0.3, 0, 1));
    const rayTail = smoothstep(clamp((phase - 0.36) / 0.64, 0, 1)) * 0.55;

    const hingeX = vx - (isDesktop ? 22 : 14);
    const hingeY = vy + Math.min(34, targetH * 0.24);
    const maxRingR = isDesktop ? 132 : 82;
    const spineReach = smoothstep(clamp(phase / 0.54, 0, 1));

    // Batched Draw Call 1 (backCtx z-0): spine-locking vector ray + spine surge + outer shockwave ring
    ctx!.beginPath();
    const dx = hingeX - ox;
    const dy = hingeY - oy;
    ctx!.moveTo(ox + dx * rayTail, oy + dy * rayTail);
    ctx!.lineTo(ox + dx * rayReach, oy + dy * rayReach);

    // Vertical spine surge along left timeline axis
    ctx!.moveTo(hingeX, vy);
    ctx!.lineTo(hingeX, vy + targetH * spineReach);

    // Outer circular shockwave ring centered on the timeline node
    const outerR = 14 + rippleEase * maxRingR;
    ctx!.moveTo(hingeX + outerR, hingeY);
    ctx!.arc(hingeX, hingeY, outerR, 0, TAU);

    ctx!.globalAlpha = (isLightTheme ? 0.5 : 0.66) * fade;
    ctx!.strokeStyle = colors.ribbonPrimary;
    ctx!.lineWidth = isDesktop ? 1.55 : 1.2;
    ctx!.stroke();
    ctx!.globalAlpha = 1;

    // Batched Draw Call 2 (frontCtx z-20, strictly inside evenodd video cutout):
    // 2 concentric 3D shockwave rings + left hinge lock bar + node crosshair
    if (frontCtx) {
      const sides = isDesktop ? 14 : 10;
      const midR = 10 + rippleEase * maxRingR * 0.82;
      const innerR = 7 + rippleEase * maxRingR * 0.48;
      const armReach = Math.min(targetW * 0.34, isDesktop ? 140 : 84) * rippleEase;

      frontCtx.beginPath();
      traceFacetedPortalRing(
        frontCtx,
        hingeX,
        hingeY,
        midR,
        sides,
        slot.spinOffset + phase * 0.9,
        0.54,
        0.24
      );
      traceFacetedPortalRing(
        frontCtx,
        hingeX,
        hingeY,
        innerR,
        sides,
        -slot.spinOffset - phase * 1.2,
        0.72,
        -0.32
      );

      // Left hinge lock seam + sweeping top/bottom door rails
      const safeR = Math.min(targetR, 14);
      frontCtx.moveTo(vx + armReach, vy);
      frontCtx.lineTo(vx + safeR, vy);
      frontCtx.lineTo(vx, vy + safeR);
      frontCtx.lineTo(vx, vy + targetH - safeR);
      frontCtx.lineTo(vx + safeR, vy + targetH);
      frontCtx.lineTo(vx + armReach, vy + targetH);

      // Timeline node lock ray to card hinge
      frontCtx.moveTo(hingeX, hingeY);
      frontCtx.lineTo(vx, hingeY);

      frontCtx.globalAlpha = (isLightTheme ? 0.78 : 0.9) * fade;
      frontCtx.strokeStyle = colors.artifactGyroFront;
      frontCtx.lineWidth = isDesktop ? 1.85 : 1.4;
      frontCtx.stroke();
      frontCtx.globalAlpha = 1;
    }
  }

  /**
   * 'finale' mode (Contact 08 / deploy):
   * Expanding concentric Astrolabe aperture rings + docking corner brackets converging
   * onto the Contact app window!
   */
  function drawFinalePortal(
    slot: PortalSlot,
    ox: number,
    oy: number,
    vx: number,
    vy: number,
    targetW: number,
    targetH: number,
    targetR: number,
    fade: number,
    isDesktop: boolean
  ): void {
    const phase = slot.phase;
    const ease = 1 - Math.pow(1 - phase, 3);
    const targetCx = vx + targetW * 0.5;
    const targetCy = vy + targetH * 0.5;
    const maxR = Math.min(targetW, targetH) * 0.6;
    const startSize = isDesktop ? 56 : 38;

    // Batched Draw Call 1 (backCtx z-0): 8 astrolabe radial spokes + expanding iris frame + outer circle
    ctx!.beginPath();
    const spokeInner = maxR * (0.14 + ease * 0.24);
    const spokeOuter = maxR * (0.42 + ease * 0.68);
    for (let k = 0; k < 8; k += 1) {
      const ang = (k / 8) * TAU + slot.spinOffset * 0.35;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      ctx!.moveTo(targetCx + ca * spokeInner, targetCy + sa * spokeInner);
      ctx!.lineTo(targetCx + ca * spokeOuter, targetCy + sa * spokeOuter);
    }

    // Conduit from artifact center into Contact iris center
    ctx!.moveTo(ox, oy);
    ctx!.lineTo(targetCx, targetCy);

    const irisW = startSize + (targetW - startSize) * ease;
    const irisH = startSize + (targetH - startSize) * ease;
    const irisR = 12 + (targetR - 12) * ease;
    traceMorphPrismFrame(ctx!, targetCx, targetCy, irisW, irisH, irisR, (1 - ease) * 0.28);

    const compassR = maxR * (0.28 + ease * 0.9);
    ctx!.moveTo(targetCx + compassR, targetCy);
    ctx!.arc(targetCx, targetCy, compassR, 0, TAU);

    ctx!.globalAlpha = (isLightTheme ? 0.52 : 0.68) * fade;
    ctx!.strokeStyle = colors.pulseColor;
    ctx!.lineWidth = isDesktop ? 1.65 : 1.25;
    ctx!.stroke();
    ctx!.globalAlpha = 1;

    // Batched Draw Call 2 (frontCtx z-20, strictly inside evenodd video cutout):
    // 3 concentric counter-rotating 3D Astrolabe aperture rings + converging docking brackets
    if (frontCtx) {
      const sides = isDesktop ? 12 : 8;
      frontCtx.beginPath();

      traceFacetedPortalRing(
        frontCtx,
        targetCx,
        targetCy,
        maxR * (0.2 + ease * 0.8),
        sides,
        slot.spinOffset + phase * 1.5,
        0.58,
        0.26
      );
      traceFacetedPortalRing(
        frontCtx,
        targetCx,
        targetCy,
        maxR * (0.15 + ease * 0.58),
        sides,
        -slot.spinOffset - phase * 1.25,
        0.74,
        -0.34
      );
      if (isDesktop) {
        traceFacetedPortalRing(
          frontCtx,
          targetCx,
          targetCy,
          maxR * (0.1 + ease * 0.36),
          sides,
          slot.spinOffset + phase * 2.0,
          0.34,
          0.62
        );
      }

      // Converging corner docking brackets locking onto the Contact window
      const dockPad = (1 - ease) * (isDesktop ? 22 : 12);
      const dockArm = Math.min(28, targetW * 0.08, targetH * 0.14);
      traceCornerRegistrationMarks(
        frontCtx,
        vx - dockPad,
        vy - dockPad,
        targetW + dockPad * 2,
        targetH + dockPad * 2,
        dockArm
      );

      frontCtx.globalAlpha = (isLightTheme ? 0.8 : 0.94) * fade;
      frontCtx.strokeStyle = colors.artifactGyroFront;
      frontCtx.lineWidth = isDesktop ? 2.0 : 1.5;
      frontCtx.stroke();
      frontCtx.globalAlpha = 1;
    }
  }

  /**
   * Renders active 3D Morph-to-Div Portals inside the main RAF loop (zero GC, zero rgba()).
   * Dispatches across 5 distinct visual modes ('prism' | 'split' | 'scan' | 'ripple' | 'finale'),
   * strictly batched to 1 draw call on backCtx + 1 draw call on frontCtx (inside evenodd cutout).
   */
  function drawSectionPortals(scrollX: number, scrollY: number, isDesktop: boolean): void {
    const ox = lastArtCenterX;
    const oy = lastArtCenterY;

    for (let p = 0; p < 2; p += 1) {
      const slot = portalSlots[p];
      if (!slot.active) continue;

      const rawPhase = slot.phase;
      const rampIn = Math.min(1, rawPhase / 0.06);
      const fade = rampIn * (1 - rawPhase) * (1 - rawPhase) * 0.74;
      if (fade <= 0.004) continue;

      // Pad video targets outward by 8px so morph shells lock cleanly outside the bezel
      const bezelPad = slot.isVideoExclude ? 8 : 0;
      const vx = slot.docLeft - scrollX - bezelPad;
      const vy = slot.docTop - scrollY - bezelPad;
      const targetW = slot.width + bezelPad * 2;
      const targetH = slot.height + bezelPad * 2;
      const targetR = slot.radius + bezelPad * 0.5;

      // Rewind portal geometry smoothly (1 -> 0) when reverse is true (scrolling UP)
      slot.phase = slot.reverse ? 1 - rawPhase : rawPhase;

      switch (slot.mode) {
        case 'split':
          drawSplitPortal(slot, ox, oy, vx, vy, targetW, targetH, targetR, fade, isDesktop);
          break;
        case 'scan':
          drawScanPortal(slot, ox, oy, vx, vy, targetW, targetH, targetR, fade, isDesktop);
          break;
        case 'ripple':
          drawRipplePortal(slot, ox, oy, vx, vy, targetW, targetH, targetR, fade, isDesktop);
          break;
        case 'finale':
          drawFinalePortal(slot, ox, oy, vx, vy, targetW, targetH, targetR, fade, isDesktop);
          break;
        case 'prism':
        default:
          drawPrismPortal(slot, ox, oy, vx, vy, targetW, targetH, targetR, fade, isDesktop);
          break;
      }

      slot.phase = rawPhase;
    }
  }

  /**
   * Batched zero-GC live scrub-synced 3D laser & object materializer renderer.
   * Strictly 1 draw call on backCtx (z-0) + 1 draw call on frontCtx (z-20, inside evenodd video clip).
   * Zero shadowBlur, zero gradients, zero rgba() strings — hex palette + globalAlpha only.
   */
  function drawActiveMaterializers(
    scrollX: number,
    scrollY: number,
    isDesktop: boolean
  ): number {
    let activeCount = 0;
    let maxEnv = 0;

    for (let m = 0; m < MATERIALIZER_SLOT_COUNT; m += 1) {
      const slot = materializerSlots[m];
      if (!slot.active || slot.width <= 0 || slot.height <= 0) continue;
      const p = clamp(slot.progress, 0, 1);
      if (p <= 0.015 || p >= 0.985) continue;

      const pad = slot.isVideoExclude ? 8 : 0;
      const vx = slot.docLeft - scrollX - pad;
      const vy = slot.docTop - scrollY - pad;
      const w = slot.width + pad * 2;
      const h = slot.height + pad * 2;
      if (vy + h < -60 || vy > height + 60 || vx + w < -60 || vx > width + 60) {
        continue;
      }

      const env = Math.sin(p * Math.PI);
      if (env <= 0.015) continue;
      activeCount += 1;
      if (env > maxEnv) maxEnv = env;
    }

    if (activeCount === 0) return 0;

    const ox = hasArtifactFrame ? lastArtCenterX : width * 0.5;
    const oy = hasArtifactFrame ? lastArtCenterY : height * 0.5;

    // Batched Draw Call 1 (backCtx z-0): live energy beams, conduits & architectural scaffolds
    ctx!.beginPath();
    for (let m = 0; m < MATERIALIZER_SLOT_COUNT; m += 1) {
      const slot = materializerSlots[m];
      if (!slot.active || slot.width <= 0 || slot.height <= 0) continue;
      const p = clamp(slot.progress, 0, 1);
      if (p <= 0.015 || p >= 0.985) continue;

      const pad = slot.isVideoExclude ? 8 : 0;
      const vx = slot.docLeft - scrollX - pad;
      const vy = slot.docTop - scrollY - pad;
      const w = slot.width + pad * 2;
      const h = slot.height + pad * 2;
      if (vy + h < -60 || vy > height + 60 || vx + w < -60 || vx > width + 60) {
        continue;
      }

      const env = Math.sin(p * Math.PI);
      if (env <= 0.015) continue;

      const r = slot.radius + pad * 0.5;
      const cx = vx + w * 0.5;
      const cy = vy + h * 0.5;
      const arm = Math.min(isDesktop ? 16 : 11, w * 0.14, h * 0.14) * (0.45 + 0.55 * env);

      switch (slot.style) {
        case 'laser-y': {
          const sy = vy + h * p;
          // Twin laser beams from 3D artifact to moving horizontal cut seam
          ctx!.moveTo(ox, oy);
          ctx!.lineTo(vx, sy);
          ctx!.moveTo(ox, oy);
          ctx!.lineTo(vx + w, sy);
          // Blueprint outline scaffold
          roundedRectPath(ctx!, vx, vy, w, h, r);
          break;
        }
        case 'laser-x': {
          const sx = vx + w * p;
          const echoX = vx + Math.max(0, w * (p - 0.075));
          // Twin laser beams from 3D artifact to moving vertical forge seam
          ctx!.moveTo(ox, oy);
          ctx!.lineTo(sx, vy);
          ctx!.moveTo(ox, oy);
          ctx!.lineTo(sx, vy + h);
          // Vertical echo guide + forged top/bottom rails
          ctx!.moveTo(echoX, vy + 4);
          ctx!.lineTo(echoX, vy + h - 4);
          ctx!.moveTo(vx, vy);
          ctx!.lineTo(sx, vy);
          ctx!.moveTo(vx, vy + h);
          ctx!.lineTo(sx, vy + h);
          break;
        }
        case 'holo-rise': {
          const sy = vy + h * (1 - p);
          // 3 converging holographic projection rays from 3D artifact to rising strata seam
          ctx!.moveTo(ox, oy);
          ctx!.lineTo(vx, sy);
          ctx!.moveTo(ox, oy);
          ctx!.lineTo(cx, sy);
          ctx!.moveTo(ox, oy);
          ctx!.lineTo(vx + w, sy);
          // Rising base bracket anchoring materialized foundation
          ctx!.moveTo(vx, vy + h - arm);
          ctx!.lineTo(vx, vy + h);
          ctx!.lineTo(vx + w, vy + h);
          ctx!.lineTo(vx + w, vy + h - arm);
          break;
        }
        case 'iris-split': {
          const lx = cx - w * 0.5 * p;
          const rx = cx + w * 0.5 * p;
          // Twin beams from 3D artifact hitting opposing center-outward shutter edges
          ctx!.moveTo(ox, oy);
          ctx!.lineTo(lx, cy);
          ctx!.moveTo(ox, oy);
          ctx!.lineTo(rx, cy);
          // Horizontal center aperture guide + top/bottom aperture rails
          ctx!.moveTo(lx, cy);
          ctx!.lineTo(rx, cy);
          ctx!.moveTo(lx, vy);
          ctx!.lineTo(rx, vy);
          ctx!.moveTo(lx, vy + h);
          ctx!.lineTo(rx, vy + h);
          break;
        }
        case 'radial-bloom': {
          const dx = w * 0.5 * p;
          const dy = h * 0.5 * p;
          // 4 diagonal energy rays from 3D artifact to expanding diamond vertices
          ctx!.moveTo(ox, oy);
          ctx!.lineTo(cx, cy - dy);
          ctx!.moveTo(ox, oy);
          ctx!.lineTo(cx + dx, cy);
          ctx!.moveTo(ox, oy);
          ctx!.lineTo(cx, cy + dy);
          ctx!.moveTo(ox, oy);
          ctx!.lineTo(cx - dx, cy);
          // Subtle outer diamond echo guide
          const ex = Math.min(w * 0.5, dx * 1.14);
          const ey = Math.min(h * 0.5, dy * 1.14);
          ctx!.moveTo(cx, cy - ey);
          ctx!.lineTo(cx + ex, cy);
          ctx!.lineTo(cx, cy + ey);
          ctx!.lineTo(cx - ex, cy);
          ctx!.closePath();
          break;
        }
        case 'fission': {
          const qx0 = cx - w * 0.5 * p;
          const qx1 = cx + w * 0.5 * p;
          const qy0 = cy - h * 0.5 * p;
          const qy1 = cy + h * 0.5 * p;
          // 4 radial conduits shooting from 3D DNA Helix outward into the 4 quadrant corners
          ctx!.moveTo(ox, oy);
          ctx!.lineTo(qx0, qy0);
          ctx!.moveTo(ox, oy);
          ctx!.lineTo(qx1, qy0);
          ctx!.moveTo(ox, oy);
          ctx!.lineTo(qx1, qy1);
          ctx!.moveTo(ox, oy);
          ctx!.lineTo(qx0, qy1);
          // Central fission ring
          const ringR = Math.min(w, h) * 0.16 * (0.35 + 0.65 * p);
          ctx!.moveTo(cx + ringR, cy);
          ctx!.arc(cx, cy, ringR, 0, TAU);
          break;
        }
        case 'project-iris': {
          const px = cx - w * 0.5 * p;
          const py = cy - h * 0.5 * p;
          const pw = w * p;
          const ph = h * p;
          // 4 holographic pyramid projection beams from 3D object to expanding corners
          ctx!.moveTo(ox, oy);
          ctx!.lineTo(px, py);
          ctx!.moveTo(ox, oy);
          ctx!.lineTo(px + pw, py);
          ctx!.moveTo(ox, oy);
          ctx!.lineTo(px + pw, py + ph);
          ctx!.moveTo(ox, oy);
          ctx!.lineTo(px, py + ph);
          break;
        }
        case 'dock-iris': {
          const inv = 1 - p;
          const padX = (isDesktop ? 54 : 24) * inv;
          const padY = (isDesktop ? 36 : 18) * inv;
          const dx0 = vx - padX;
          const dy0 = vy - padY;
          const dw = w + padX * 2;
          const dh = h + padY * 2;
          // 4 diagonal docking beams converging onto Contact bezel
          ctx!.moveTo(ox, oy);
          ctx!.lineTo(dx0, dy0);
          ctx!.moveTo(ox, oy);
          ctx!.lineTo(dx0 + dw, dy0);
          ctx!.moveTo(ox, oy);
          ctx!.lineTo(dx0 + dw, dy0 + dh);
          ctx!.moveTo(ox, oy);
          ctx!.lineTo(dx0, dy0 + dh);
          // Outer astrolabe compass ring converging inward
          const compR = Math.min(w, h) * (0.46 + 0.34 * inv);
          ctx!.moveTo(cx + compR, cy);
          ctx!.arc(cx, cy, compR, 0, TAU);
          break;
        }
      }
    }
    ctx!.globalAlpha = (isLightTheme ? 0.44 : 0.58) * maxEnv;
    ctx!.strokeStyle = colors.ribbonPrimary;
    ctx!.lineWidth = isDesktop ? 1.45 : 1.15;
    ctx!.stroke();
    ctx!.globalAlpha = 1;

    // Batched Draw Call 2 (frontCtx z-20, strictly inside evenodd video clip): crisp laser edges & locks
    if (frontCtx) {
      frontCtx.beginPath();
      for (let m = 0; m < MATERIALIZER_SLOT_COUNT; m += 1) {
        const slot = materializerSlots[m];
        if (!slot.active || slot.width <= 0 || slot.height <= 0) continue;
        const p = clamp(slot.progress, 0, 1);
        if (p <= 0.015 || p >= 0.985) continue;

        const pad = slot.isVideoExclude ? 8 : 0;
        const vx = slot.docLeft - scrollX - pad;
        const vy = slot.docTop - scrollY - pad;
        const w = slot.width + pad * 2;
        const h = slot.height + pad * 2;
        if (vy + h < -60 || vy > height + 60 || vx + w < -60 || vx > width + 60) {
          continue;
        }

        const env = Math.sin(p * Math.PI);
        if (env <= 0.015) continue;

        const r = slot.radius + pad * 0.5;
        const cx = vx + w * 0.5;
        const cy = vy + h * 0.5;
        const tick = (isDesktop ? 8 : 5) * (0.4 + 0.6 * env);
        const arm = Math.min(isDesktop ? 16 : 11, w * 0.14, h * 0.14) * (0.45 + 0.55 * env);

        switch (slot.style) {
          case 'laser-y': {
            const sy = vy + h * p;
            // Razor-sharp horizontal laser scanline + twin contact crosses
            frontCtx.moveTo(vx - 6, sy);
            frontCtx.lineTo(vx + w + 6, sy);
            frontCtx.moveTo(vx, sy - tick);
            frontCtx.lineTo(vx, sy + tick);
            frontCtx.moveTo(vx + w, sy - tick);
            frontCtx.lineTo(vx + w, sy + tick);
            break;
          }
          case 'laser-x': {
            const sx = vx + w * p;
            // Crisp vertical laser scanline + top/bottom contact ticks
            frontCtx.moveTo(sx, vy - 6);
            frontCtx.lineTo(sx, vy + h + 6);
            frontCtx.moveTo(sx - tick, vy);
            frontCtx.lineTo(sx + tick, vy);
            frontCtx.moveTo(sx - tick, vy + h);
            frontCtx.lineTo(sx + tick, vy + h);
            break;
          }
          case 'holo-rise': {
            const sy = vy + h * (1 - p);
            // Crisp rising horizontal laser bar + downward strata calipers
            frontCtx.moveTo(vx - 5, sy);
            frontCtx.lineTo(vx + w + 5, sy);
            frontCtx.moveTo(vx, sy);
            frontCtx.lineTo(vx, sy + arm);
            frontCtx.moveTo(vx + w, sy);
            frontCtx.lineTo(vx + w, sy + arm);
            frontCtx.moveTo(cx, sy - tick * 0.65);
            frontCtx.lineTo(cx, sy + tick * 0.65);
            break;
          }
          case 'iris-split': {
            const lx = cx - w * 0.5 * p;
            const rx = cx + w * 0.5 * p;
            // Twin opposing vertical laser shutter bars opening from center
            frontCtx.moveTo(lx, vy - 5);
            frontCtx.lineTo(lx, vy + h + 5);
            frontCtx.moveTo(rx, vy - 5);
            frontCtx.lineTo(rx, vy + h + 5);
            // Shutter contact ticks at vertical midpoint
            frontCtx.moveTo(lx - tick * 0.7, cy);
            frontCtx.lineTo(lx + tick * 0.7, cy);
            frontCtx.moveTo(rx - tick * 0.7, cy);
            frontCtx.lineTo(rx + tick * 0.7, cy);
            break;
          }
          case 'radial-bloom': {
            const dx = w * 0.5 * p;
            const dy = h * 0.5 * p;
            const chX = dx * 0.14;
            const chY = dy * 0.14;
            // Crisp chamfered diamond aperture outline
            frontCtx.moveTo(cx - chX, cy - dy + chY);
            frontCtx.lineTo(cx + chX, cy - dy + chY);
            frontCtx.lineTo(cx + dx - chX, cy - chY);
            frontCtx.lineTo(cx + dx - chX, cy + chY);
            frontCtx.lineTo(cx + chX, cy + dy - chY);
            frontCtx.lineTo(cx - chX, cy + dy - chY);
            frontCtx.lineTo(cx - dx + chX, cy + chY);
            frontCtx.lineTo(cx - dx + chX, cy - chY);
            frontCtx.closePath();
            // Center lock crosshair
            frontCtx.moveTo(cx - tick, cy);
            frontCtx.lineTo(cx + tick, cy);
            frontCtx.moveTo(cx, cy - tick);
            frontCtx.lineTo(cx, cy + tick);
            break;
          }
          case 'fission': {
            const qx0 = cx - w * 0.5 * p;
            const qy0 = cy - h * 0.5 * p;
            const qw = w * p;
            const qh = h * p;
            // Expanding 4-quadrant split calipers + core lock cross
            traceCornerRegistrationMarks(frontCtx, qx0, qy0, qw, qh, arm);
            const coreTick = tick * (1.25 - p * 0.45);
            frontCtx.moveTo(cx - coreTick, cy);
            frontCtx.lineTo(cx + coreTick, cy);
            frontCtx.moveTo(cx, cy - coreTick);
            frontCtx.lineTo(cx, cy + coreTick);
            break;
          }
          case 'project-iris': {
            const px = cx - w * 0.5 * p;
            const py = cy - h * 0.5 * p;
            const pw = w * p;
            const ph = h * p;
            // Expanding luminous frame + 4 crisp target registration marks
            roundedRectPath(frontCtx, px, py, pw, ph, Math.max(4, r * p));
            traceCornerRegistrationMarks(frontCtx, vx, vy, w, h, arm);
            break;
          }
          case 'dock-iris': {
            const inv = 1 - p;
            const padX = (isDesktop ? 54 : 24) * inv;
            const padY = (isDesktop ? 36 : 18) * inv;
            const dx0 = vx - padX;
            const dy0 = vy - padY;
            const dw = w + padX * 2;
            const dh = h + padY * 2;
            // Crisp converging docking brackets + cardinal alignment ticks
            traceCornerRegistrationMarks(frontCtx, dx0, dy0, dw, dh, arm * 1.15);
            frontCtx.moveTo(cx, dy0 - tick * 0.8);
            frontCtx.lineTo(cx, dy0 + tick * 0.8);
            frontCtx.moveTo(cx, dy0 + dh - tick * 0.8);
            frontCtx.lineTo(cx, dy0 + dh + tick * 0.8);
            frontCtx.moveTo(dx0 - tick * 0.8, cy);
            frontCtx.lineTo(dx0 + tick * 0.8, cy);
            frontCtx.moveTo(dx0 + dw - tick * 0.8, cy);
            frontCtx.lineTo(dx0 + dw + tick * 0.8, cy);
            break;
          }
        }
      }
      frontCtx.globalAlpha = (isLightTheme ? 0.68 : 0.86) * maxEnv;
      frontCtx.strokeStyle = colors.artifactGyroFront;
      frontCtx.lineWidth = isDesktop ? 1.7 : 1.3;
      frontCtx.stroke();
      frontCtx.globalAlpha = 1;
    }

    return activeCount;
  }

  function render(now: number): void {
    if (destroyed) return;
    rafId = window.requestAnimationFrame(render);

    // Tier 2 live FPS probe: measures raw un-clamped frame deltas across 30-frame windows
    if (!fpsProbeDone) {
      if (fpsSkipFrames > 0) {
        fpsSkipFrames -= 1;
        fpsPrevNow = now;
      } else {
        const rawDeltaMs = fpsPrevNow > 0 ? now - fpsPrevNow : 0;
        fpsPrevNow = now;

        if (rawDeltaMs > 0 && rawDeltaMs <= FPS_MAX_VALID_DELTA_MS) {
          fpsWindowFrames += 1;
          fpsWindowDeltaSum += rawDeltaMs;
          if (rawDeltaMs > FPS_SLOW_FRAME_MS) {
            fpsWindowSlowFrames += 1;
          }

          if (fpsWindowFrames >= FPS_WINDOW_FRAMES) {
            const avgDelta = fpsWindowDeltaSum / fpsWindowFrames;
            const isSlowWindow =
              avgDelta > FPS_SLOW_AVG_DELTA_MS ||
              fpsWindowSlowFrames >= FPS_SLOW_FRAME_COUNT_THRESHOLD;

            if (isSlowWindow) {
              fpsConsecutiveSlowWindows += 1;
              if (fpsConsecutiveSlowWindows >= FPS_CONSECUTIVE_WINDOWS_REQUIRED) {
                fpsProbeDone = true;
                onLowFps?.();
              }
            } else {
              fpsConsecutiveSlowWindows = 0;
            }

            fpsWindowFrames = 0;
            fpsWindowDeltaSum = 0;
            fpsWindowSlowFrames = 0;
          }
        }
      }
    }

    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;

    // Live frame-accurate signed scroll velocity (guarantees instant bidirectional reversal
    // across wheel, trackpad, touch, keyboard, and programmatic scroll)
    const liveScrollY = window.scrollY;
    const liveVel = clamp((liveScrollY - prevScrollY) / dt, -4200, 4200);
    prevScrollY = liveScrollY;
    if (Math.abs(liveVel) > 6) {
      const velLerp = 1 - Math.exp(-14 * dt);
      scrollVelocity += (liveVel - scrollVelocity) * velLerp;
    } else {
      scrollVelocity *= Math.exp(-5.0 * dt);
    }

    // Smooth interpolation toward scroll progress & pointer parallax
    const lerpFactor = 1 - Math.exp(-7.5 * dt);
    smoothProgress += (targetProgress - smoothProgress) * lerpFactor;
    smoothPointerX += (targetPointerX - smoothPointerX) * (1 - Math.exp(-5.5 * dt));
    smoothPointerY += (targetPointerY - smoothPointerY) * (1 - Math.exp(-5.5 * dt));

    // Bidirectional velocity-reactive rotation: forward on scroll DOWN, smoothly reversed on scroll UP, calm forward drift when idle
    const signedIdleBoost = clamp(scrollVelocity * 0.0018, -3.2, 3.2);
    const signedArtBoost = clamp(scrollVelocity * 0.0024, -4.2, 4.2);
    const surgeSpinBoost = portalSurge > 0 ? Math.sin(portalSurge * Math.PI) * 3.6 : 0;
    const signedSurge = lastPortalReverse ? -surgeSpinBoost : surgeSpinBoost;
    idleTime += dt;
    idleAngleY += dt * (0.24 + signedIdleBoost * 0.62);
    artifactSpin += dt * (0.42 + signedArtBoost + signedSurge);
    const signedNodeStep = dt * (0.11 + clamp(scrollVelocity * 0.00065, -0.75, 0.75));
    nodeTravelPhase = (((nodeTravelPhase + signedNodeStep) % 1) + 1) % 1;
    ambientPulseTimer = (ambientPulseTimer + dt) % AMBIENT_PULSE_PERIOD_SEC;

    if (pulsePhase > 0) {
      pulsePhase += dt * 0.85;
      if (pulsePhase >= 1) {
        pulsePhase = 0;
      }
    }

    if (portalSurge > 0) {
      portalSurge += dt / PORTAL_SURGE_DURATION_SEC;
      if (portalSurge >= 1) {
        portalSurge = 0;
      }
    }

    let hasActivePortal = false;
    for (let p = 0; p < 2; p += 1) {
      const slot = portalSlots[p];
      if (slot.active) {
        slot.phase += dt / PORTAL_DURATION_SEC;
        if (slot.phase >= 1) {
          slot.active = false;
          slot.phase = 0;
        } else {
          hasActivePortal = true;
        }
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
          // Expand 3px outward (strictly inside the 4px+ ribbon gap) so 0 AA pixels ever bleed
          // into the video box even on mobile fractional DPR (1.25) during active portal bursts
          roundedRectPath(
            frontCtx,
            vx - 3,
            vy - 3,
            vt.width + 6,
            vt.height + 6,
            Math.max(0, vt.radius - 4)
          );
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

      // Front Draw Call 1: Nearest connecting edges (avgZ < -0.36) — dialed down so foreground typography stays crisp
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
        frontCtx.globalAlpha = 0.16 * weaveWave;
        frontCtx.strokeStyle = colors.frontWeaveEdge;
        frontCtx.lineWidth = isDesktop ? 1.35 : 1.1;
        frontCtx.stroke();
      }

      // Front Draw Call 2: Nearest vertex dots (projZ < -0.40) — subtle architectural glints
      const frontDotRadius = isDesktop ? 2.1 : 1.8;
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
        frontCtx.globalAlpha = 0.24 * weaveWave;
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

    // Evaluate continuous C¹ weighted section staging across all visible frames (zero teleports!)
    evaluateStageLifecycle(scrollX, scrollY, isDesktop);

    // Continuous Living Ambient 3D Constellation (backCtx + frontCtx inside evenodd cutout!)
    drawAmbientConstellation(dt, isDesktop);

    // Heroic Traveling Volumetric 3D Faceted Artifact (8 shapes, 3 spatial depth modes, damped C¹ tracking)
    drawTravelingArtifact(dt, scrollX, scrollY, isDesktop);

    // Luminous Architectural Screen-Under Mode on backCtx (z-0, About / Recommendations / Contact)
    drawScreenPlateMode(isDesktop);

    // Draw subtle batched 3-Act wireframe registration frames & inter-card gutter filaments
    drawStageLifecycle(scrollX, scrollY, isDesktop);

    // Live scrub-synced 3D laser & object materializers (strictly inside evenodd video cutout!)
    const activeMaterializerCount = drawActiveMaterializers(scrollX, scrollY, isDesktop);

    // Active 3D Morph-to-Div Portals & Corner Burst Sparks (strictly inside evenodd video cutout!)
    if (hasActivePortal) {
      drawSectionPortals(scrollX, scrollY, isDesktop);
    }
    updateAndDrawSparks(dt, isDesktop);

    if (frontCtx && hasVideoClip) {
      frontCtx.restore();
    }

    // Gated read-only telemetry snapshot (zero overhead in production when probe flag is unset)
    const win = window as unknown as {
      __KB_ENABLE_PERF_PROBE__?: boolean;
      __KB_MORPH_DEBUG__?: typeof debugSnapshot;
    };
    if (win.__KB_ENABLE_PERF_PROBE__) {
      debugSnapshot.artX = lastArtCenterX;
      debugSnapshot.artY = lastArtCenterY;
      debugSnapshot.artRadius = lastArtRadius;
      debugSnapshot.artScale = smoothArtScale;
      debugSnapshot.frontWeight = smoothFrontWeight;
      debugSnapshot.screenWeight = smoothScreenWeight;
      debugSnapshot.frontAlpha = frontReadabilityAlpha * smoothFrontWeight;
      debugSnapshot.activeShape = activeShapeIdx;
      debugSnapshot.inSafeGutter = inSafeGutter;
      debugSnapshot.pinnedProgress = pinnedShowcaseProgress;
      debugSnapshot.pinnedActive = pinnedShowcaseActive;
      debugSnapshot.textOverlap = smoothTextOverlap;
      debugSnapshot.activeFrameKind = lastLifecycleKind;
      debugSnapshot.entryPhase = lastEntryPhase;
      debugSnapshot.dwellWeight = lastDwellWeight;
      debugSnapshot.exitPhase = lastExitPhase;
      debugSnapshot.projGutterCount = projGutterCount;
      debugSnapshot.projRowGapCount = projRowGapCount;
      debugSnapshot.projColCount = projColCount;
      debugSnapshot.projRowCount = projRowCount;
      debugSnapshot.skillsHasCrossGutter = skillsHasCrossGutter;
      debugSnapshot.skillsCrossX = skillsCrossX;
      debugSnapshot.skillsCrossY = skillsCrossY;
      debugSnapshot.textSafeCount = textSafeCount;
      debugSnapshot.artifactSpin = artifactSpin;
      debugSnapshot.scrollVelocity = scrollVelocity;
      debugSnapshot.lastPortalReverse = lastPortalReverse;
      debugSnapshot.activeMaterializerCount = activeMaterializerCount;
      win.__KB_MORPH_DEBUG__ = debugSnapshot;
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
      if (velocity !== 0) {
        if (
          Math.sign(velocity) !== Math.sign(scrollVelocity) ||
          Math.abs(velocity) > Math.abs(scrollVelocity)
        ) {
          scrollVelocity = velocity;
        }
      }
      if (allPassed && !hasPulsed) {
        hasPulsed = true;
        pulsePhase = 0.01;
      } else if (!allPassed && progress < 0.85) {
        hasPulsed = false;
      }
    },
    setPinnedShowcaseProgress(progress: number, active: boolean): void {
      pinnedShowcaseProgress = clamp(progress, 0, 1);
      pinnedShowcaseActive = active;
    },
    setMaterializer(
      slotId: number,
      targetEl: HTMLElement | null,
      progress: number,
      style: MaterializerStyle
    ): void {
      if (destroyed || !Number.isInteger(slotId) || slotId < 0 || slotId >= MATERIALIZER_SLOT_COUNT) {
        return;
      }
      const slot = materializerSlots[slotId];
      if (!targetEl) {
        slot.active = false;
        slot.el = null;
        slot.progress = 0;
        return;
      }
      if (!Number.isFinite(progress) || progress <= 0.015 || progress >= 0.985) {
        if (slot.el === targetEl) {
          slot.active = false;
          slot.el = null;
          slot.progress = 0;
        }
        return;
      }
      if (slot.el !== targetEl) {
        if (!cacheMaterializerRect(slot, targetEl)) {
          slot.active = false;
          slot.el = null;
          slot.progress = 0;
          return;
        }
        slot.el = targetEl;
      }
      slot.active = true;
      slot.progress = clamp(progress, 0, 1);
      slot.style = style;
    },
    clearMaterializers,
    refreshTargets,
    getArtifactOrigin(): { x: number; y: number } {
      if (hasArtifactFrame) {
        return { x: lastArtCenterX, y: lastArtCenterY };
      }
      const fallbackW = width > 0 ? width : window.innerWidth;
      const fallbackH = height > 0 ? height : window.innerHeight;
      return { x: fallbackW * 0.5, y: fallbackH * 0.5 };
    },
    triggerSectionPortal(
      targetEl: HTMLElement,
      mode: PortalMode = 'prism',
      reverse = false
    ): void {
      if (destroyed || !targetEl) return;

      let docLeft = 0;
      let docTop = 0;
      let tWidth = 0;
      let tHeight = 0;
      let tRadius = 16;
      let isVideoExclude = targetEl.hasAttribute('data-video-exclude');
      let found = false;

      for (let i = 0; i < wrapTargets.length; i += 1) {
        if (wrapTargets[i].el === targetEl) {
          docLeft = wrapTargets[i].left;
          docTop = wrapTargets[i].top;
          tWidth = wrapTargets[i].width;
          tHeight = wrapTargets[i].height;
          tRadius = wrapTargets[i].radius;
          isVideoExclude = isVideoExclude || wrapTargets[i].isVideoExclude;
          found = true;
          break;
        }
      }

      if (!found) {
        for (let i = 0; i < videoExcludeTargets.length; i += 1) {
          if (videoExcludeTargets[i].el === targetEl) {
            docLeft = videoExcludeTargets[i].left;
            docTop = videoExcludeTargets[i].top;
            tWidth = videoExcludeTargets[i].width;
            tHeight = videoExcludeTargets[i].height;
            tRadius = videoExcludeTargets[i].radius;
            isVideoExclude = true;
            found = true;
            break;
          }
        }
      }

      if (!found) {
        if (targetEl.offsetParent === null || targetEl.offsetWidth <= 0 || targetEl.offsetHeight <= 0) {
          return;
        }
        const layoutRect = getLayoutDocumentRect(targetEl);
        docLeft = layoutRect.left;
        docTop = layoutRect.top;
        tWidth = layoutRect.width;
        tHeight = layoutRect.height;
      }

      // Select free slot from 2-slot fixed pool, or recycle the oldest active slot
      let slot: PortalSlot;
      if (!portalSlots[0].active) {
        slot = portalSlots[0];
      } else if (!portalSlots[1].active) {
        slot = portalSlots[1];
      } else {
        slot = portalSlots[0].phase >= portalSlots[1].phase ? portalSlots[0] : portalSlots[1];
      }

      const parity = portalTriggerSeq % 2;
      portalTriggerSeq += 1;

      const scanHorizontal = targetEl.hasAttribute('data-evolution-grid')
        ? tWidth > tHeight * 1.15
        : !targetEl.hasAttribute('data-about-console') && tWidth > tHeight * 1.8;

      slot.active = true;
      slot.reverse = reverse;
      slot.mode = mode;
      slot.phase = 0.001;
      slot.docLeft = docLeft;
      slot.docTop = docTop;
      slot.width = tWidth;
      slot.height = tHeight;
      slot.radius = tRadius;
      slot.isVideoExclude = isVideoExclude;
      slot.scanHorizontal = scanHorizontal;
      slot.ringTiltX = parity === 0 ? 0.62 : 0.78;
      slot.ringTiltZ = parity === 0 ? 0.34 : -0.34;
      slot.spinOffset = artifactSpin;
      lastPortalReverse = reverse;

      // Spawn mode-tailored sparks into pre-allocated Float32Array ring buffer (zero GC)
      const isDesktopNow = width >= 1024;
      const sparkBudget = isDesktopNow ? SPARK_POOL_DESKTOP : SPARK_POOL_MOBILE;
      const burstCount = reverse
        ? isDesktopNow
          ? 8
          : 4
        : mode === 'finale'
          ? isDesktopNow
            ? 16
            : 8
          : isDesktopNow
            ? 12
            : 6;
      const coreCount = burstCount >> 1;
      const ox = hasArtifactFrame ? lastArtCenterX : width * 0.5;
      const oy = hasArtifactFrame ? lastArtCenterY : height * 0.5;
      const pad = isVideoExclude ? 9 : 0;
      const vx = docLeft - window.scrollX - pad;
      const vy = docTop - window.scrollY - pad;
      const vw = tWidth + pad * 2;
      const vh = tHeight + pad * 2;
      const tcx = vx + vw * 0.5;
      const tcy = vy + vh * 0.5;
      const baseAngle = Math.atan2(tcy - oy, tcx - ox);

      for (let s = 0; s < burstCount; s += 1) {
        const idx = sparkCursor % sparkBudget;
        sparkCursor = (sparkCursor + 1) % sparkBudget;

        if (reverse) {
          // Gentle inward-pulling collector sparks from section corners/edges back toward artifact core
          const ci = s % 4;
          const sx = ci === 0 || ci === 3 ? vx : vx + vw;
          const sy = ci < 2 ? vy : vy + Math.min(vh, height * 0.85);
          const toOx = ox - sx;
          const toOy = oy - sy;
          const dist = Math.hypot(toOx, toOy) || 1;
          const pullSpeed = Math.min(isDesktopNow ? 360 : 220, Math.max(120, dist * 1.15));
          sparkX[idx] = sx + (toOx / dist) * ((s >> 2) * 26);
          sparkY[idx] = sy + (toOy / dist) * ((s >> 2) * 26);
          sparkVx[idx] = (toOx / dist) * pullSpeed;
          sparkVy[idx] = (toOy / dist) * pullSpeed;
          sparkLen[idx] = 0.9;
        } else if (mode === 'finale') {
          // Full 360-degree Astrolabe spark ring bursting around the Contact window center
          const ang = (s / burstCount) * TAU + (parity === 0 ? 0.08 : -0.08);
          const speed = (isDesktopNow ? 260 : 170) + (s % 3) * 62;
          sparkX[idx] = tcx + Math.cos(ang) * 16;
          sparkY[idx] = tcy + Math.sin(ang) * 16;
          sparkVx[idx] = Math.cos(ang) * speed;
          sparkVy[idx] = Math.sin(ang) * speed;
          sparkLen[idx] = 1.25;
        } else if (mode === 'ripple') {
          // Radial timeline-node shockwave sparks spraying outward from left hinge
          const hx = vx - (isDesktopNow ? 22 : 14);
          const hy = vy + Math.min(34, vh * 0.24);
          const ang = ((s / Math.max(1, burstCount - 1)) - 0.5) * 2.55;
          const speed = (isDesktopNow ? 235 : 155) + (s % 3) * 52;
          sparkX[idx] = hx;
          sparkY[idx] = hy;
          sparkVx[idx] = Math.cos(ang) * speed;
          sparkVy[idx] = Math.sin(ang) * speed;
          sparkLen[idx] = 1.05;
        } else if (mode === 'scan') {
          // Holographic blueprint scanline sparks gliding off leading edge
          const frac = (s + 0.5) / burstCount;
          if (scanHorizontal) {
            const sy = vy + vh * frac;
            const speed = (isDesktopNow ? 210 : 140) + (s % 3) * 44;
            sparkX[idx] = vx;
            sparkY[idx] = sy;
            sparkVx[idx] = speed;
            sparkVy[idx] = ((s % 3) - 1) * 32;
          } else {
            const sx = vx + vw * frac;
            const speed = (isDesktopNow ? 200 : 135) + (s % 3) * 44;
            sparkX[idx] = sx;
            sparkY[idx] = vy;
            sparkVx[idx] = ((s % 3) - 1) * 38;
            sparkVy[idx] = speed;
          }
          sparkLen[idx] = 0.95;
        } else if (mode === 'split') {
          // 4-way mitosis sparks erupting symmetrically from grid center toward quadrants
          const qi = s % 4;
          const dirX = qi === 0 || qi === 2 ? -1 : 1;
          const dirY = qi < 2 ? -1 : 1;
          const ang = Math.atan2(dirY, dirX) + ((s % 3) - 1) * 0.22;
          const speed = (isDesktopNow ? 255 : 165) + (s % 3) * 54;
          sparkX[idx] = tcx + dirX * 12;
          sparkY[idx] = tcy + dirY * 12;
          sparkVx[idx] = Math.cos(ang) * speed;
          sparkVy[idx] = Math.sin(ang) * speed;
          sparkLen[idx] = 1.1;
        } else if (s < coreCount) {
          // Default 'prism': artifact core radial burst streaks toward target
          const spread = ((s / Math.max(1, coreCount - 1)) - 0.5) * 1.9 + (parity === 0 ? 0.12 : -0.12);
          const ang = baseAngle + spread;
          const speed = (isDesktopNow ? 260 : 175) + (s % 3) * 58;
          sparkX[idx] = ox + Math.cos(ang) * 10;
          sparkY[idx] = oy + Math.sin(ang) * 10;
          sparkVx[idx] = Math.cos(ang) * speed;
          sparkVy[idx] = Math.sin(ang) * speed;
          sparkLen[idx] = 1.15;
        } else {
          // Default 'prism': outward corner sparks shooting cleanly off the 4 target corners
          const ci = (s - coreCount) % 4;
          const cx = ci === 0 || ci === 3 ? vx : vx + vw;
          const cy = ci < 2 ? vy : vy + vh;
          const dirX = ci === 0 || ci === 3 ? -1 : 1;
          const dirY = ci < 2 ? -1 : 1;
          const cornerAng = Math.atan2(dirY, dirX) + ((s % 3) - 1) * 0.24;
          const speed = (isDesktopNow ? 210 : 140) + (s % 3) * 45;
          sparkX[idx] = cx;
          sparkY[idx] = cy;
          sparkVx[idx] = Math.cos(cornerAng) * speed;
          sparkVy[idx] = Math.sin(cornerAng) * speed;
          sparkLen[idx] = 0.95;
        }
        sparkLife[idx] = 1;
      }

      // Kinetic surge on the 3D artifact so it visibly ejects/projects the section
      portalSurge = 0.001;
    },
    destroy(): void {
      destroyed = true;
      clearMaterializers();
      portalSlots[0].active = false;
      portalSlots[0].phase = 0;
      portalSlots[1].active = false;
      portalSlots[1].phase = 0;
      sparkLife.fill(0);
      portalSurge = 0;
      hasArtifactFrame = false;
      hasSmoothInit = false;
      needsSmoothSnap = true;
      pinnedShowcaseProgress = 0;
      pinnedShowcaseActive = false;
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
      stageFrames = [];
      textSafeCount = 0;
      projGutterCount = 0;
      projRowGapCount = 0;
      skillsHasCrossGutter = false;
      lifecycleSlots[0].frame = null;
      lifecycleSlots[1].frame = null;
      ctx.clearRect(0, 0, width, height);
      frontCtx?.clearRect(0, 0, width, height);
    },
  };
}
