/**
 * Pure 60 fps 3D Morphing Canvas Stage (Zero external 3D dependencies).
 * Lazily imported ONLY in `data-motion="full"` + `data-contrast!="high"`.
 *
 * Morphs continuously across 5 architectural 3D forms with identical vertex topology (192 verts):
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

interface ThemePalette {
  edgePrimary: [number, number, number];
  edgeSecondary: [number, number, number];
  nodeBright: [number, number, number];
  facetFill: [number, number, number];
  pulseColor: [number, number, number];
  baseEdgeAlpha: number;
  baseFacetAlpha: number;
  glowAlpha: number;
}

const DARK_PALETTE: ThemePalette = {
  edgePrimary: [16, 185, 129],    // #10B981 emerald
  edgeSecondary: [34, 211, 238],  // #22D3EE cyan
  nodeBright: [52, 211, 153],     // #34D399 bright emerald
  facetFill: [16, 185, 129],
  pulseColor: [52, 211, 153],
  baseEdgeAlpha: 0.56,
  baseFacetAlpha: 0.08,
  glowAlpha: 0.14,
};

const LIGHT_PALETTE: ThemePalette = {
  edgePrimary: [37, 99, 235],     // #2563EB royal blue
  edgeSecondary: [99, 102, 241],  // #6366F1 indigo
  nodeBright: [59, 130, 246],     // #3B82F6 blue
  facetFill: [37, 99, 235],
  pulseColor: [5, 150, 105],      // #059669 emerald completion pulse
  baseEdgeAlpha: 0.48,
  baseFacetAlpha: 0.065,
  glowAlpha: 0.1,
};

const U_COUNT = 16;
const V_COUNT = 12;
const VERTEX_COUNT = U_COUNT * V_COUNT; // 192 unified vertices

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
 * so any spherical direction can be projected onto a sharp crystal facet.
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
  const inradius = 0.86;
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

      // Ray-plane intersection against the tightest icosahedral face plane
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
  const R = 0.88;
  const r = 0.28;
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
  const turns = 2.1;

  for (let v = 0; v < V_COUNT; v += 1) {
    const isSecondStrand = v >= V_COUNT / 2;
    const localV = v % (V_COUNT / 2); // 0..5 tubular ring around each strand
    const tubeAngle = (localV / (V_COUNT / 2)) * TAU;
    const strandPhase = isSecondStrand ? Math.PI : 0;
    const tubeRadius = 0.14;
    const helixRadius = 0.58;

    for (let u = 0; u < U_COUNT; u += 1) {
      const t = u / (U_COUNT - 1); // 0..1 along spine
      const y = (t * 2 - 1) * 1.08;
      const angle = t * turns * TAU + strandPhase;

      const cx = Math.cos(angle) * helixRadius;
      const cz = Math.sin(angle) * helixRadius;

      // Radial + vertical tube offset around the helix spine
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
    const isInnerCore = v >= 8;
    const halfSize = isInnerCore ? 0.44 : 0.86;
    const localV = isInnerCore ? v - 8 : v;
    const localCount = isInnerCore ? 4 : 8;
    const lat = ((localV + 0.5) / localCount) * Math.PI;
    const sinLat = Math.sin(lat);
    const cosLat = Math.cos(lat);

    for (let u = 0; u < U_COUNT; u += 1) {
      const lon = (u / U_COUNT) * TAU + (isInnerCore ? Math.PI / 4 : 0);
      const dx = sinLat * Math.cos(lon);
      const dy = cosLat;
      const dz = sinLat * Math.sin(lon);

      // L-infinity projection maps spherical rays cleanly onto crisp cube faces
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
 * Form 4 (Recommendations & Contact): Refined Orbital Precision Sphere with Equatorial Halo.
 */
function buildOrbitalSphereForm(): Vec3[] {
  const verts: Vec3[] = new Array(VERTEX_COUNT);

  for (let v = 0; v < V_COUNT; v += 1) {
    const isHalo = v === 0 || v === V_COUNT - 1;
    for (let u = 0; u < U_COUNT; u += 1) {
      const lon = (u / U_COUNT) * TAU;
      if (isHalo) {
        // Two tilted orbital rings framing the central sphere
        const ringR = v === 0 ? 1.18 : 1.06;
        const tilt = v === 0 ? 0.42 : -0.52;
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
        const r = 0.78;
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
 * Fixed structural edges and facets shared by all 5 forms (zero popping during morphs).
 */
function buildTopology(): {
  edges: [number, number, number][]; // [a, b, group: 0=primary, 1=secondary]
  quads: [number, number, number, number][];
} {
  const edges: [number, number, number][] = [];
  const quads: [number, number, number, number][] = [];

  for (let v = 0; v < V_COUNT; v += 1) {
    for (let u = 0; u < U_COUNT; u += 1) {
      const curr = v * U_COUNT + u;
      const nextU = v * U_COUNT + ((u + 1) % U_COUNT);

      // Ring / horizontal structural edge
      edges.push([curr, nextU, v % 2 === 0 ? 0 : 1]);

      if (v < V_COUNT - 1) {
        const nextV = (v + 1) * U_COUNT + u;
        const diag = (v + 1) * U_COUNT + ((u + 1) % U_COUNT);

        // Meridian edge on every other column for clean architectural density
        if (u % 2 === 0) {
          edges.push([curr, nextV, 1]);
        }

        // Translucent facets on alternating checkerboard cells for crisp depth without clutter
        if ((u + v) % 2 === 0) {
          quads.push([curr, nextU, diag, nextV]);
        }
      }
    }
  }

  return { edges, quads };
}

function readThemePalette(): ThemePalette {
  return document.documentElement.dataset.theme === 'light' ? LIGHT_PALETTE : DARK_PALETTE;
}

export function initMorphStage3D(canvas: HTMLCanvasElement): MorphStageController {
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) {
    return {
      setScrollState: () => {},
      destroy: () => {},
    };
  }

  const forms: Vec3[][] = [
    buildCrystalForm(),
    buildTorusForm(),
    buildHelixForm(),
    buildCubeMatrixForm(),
    buildOrbitalSphereForm(),
  ];
  const { edges, quads } = buildTopology();

  // Pre-allocated typed buffers to guarantee zero per-frame garbage collection
  const projX = new Float32Array(VERTEX_COUNT);
  const projY = new Float32Array(VERTEX_COUNT);
  const projZ = new Float32Array(VERTEX_COUNT);
  const projScale = new Float32Array(VERTEX_COUNT);
  const quadOrder = new Int32Array(quads.length);
  const quadDepth = new Float32Array(quads.length);
  for (let i = 0; i < quads.length; i += 1) {
    quadOrder[i] = i;
  }

  let width = 0;
  let height = 0;
  let dpr = 1;
  let destroyed = false;
  let rafId = 0;
  let lastTime = performance.now();

  let palette = readThemePalette();
  let targetProgress = 0;
  let smoothProgress = 0;
  let scrollVelocity = 0;
  let targetPointerX = 0;
  let targetPointerY = 0;
  let smoothPointerX = 0;
  let smoothPointerY = 0;
  let idleAngleY = 0;
  let hasPulsed = false;
  let pulsePhase = 0; // 0 = inactive, >0..1 = expanding completion pulse

  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function resize(): void {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function onThemeChange(): void {
    palette = readThemePalette();
  }

  function onPointerMove(event: PointerEvent): void {
    if (width <= 0 || height <= 0) return;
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

    // Gentle continuous idle spin + subtle velocity boost (especially vivid in helix section)
    const speedBoost = 1 + Math.min(3.5, Math.abs(scrollVelocity) * 0.0016);
    idleAngleY += dt * 0.24 * speedBoost;

    // Advance one-shot completion pulse when 8/8 passed
    if (pulsePhase > 0) {
      pulsePhase += dt * 0.85;
      if (pulsePhase >= 1) {
        pulsePhase = 0;
      }
    }

    // Determine active morph pair across the 5 forms
    const scaled = clamp(smoothProgress, 0, 1) * (forms.length - 1);
    const idxA = Math.min(forms.length - 1, Math.floor(scaled));
    const idxB = Math.min(forms.length - 1, idxA + 1);
    const localT = smoothstep(scaled - idxA);

    const formA = forms[idxA];
    const formB = forms[idxB];

    // Choreographed camera rotation & subtle stage drift across scroll
    const rotY = idleAngleY + smoothProgress * Math.PI * 2.2 + smoothPointerX * 0.34;
    const rotX = 0.28 + Math.sin(smoothProgress * Math.PI * 2) * 0.42 - smoothPointerY * 0.26;
    const rotZ = Math.cos(smoothProgress * Math.PI * 1.5) * 0.16;

    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);
    const cosX = Math.cos(rotX);
    const sinX = Math.sin(rotX);
    const cosZ = Math.cos(rotZ);
    const sinZ = Math.sin(rotZ);

    // Subtle spatial drift across sections so the 3D sculpture feels alive behind cards
    const isDesktop = width >= 1024;
    const centerX =
      width * 0.5 +
      Math.sin(smoothProgress * Math.PI * 2.5) * (isDesktop ? width * 0.08 : width * 0.03);
    const centerY =
      height * 0.5 +
      Math.cos(smoothProgress * Math.PI * 2) * (isDesktop ? height * 0.035 : height * 0.02);

    const baseRadius = Math.min(width, height) * (isDesktop ? 0.34 : 0.38);
    const fov = 3.8;

    // 1. Morph & project all 192 vertices
    for (let i = 0; i < VERTEX_COUNT; i += 1) {
      const a = formA[i];
      const b = formB[i];
      const mx = a.x + (b.x - a.x) * localT;
      const my = a.y + (b.y - a.y) * localT;
      const mz = a.z + (b.z - a.z) * localT;

      // Rotate Y
      const x1 = mx * cosY + mz * sinY;
      const z1 = -mx * sinY + mz * cosY;

      // Rotate X
      const y2 = my * cosX - z1 * sinX;
      const z2 = my * sinX + z1 * cosX;

      // Rotate Z
      const x3 = x1 * cosZ - y2 * sinZ;
      const y3 = x1 * sinZ + y2 * cosZ;

      const persp = fov / (fov + z2 + 1.45);
      projX[i] = centerX + x3 * baseRadius * persp;
      projY[i] = centerY + y3 * baseRadius * persp;
      projZ[i] = z2;
      projScale[i] = persp;
    }

    // Clear viewport
    ctx!.clearRect(0, 0, width, height);

    // 2. Soft ambient core glow behind the sculpture
    const [pr, pg, pb] = palette.edgePrimary;
    const [sr, sg, sb] = palette.edgeSecondary;
    const glowRadius = baseRadius * 1.42;
    const grad = ctx!.createRadialGradient(centerX, centerY, 0, centerX, centerY, glowRadius);
    grad.addColorStop(0, `rgba(${pr}, ${pg}, ${pb}, ${palette.glowAlpha})`);
    grad.addColorStop(0.52, `rgba(${sr}, ${sg}, ${sb}, ${(palette.glowAlpha * 0.45).toFixed(3)})`);
    grad.addColorStop(1, `rgba(${sr}, ${sg}, ${sb}, 0)`);
    ctx!.fillStyle = grad;
    ctx!.fillRect(centerX - glowRadius, centerY - glowRadius, glowRadius * 2, glowRadius * 2);

    // 3. Depth-sorted translucent crystalline facets
    const [fr, fg, fb] = palette.facetFill;
    for (let i = 0; i < quads.length; i += 1) {
      const q = quads[i];
      quadDepth[i] = (projZ[q[0]] + projZ[q[1]] + projZ[q[2]] + projZ[q[3]]) * 0.25;
      quadOrder[i] = i;
    }

    // Insertion sort on near-sorted depth order (fast, zero allocations)
    for (let i = 1; i < quadOrder.length; i += 1) {
      const key = quadOrder[i];
      const keyZ = quadDepth[key];
      let j = i - 1;
      while (j >= 0 && quadDepth[quadOrder[j]] < keyZ) {
        quadOrder[j + 1] = quadOrder[j];
        j -= 1;
      }
      quadOrder[j + 1] = key;
    }

    for (let i = 0; i < quadOrder.length; i += 1) {
      const q = quads[quadOrder[i]];
      const a = q[0];
      const b = q[1];
      const c = q[2];
      const d = q[3];

      // 2D signed area cull + subtle shading by depth
      const ax = projX[b] - projX[a];
      const ay = projY[b] - projY[a];
      const bx = projX[c] - projX[a];
      const by = projY[c] - projY[a];
      const cross = ax * by - ay * bx;
      if (Math.abs(cross) < 6) continue;

      const avgZ = quadDepth[quadOrder[i]];
      const depthNorm = clamp((1.3 - avgZ) / 2.6, 0.15, 1);
      const alpha = palette.baseFacetAlpha * depthNorm * (cross > 0 ? 1 : 0.45);

      ctx!.fillStyle = `rgba(${fr}, ${fg}, ${fb}, ${alpha.toFixed(3)})`;
      ctx!.beginPath();
      ctx!.moveTo(projX[a], projY[a]);
      ctx!.lineTo(projX[b], projY[b]);
      ctx!.lineTo(projX[c], projY[c]);
      ctx!.lineTo(projX[d], projY[d]);
      ctx!.closePath();
      ctx!.fill();
    }

    // 4. Crisp glowing wireframe edges (depth-shaded)
    ctx!.lineWidth = isDesktop ? 1.15 : 0.95;
    for (let i = 0; i < edges.length; i += 1) {
      const [a, b, group] = edges[i];
      const avgZ = (projZ[a] + projZ[b]) * 0.5;
      const depthNorm = clamp((1.35 - avgZ) / 2.7, 0.12, 1);
      const alpha = palette.baseEdgeAlpha * depthNorm;
      const rgb = group === 0 ? palette.edgePrimary : palette.edgeSecondary;

      ctx!.strokeStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha.toFixed(3)})`;
      ctx!.beginPath();
      ctx!.moveTo(projX[a], projY[a]);
      ctx!.lineTo(projX[b], projY[b]);
      ctx!.stroke();
    }

    // 5. Luminous vertex nodes on alternating intersections
    const [nr, ng, nb] = palette.nodeBright;
    for (let i = 0; i < VERTEX_COUNT; i += 2) {
      const depthNorm = clamp((1.3 - projZ[i]) / 2.5, 0.15, 1);
      const radius = (1.15 + depthNorm * 1.35) * projScale[i];
      ctx!.fillStyle = `rgba(${nr}, ${ng}, ${nb}, ${(0.28 + depthNorm * 0.58).toFixed(3)})`;
      ctx!.beginPath();
      ctx!.arc(projX[i], projY[i], radius, 0, TAU);
      ctx!.fill();
    }

    // 6. Soft emerald completion pulse wave when reaching 8/8 passed
    if (pulsePhase > 0) {
      const [cr, cg, cb] = palette.pulseColor;
      const ease = 1 - Math.pow(1 - pulsePhase, 3);
      const ringRadius = baseRadius * (0.45 + ease * 1.25);
      const ringAlpha = (1 - pulsePhase) * 0.55;
      ctx!.strokeStyle = `rgba(${cr}, ${cg}, ${cb}, ${ringAlpha.toFixed(3)})`;
      ctx!.lineWidth = 2.2 * (1 - pulsePhase * 0.5);
      ctx!.beginPath();
      ctx!.arc(centerX, centerY, ringRadius, 0, TAU);
      ctx!.stroke();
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
    },
  };
}
