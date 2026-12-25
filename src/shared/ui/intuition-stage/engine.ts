import {
  AmbientLight,
  BoxGeometry,
  Color,
  DirectionalLight,
  EdgesGeometry,
  GridHelper,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshLambertMaterial,
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
} from 'three';
import type { StageBlock, StageFrame } from './types.ts';
import type { StagePalette } from './palette.ts';

export interface StageEngine {
  setFrame(frame: StageFrame, mode: string, maxValue: number): void;
  setPalette(palette: StagePalette): void;
  setOrbit(yaw: number, pitch: number): void;
  resetOrbit(): void;
  setReducedMotion(reduced: boolean): void;
  resize(width: number, height: number): void;
  destroy(): void;
}

interface SlotMesh {
  group: Group;
  mesh: Mesh;
  mat: MeshLambertMaterial;
  wireMat: LineBasicMaterial;
  curX: number;
  curY: number;
  curZ: number;
  curH: number;
  curTiltZ: number;
  curColor: Color;
  tgtX: number;
  tgtY: number;
  tgtZ: number;
  tgtH: number;
  tgtTiltZ: number;
  tgtColor: Color;
}

export function createStageEngine(
  mountEl: HTMLElement,
  initialPalette: StagePalette,
  reducedMotion: boolean,
): StageEngine | null {
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  } catch {
    return null;
  }

  const canvas = renderer.domElement;
  canvas.style.display = 'block';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  mountEl.append(canvas);

  const scene = new Scene();
  const camera = new PerspectiveCamera(38, 2, 0.1, 80);

  const ambient = new AmbientLight(0xffffff, initialPalette.isLight ? 1.15 : 0.85);
  const keyLight = new DirectionalLight(0xffffff, initialPalette.isLight ? 1.1 : 1.35);
  keyLight.position.set(6, 11, 8);
  const rimLight = new DirectionalLight(0x9ecbff, 0.45);
  rimLight.position.set(-7, 5, -6);
  scene.add(ambient, keyLight, rimLight);

  let grid = new GridHelper(16, 16, new Color(initialPalette.gridMain), new Color(initialPalette.gridSub));
  grid.position.y = -0.02;
  scene.add(grid);

  const unitBox = new BoxGeometry(1, 1, 1);
  unitBox.translate(0, 0.5, 0);
  const unitEdges = new EdgesGeometry(unitBox);

  const slots = new Map<string, SlotMesh>();
  let palette = initialPalette;
  let reduced = reducedMotion;
  let lastFrame: StageFrame | null = null;
  let lastMode = 'bars';
  let lastMax = 9;

  let curYaw = 0.24;
  let curPitch = 0.36;
  let tgtYaw = 0.24;
  let tgtPitch = 0.36;
  let radius = 10.6;
  let lookY = 1.75;

  let rafId = 0;
  let lastNow = 0;
  let destroyed = false;

  function ensureSlot(
    block: StageBlock,
    x: number,
    y: number,
    z: number,
    h: number,
    tiltZ: number,
    w: number,
    d: number,
  ) {
    let slot = slots.get(block.id);
    const targetColor = new Color(palette.roles[block.role]);
    if (!slot) {
      const mat = new MeshLambertMaterial({ color: targetColor.clone(), transparent: true, opacity: 0.94 });
      const mesh = new Mesh(unitBox, mat);
      const wireMat = new LineBasicMaterial({
        color: new Color(palette.edge),
        transparent: true,
        opacity: palette.isLight ? 0.32 : 0.26,
      });
      const wire = new LineSegments(unitEdges, wireMat);
      mesh.add(wire);
      const group = new Group();
      group.add(mesh);
      group.position.set(x, y, z);
      group.scale.set(w, Math.max(0.12, h), d);
      group.rotation.z = tiltZ;
      scene.add(group);
      slot = {
        group,
        mesh,
        mat,
        wireMat,
        curX: x,
        curY: y,
        curZ: z,
        curH: h,
        curTiltZ: tiltZ,
        curColor: targetColor.clone(),
        tgtX: x,
        tgtY: y,
        tgtZ: z,
        tgtH: h,
        tgtTiltZ: tiltZ,
        tgtColor: targetColor,
      };
      slots.set(block.id, slot);
    } else {
      slot.group.scale.x = w;
      slot.group.scale.z = d;
      slot.tgtX = x;
      slot.tgtY = y;
      slot.tgtZ = z;
      slot.tgtH = Math.max(0.12, h);
      slot.tgtTiltZ = tiltZ;
      slot.tgtColor.copy(targetColor);
    }
    return slot;
  }

  function layoutFrame(frame: StageFrame, mode: string, maxValue: number) {
    lastFrame = frame;
    lastMode = mode;
    lastMax = maxValue;
    const count = frame.blocks.length;
    const keepIds = new Set<string>();
    const spacing = mode === 'pairs' ? 1.02 : mode === 'dominoes' ? 1.2 : count > 7 ? 1.05 : 1.32;
    const width = mode === 'dominoes' ? 0.32 : mode === 'stack' ? 2.4 : Math.min(0.84, spacing * 0.72);
    const depth = mode === 'dominoes' ? 1.35 : mode === 'stack' ? 1.45 : 0.84;

    radius = mode === 'stack' ? 9.8 : Math.max(9.6, count * spacing * 1.12 + 3.2);
    lookY = mode === 'stack' ? 2.4 : 1.7;

    let stackCursorY = 0;
    frame.blocks.forEach((block, index) => {
      keepIds.add(block.id);
      const normH = Math.max(0.18, (block.value / Math.max(1, maxValue)) * 4.4);
      let x = (index - (count - 1) / 2) * spacing;
      let y = block.y ?? 0;
      let z = block.z ?? 0;
      let h = normH;
      const tiltZ = block.tiltZ ?? 0;

      if (mode === 'stack') {
        x = 0;
        h = block.value > 0.5 ? 0.72 : 0.08;
        y = stackCursorY;
        if (block.value > 0.5) stackCursorY += 0.84;
      } else if (mode === 'dominoes') {
        h = 2.6;
      }

      const slot = ensureSlot(block, x, y, z, h, tiltZ, width, depth);
      if (reduced) {
        slot.curX = slot.tgtX;
        slot.curY = slot.tgtY;
        slot.curZ = slot.tgtZ;
        slot.curH = slot.tgtH;
        slot.curTiltZ = slot.tgtTiltZ;
        slot.curColor.copy(slot.tgtColor);
      }
    });

    for (const [id, slot] of slots.entries()) {
      if (!keepIds.has(id)) {
        scene.remove(slot.group);
        slot.mat.dispose();
        slot.wireMat.dispose();
        slots.delete(id);
      }
    }
    scheduleRender();
  }

  function applyStep(dt: number): boolean {
    const k = reduced ? 1 : Math.min(1, dt * 9.5);
    let moving = false;

    const dYaw = tgtYaw - curYaw;
    const dPitch = tgtPitch - curPitch;
    if (Math.abs(dYaw) > 0.001 || Math.abs(dPitch) > 0.001) {
      curYaw += dYaw * k;
      curPitch += dPitch * k;
      moving = true;
    } else {
      curYaw = tgtYaw;
      curPitch = tgtPitch;
    }

    camera.position.set(
      Math.sin(curYaw) * Math.cos(curPitch) * radius,
      lookY + Math.sin(curPitch) * radius,
      Math.cos(curYaw) * Math.cos(curPitch) * radius,
    );
    camera.lookAt(0, lookY, 0);

    for (const slot of slots.values()) {
      const dx = slot.tgtX - slot.curX;
      const dy = slot.tgtY - slot.curY;
      const dz = slot.tgtZ - slot.curZ;
      const dh = slot.tgtH - slot.curH;
      const dtz = slot.tgtTiltZ - slot.curTiltZ;
      const dc =
        Math.abs(slot.tgtColor.r - slot.curColor.r) +
        Math.abs(slot.tgtColor.g - slot.curColor.g) +
        Math.abs(slot.tgtColor.b - slot.curColor.b);

      if (Math.abs(dx) + Math.abs(dy) + Math.abs(dz) + Math.abs(dh) + Math.abs(dtz) + dc > 0.004) {
        slot.curX += dx * k;
        slot.curY += dy * k;
        slot.curZ += dz * k;
        slot.curH += dh * k;
        slot.curTiltZ += dtz * k;
        slot.curColor.lerp(slot.tgtColor, k);
        moving = true;
      } else {
        slot.curX = slot.tgtX;
        slot.curY = slot.tgtY;
        slot.curZ = slot.tgtZ;
        slot.curH = slot.tgtH;
        slot.curTiltZ = slot.tgtTiltZ;
        slot.curColor.copy(slot.tgtColor);
      }

      slot.group.position.set(slot.curX, slot.curY, slot.curZ);
      slot.group.scale.y = Math.max(0.08, slot.curH);
      slot.group.rotation.z = slot.curTiltZ;
      slot.mat.color.copy(slot.curColor);
    }

    renderer.render(scene, camera);
    return moving && !reduced;
  }

  function tick(now: number) {
    if (destroyed) return;
    rafId = 0;
    const dt = Math.min(0.06, lastNow ? (now - lastNow) / 1000 : 0.016);
    lastNow = now;
    if (applyStep(dt)) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function scheduleRender() {
    if (destroyed) return;
    if (reduced) {
      applyStep(1);
      return;
    }
    if (!rafId) {
      lastNow = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  }

  function rebuildGrid() {
    scene.remove(grid);
    grid.geometry.dispose();
    if (Array.isArray(grid.material)) grid.material.forEach((m) => m.dispose());
    else grid.material.dispose();
    grid = new GridHelper(16, 16, new Color(palette.gridMain), new Color(palette.gridSub));
    grid.position.y = -0.02;
    scene.add(grid);
  }

  function resize(w: number, h: number) {
    if (destroyed || w <= 0 || h <= 0) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    scheduleRender();
  }

  return {
    setFrame: layoutFrame,
    setPalette(nextPalette) {
      if (destroyed) return;
      palette = nextPalette;
      ambient.intensity = palette.isLight ? 1.15 : 0.85;
      keyLight.intensity = palette.isLight ? 1.1 : 1.35;
      rebuildGrid();
      for (const slot of slots.values()) {
        slot.wireMat.color.set(palette.edge);
        slot.wireMat.opacity = palette.isLight ? 0.32 : 0.26;
      }
      if (lastFrame) layoutFrame(lastFrame, lastMode, lastMax);
    },
    setOrbit(yaw, pitch) {
      tgtYaw = Math.max(-0.85, Math.min(0.85, yaw));
      tgtPitch = Math.max(0.14, Math.min(0.82, pitch));
      scheduleRender();
    },
    resetOrbit() {
      tgtYaw = 0.24;
      tgtPitch = 0.36;
      scheduleRender();
    },
    setReducedMotion(nextReduced) {
      reduced = nextReduced;
      scheduleRender();
    },
    resize,
    destroy() {
      if (destroyed) return;
      destroyed = true;
      if (rafId) cancelAnimationFrame(rafId);
      for (const slot of slots.values()) {
        slot.mat.dispose();
        slot.wireMat.dispose();
      }
      slots.clear();
      unitBox.dispose();
      unitEdges.dispose();
      grid.geometry.dispose();
      if (Array.isArray(grid.material)) grid.material.forEach((m) => m.dispose());
      else grid.material.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
