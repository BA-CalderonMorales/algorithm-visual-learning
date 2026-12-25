import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  InstancedMesh,
  Line,
  LineBasicMaterial,
  LineSegments,
  MeshBasicMaterial,
  Object3D,
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
} from 'three';
import type { AmbientPalette } from './palette.ts';

interface TargetTransform {
  x: number;
  y: number;
  z: number;
  sx: number;
  sy: number;
  sz: number;
  phase: number;
  role: 0 | 1 | 2;
}

export interface AmbientController {
  setDomain(domain: string): void;
  setPalette(palette: AmbientPalette): void;
  setPointer(nx: number, ny: number): void;
  setScroll(ratio: number): void;
  setReducedMotion(reduced: boolean): void;
  setPaused(paused: boolean): void;
  triggerPulse(): void;
  resize(width: number, height: number): void;
  destroy(): void;
}

function buildTargets(domain: string, count: number, halfWidth: number): TargetTransform[] {
  const items: TargetTransform[] = [];
  const compactView = halfWidth < 6.4;
  const flank = compactView ? Math.max(2.1, halfWidth * 0.78) : Math.max(6.8, halfWidth * 0.8);

  for (let i = 0; i < count; i++) {
    const t = count > 1 ? i / (count - 1) : 0.5;
    const side = i % 2 === 0 ? -1 : 1;
    const rank = Math.floor(i / 2);
    const half = Math.max(1, Math.ceil(count / 2) - 1);
    const u = rank / half;
    const phase = i * 0.63;

    if (compactView) {
      // Frame the upper-right hero corner and outer margins cleanly on phones and tablets.
      const band = i % 2 === 0 ? 1 : -1;
      const x = band > 0 ? flank * (0.15 + u * 0.85) : (u - 0.5) * flank * 2.05;
      const y = band * (4.15 + (rank % 3) * 0.75) + (domain === 'algorithms' ? (rank % 2) * 0.25 : 0);
      const barH = domain === 'algorithms' ? 0.42 + ((i * 5 + 2) % 5) * 0.22 : 0.34 + (i % 3) * 0.1;
      const s = 0.32 + (i % 3) * 0.08;
      items.push({
        x,
        y,
        z: -2.4 - (rank % 3) * 1.1,
        sx: domain === 'algorithms' ? 0.32 : s,
        sy: barH,
        sz: s,
        phase,
        role: (i % 3) as 0 | 1 | 2,
      });
      continue;
    }

    if (domain === 'algorithms') {
      // Sorting bars arranged along the left and right study margins.
      const x = side * (flank * 0.84 + (rank % 3) * 0.85);
      const barH = 0.65 + ((i * 5 + 2) % 7) * 0.38;
      const y = -3.4 + (Math.floor(rank / 3) * 2.4 + barH * 0.5);
      items.push({ x, y, z: -2.2 - (rank % 3) * 1.4, sx: 0.42, sy: barH, sz: 0.42, phase, role: (i % 3) as 0 | 1 | 2 });
    } else if (domain === 'discrete') {
      // Induction staircase & proof lattice stepping upward.
      const step = (t - 0.5) * 2;
      const x = step * flank * 1.12;
      const y = step * 3.8 + ((i % 3) - 1) * 1.05;
      const z = -2.8 - Math.abs(step) * 2.2;
      items.push({ x, y, z, sx: 0.58, sy: 0.58, sz: 0.18, phase, role: (i % 3) as 0 | 1 | 2 });
    } else if (domain === 'complexity') {
      // Sweeping asymptotic growth strata across depth.
      const x = (t - 0.5) * flank * 2.2;
      const logCurve = Math.log2(2 + t * 14) * 0.9 - 2.6;
      const quadCurve = t * t * 5.8 - 2.8;
      const y = i % 2 === 0 ? logCurve : quadCurve;
      items.push({ x, y, z: -2.5 - (i % 4) * 0.9, sx: 0.36, sy: 0.36, sz: 0.36, phase, role: (i % 2) as 0 | 1 });
    } else if (domain === 'structures') {
      // Binary-tree inspired tiered prism constellation.
      const level = Math.floor(Math.log2(i + 1));
      const levelStart = (1 << level) - 1;
      const levelWidth = 1 << level;
      const posInLevel = (i - levelStart + 0.5) / levelWidth - 0.5;
      const x = posInLevel * flank * 2.25;
      const y = 4.2 - level * 1.95;
      const z = -2.2 - level * 0.7;
      items.push({ x, y, z, sx: 0.56, sy: 0.42, sz: 0.42, phase, role: (level % 3) as 0 | 1 | 2 });
    } else if (domain === 'problems') {
      // Twin pointer brackets framing a drifting array lattice.
      const isPointer = i < 4;
      const x = isPointer ? side * (flank * 0.72 + rank * 0.8) : (u - 0.5) * flank * 2.15;
      const y = isPointer ? (rank % 2 === 0 ? 3.2 : -3.2) : side * (2.2 + (rank % 3) * 1.15);
      const s = isPointer ? 0.68 : 0.44;
      items.push({
        x,
        y,
        z: isPointer ? -1.4 : -3.4,
        sx: s,
        sy: s,
        sz: s,
        phase,
        role: isPointer ? 2 : ((i % 2) as 0 | 1),
      });
    } else {
      // Home study constellation: open center, calm architectural clusters in margins and hero band.
      const angle = u * Math.PI * 1.65 - 0.8;
      const x = side * (flank * 0.82 + Math.cos(angle * 2) * 1.2);
      const y = (u - 0.5) * 8.4 + Math.sin(angle) * 0.6;
      const z = -2.4 - (rank % 4) * 1.15;
      const s = 0.34 + (i % 3) * 0.14;
      items.push({ x, y, z, sx: s, sy: s, sz: s, phase, role: (i % 3) as 0 | 1 | 2 });
    }
  }
  return items;
}

function updateCurvePoints(positions: Float32Array, domain: string, time: number, halfWidth: number, pulse: number) {
  const segments = positions.length / 3;
  const span = Math.max(6, halfWidth * 2.15);
  const yOffset = halfWidth < 6.4 ? 3.5 : 0.4;
  for (let i = 0; i < segments; i++) {
    const u = i / (segments - 1);
    const x = (u - 0.5) * span;
    let y = 0;
    if (domain === 'complexity') {
      y = -3.4 + Math.pow(u, 1.85) * 6.8 + Math.sin(u * 5 + time * 0.6) * 0.18;
    } else if (domain === 'algorithms') {
      y = -2.2 + Math.floor(u * 8) * 0.62 + Math.sin(time * 0.9 + u * 6) * 0.25;
    } else if (domain === 'discrete') {
      y = -2.8 + Math.round(u * 6) * 0.95 + Math.cos(time * 0.5 + u * 4) * 0.12;
    } else if (domain === 'structures') {
      y = Math.cos((u - 0.5) * Math.PI * 2.4) * 2.1 + Math.sin(time * 0.55 + u * 5) * 0.3;
    } else if (domain === 'problems') {
      y = Math.sin(u * Math.PI * 3 + time * 0.6) * 1.45;
    } else {
      y = Math.sin(u * Math.PI * 2 + time * 0.35) * 1.5 + yOffset;
    }
    const z = -4.2 + Math.sin(u * Math.PI + time * 0.4) * 0.9 + pulse * 0.35;
    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;
  }
}

export function createAmbientScene(
  mountEl: HTMLElement,
  initialDomain: string,
  initialPalette: AmbientPalette,
  { compact, reducedMotion }: { compact: boolean; reducedMotion: boolean },
): AmbientController | null {
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({
      alpha: true,
      antialias: !compact,
      powerPreference: 'low-power',
      stencil: false,
      depth: false,
    });
  } catch {
    return null;
  }

  const canvas = renderer.domElement;
  canvas.style.display = 'block';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.pointerEvents = 'none';
  mountEl.append(canvas);

  const scene = new Scene();
  const camera = new PerspectiveCamera(42, 1, 0.1, 60);
  camera.position.set(0, 0, 14.5);

  const count = compact ? 14 : 26;
  const boxGeo = new BoxGeometry(1, 1, 1);
  const wireMat = new MeshBasicMaterial({
    color: 0xffffff,
    wireframe: true,
    transparent: true,
    opacity: initialPalette.nodeOpacity,
    depthWrite: false,
  });
  const nodes = new InstancedMesh(boxGeo, wireMat, count);
  scene.add(nodes);

  const edgePairs: Array<[number, number]> = [];
  for (let i = 0; i < count; i++) {
    if (i + 2 < count) edgePairs.push([i, i + 2]);
    if (i % 3 === 0 && i + 1 < count) edgePairs.push([i, i + 1]);
  }
  const edgePositions = new Float32Array(edgePairs.length * 6);
  const edgeGeo = new BufferGeometry();
  edgeGeo.setAttribute('position', new BufferAttribute(edgePositions, 3));
  const edgeMat = new LineBasicMaterial({
    color: new Color(initialPalette.edge),
    transparent: true,
    opacity: initialPalette.edgeOpacity,
    depthWrite: false,
  });
  const edges = new LineSegments(edgeGeo, edgeMat);
  scene.add(edges);

  const curveVerts = compact ? 32 : 48;
  const curvePositions = new Float32Array(curveVerts * 3);
  const curveGeo = new BufferGeometry();
  curveGeo.setAttribute('position', new BufferAttribute(curvePositions, 3));
  const curveMat = new LineBasicMaterial({
    color: new Color(initialPalette.secondary),
    transparent: true,
    opacity: initialPalette.curveOpacity,
    depthWrite: false,
  });
  const curve = new Line(curveGeo, curveMat);
  scene.add(curve);

  let domain = initialDomain;
  let palette = initialPalette;
  let halfWidth = 9.5;
  let targets = buildTargets(domain, count, halfWidth);
  const current = targets.map((t) => ({ ...t }));
  const dummy = new Object3D();
  const colorA = new Color();
  const colorB = new Color();
  const colorC = new Color();

  let pointerX = 0;
  let pointerY = 0;
  let scrollRatio = 0;
  let camX = 0;
  let camY = 0;
  let camZ = 14.5;
  let pulse = 0;
  let reduced = reducedMotion;
  let paused = document.hidden;
  let destroyed = false;
  let rafId = 0;
  let lastFrame = 0;
  let elapsed = 0;
  const minFrameMs = compact ? 33 : 16;

  function applyPalette() {
    colorA.set(palette.primary);
    colorB.set(palette.secondary);
    colorC.set(palette.accent);
    const compactScale = compact ? 0.68 : 1;
    wireMat.opacity = palette.nodeOpacity * compactScale;
    edgeMat.color.set(palette.edge);
    edgeMat.opacity = palette.edgeOpacity * compactScale;
    curveMat.color.set(palette.secondary);
    curveMat.opacity = palette.curveOpacity * compactScale;
    for (let i = 0; i < count; i++) {
      const role = targets[i].role;
      nodes.setColorAt(i, role === 0 ? colorA : role === 1 ? colorB : colorC);
    }
    if (nodes.instanceColor) nodes.instanceColor.needsUpdate = true;
  }

  function renderFrame(dt: number) {
    elapsed += dt;
    pulse = Math.max(0, pulse - dt * 1.4);
    const ease = reduced ? 1 : Math.min(1, dt * 2.8);

    camX += (pointerX * 0.95 - camX) * (reduced ? 1 : Math.min(1, dt * 3));
    const scrollGlide = reduced ? 0 : (0.5 - scrollRatio) * 1.45;
    camY += (pointerY * 0.55 + scrollGlide - camY) * (reduced ? 1 : Math.min(1, dt * 3));
    const targetZ = 14.5 - (reduced ? 0 : pulse * 0.75);
    camZ += (targetZ - camZ) * (reduced ? 1 : Math.min(1, dt * 4));
    camera.position.x = camX;
    camera.position.y = camY;
    camera.position.z = camZ;
    camera.lookAt(0, scrollGlide * 0.35, -2.5);

    const pulseScale = 1 + pulse * 0.14;
    for (let i = 0; i < count; i++) {
      const c = current[i];
      const t = targets[i];
      c.x += (t.x - c.x) * ease;
      c.y += (t.y - c.y) * ease;
      c.z += (t.z - c.z) * ease;
      c.sx += (t.sx - c.sx) * ease;
      c.sy += (t.sy - c.sy) * ease;
      c.sz += (t.sz - c.sz) * ease;

      const driftY = reduced ? 0 : Math.sin(elapsed * 0.55 + t.phase) * 0.24;
      const driftX = reduced ? 0 : Math.cos(elapsed * 0.35 + t.phase) * 0.14;
      const sortPulse = domain === 'algorithms' && !reduced ? 0.14 * Math.sin(elapsed * 1.1 + i * 0.9) : 0;

      dummy.position.set(c.x + driftX, c.y + driftY, c.z);
      dummy.rotation.set(
        reduced ? 0.35 : elapsed * 0.14 + t.phase * 0.3,
        reduced ? 0.5 : elapsed * 0.2 + t.phase * 0.25,
        0,
      );
      dummy.scale.set(c.sx * pulseScale, Math.max(0.2, c.sy + sortPulse) * pulseScale, c.sz * pulseScale);
      dummy.updateMatrix();
      nodes.setMatrixAt(i, dummy.matrix);
    }
    nodes.instanceMatrix.needsUpdate = true;

    for (let e = 0; e < edgePairs.length; e++) {
      const [aIdx, bIdx] = edgePairs[e];
      const a = current[aIdx];
      const b = current[bIdx];
      const o = e * 6;
      edgePositions[o] = a.x;
      edgePositions[o + 1] = a.y;
      edgePositions[o + 2] = a.z;
      edgePositions[o + 3] = b.x;
      edgePositions[o + 4] = b.y;
      edgePositions[o + 5] = b.z;
    }
    edgeGeo.attributes.position.needsUpdate = true;

    updateCurvePoints(curvePositions, domain, reduced ? 0 : elapsed, halfWidth, pulse);
    curveGeo.attributes.position.needsUpdate = true;
    renderer.render(scene, camera);
  }

  function loop(now: number) {
    if (destroyed || reduced || paused) {
      rafId = 0;
      return;
    }
    rafId = requestAnimationFrame(loop);
    if (now - lastFrame < minFrameMs) return;
    const dt = Math.min(0.08, lastFrame ? (now - lastFrame) / 1000 : 0.016);
    lastFrame = now;
    renderFrame(dt);
  }

  function syncLoop() {
    if (destroyed) return;
    if (reduced || paused) {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (!paused) renderFrame(0);
      return;
    }
    if (!rafId) {
      lastFrame = performance.now();
      rafId = requestAnimationFrame(loop);
    }
  }

  function resize(width: number, height: number) {
    if (destroyed || width <= 0 || height <= 0) return;
    const dpr = compact ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    const visibleHalfHeight = 17 * Math.tan((42 * Math.PI) / 360);
    halfWidth = Math.max(2.8, Math.min(12, visibleHalfHeight * camera.aspect));
    targets = buildTargets(domain, count, halfWidth);
    if (reduced) renderFrame(0);
  }

  applyPalette();
  resize(window.innerWidth, window.innerHeight);
  renderFrame(0);
  syncLoop();

  return {
    setDomain(nextDomain) {
      if (destroyed || nextDomain === domain) return;
      domain = nextDomain;
      targets = buildTargets(domain, count, halfWidth);
      applyPalette();
      if (!reduced) pulse = Math.min(1, pulse + 0.65);
      if (reduced) renderFrame(0);
    },
    setPalette(nextPalette) {
      if (destroyed) return;
      palette = nextPalette;
      applyPalette();
      if (reduced) renderFrame(0);
    },
    setPointer(nx, ny) {
      pointerX = nx;
      pointerY = ny;
    },
    setScroll(ratio) {
      scrollRatio = Math.max(0, Math.min(1, ratio));
    },
    setReducedMotion(nextReduced) {
      reduced = nextReduced;
      syncLoop();
    },
    setPaused(nextPaused) {
      paused = nextPaused;
      syncLoop();
    },
    triggerPulse() {
      if (destroyed || reduced) return;
      pulse = 1;
    },
    resize,
    destroy() {
      if (destroyed) return;
      destroyed = true;
      if (rafId) cancelAnimationFrame(rafId);
      boxGeo.dispose();
      wireMat.dispose();
      edgeGeo.dispose();
      edgeMat.dispose();
      curveGeo.dispose();
      curveMat.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
