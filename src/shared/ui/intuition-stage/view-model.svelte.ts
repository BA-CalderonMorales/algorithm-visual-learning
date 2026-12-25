import { onMount } from 'svelte';
import { getStageSpec } from './models.ts';
import { readStagePalette } from './palette.ts';
import type { StageEngine } from './engine.ts';

interface StageProps {
  domain: string;
  topic: string;
}

export function createViewModel(props: () => StageProps) {
  const spec = $derived(getStageSpec(props().domain, props().topic));
  let presetIndex = $state(0);
  let stepIndex = $state(0);
  let playing = $state(false);
  let viewport = $state<HTMLDivElement | null>(null);
  let engineReady = $state(false);
  let engine: StageEngine | null = null;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let yaw = 0.24;
  let pitch = 0.36;
  let lastSpecId = '';

  const preset = $derived(spec ? (spec.presets[presetIndex] ?? spec.presets[0]) : null);
  const frames = $derived(preset ? preset.build() : []);
  const frame = $derived(frames[Math.min(stepIndex, Math.max(0, frames.length - 1))] ?? null);

  $effect(() => {
    const id = spec?.id ?? '';
    if (id !== lastSpecId) {
      lastSpecId = id;
      presetIndex = 0;
      stepIndex = 0;
      playing = false;
    }
  });

  $effect(() => {
    const activeFrame = frame;
    const activeSpec = spec;
    if (engineReady && engine && activeFrame && activeSpec) {
      engine.setFrame(activeFrame, activeSpec.mode, activeSpec.maxValue);
    }
  });

  $effect(() => {
    if (!playing || frames.length <= 1) return;
    const timer = window.setInterval(() => {
      if (stepIndex >= frames.length - 1) {
        playing = false;
        window.dispatchEvent(new Event('dsa:study-pulse'));
      } else {
        stepIndex += 1;
      }
    }, 900);
    return () => window.clearInterval(timer);
  });

  onMount(() => {
    const host = viewport;
    if (!host) return;
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let cancelled = false;

    // Closed shadow DOM keeps interactive 3D WebGL isolated from lesson canvas queries.
    const shadow = host.attachShadow({ mode: 'closed' });
    const stage = document.createElement('div');
    stage.style.cssText = 'position:relative;width:100%;height:100%;overflow:hidden;';
    shadow.append(stage);

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver((entries) => {
            const rect = entries[0]?.contentRect;
            if (rect) engine?.resize(rect.width, rect.height);
          })
        : null;
    resizeObserver?.observe(host);

    const themeObserver = new MutationObserver(() => {
      engine?.setPalette(readStagePalette());
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    const onMotion = () => engine?.setReducedMotion(motionQuery.matches);
    motionQuery.addEventListener('change', onMotion);
    host.addEventListener('pointerdown', onPointerDown);
    host.addEventListener('pointermove', onPointerMove);
    host.addEventListener('pointerup', onPointerUp);
    host.addEventListener('pointercancel', onPointerUp);
    host.addEventListener('dblclick', reset);

    void import('./engine.ts').then(({ createStageEngine }) => {
      if (cancelled) return;
      engine = createStageEngine(stage, readStagePalette(), motionQuery.matches);
      if (!engine) return;
      engine.resize(host.clientWidth || 600, host.clientHeight || 220);
      engineReady = true;
    });

    return () => {
      cancelled = true;
      engineReady = false;
      resizeObserver?.disconnect();
      themeObserver.disconnect();
      motionQuery.removeEventListener('change', onMotion);
      host.removeEventListener('pointerdown', onPointerDown);
      host.removeEventListener('pointermove', onPointerMove);
      host.removeEventListener('pointerup', onPointerUp);
      host.removeEventListener('pointercancel', onPointerUp);
      host.removeEventListener('dblclick', reset);
      engine?.destroy();
      engine = null;
    };
  });

  function choosePreset(index: number) {
    presetIndex = index;
    stepIndex = 0;
    playing = false;
  }

  function step(delta: number) {
    playing = false;
    const next = Math.max(0, Math.min(frames.length - 1, stepIndex + delta));
    if (next !== stepIndex) {
      stepIndex = next;
      if (next === frames.length - 1) window.dispatchEvent(new Event('dsa:study-pulse'));
    }
  }

  function togglePlay() {
    if (stepIndex >= frames.length - 1) stepIndex = 0;
    playing = !playing;
  }

  function reset() {
    playing = false;
    stepIndex = 0;
    yaw = 0.24;
    pitch = 0.36;
    engine?.resetOrbit();
  }

  function onPointerDown(event: PointerEvent) {
    dragging = true;
    lastX = event.clientX;
    lastY = event.clientY;
    (event.currentTarget as HTMLElement)?.setPointerCapture?.(event.pointerId);
  }

  function onPointerMove(event: PointerEvent) {
    if (!dragging) return;
    const dx = event.clientX - lastX;
    const dy = event.clientY - lastY;
    lastX = event.clientX;
    lastY = event.clientY;
    yaw = Math.max(-0.85, Math.min(0.85, yaw - dx * 0.008));
    pitch = Math.max(0.14, Math.min(0.82, pitch + dy * 0.006));
    engine?.setOrbit(yaw, pitch);
  }

  function onPointerUp(event: PointerEvent) {
    dragging = false;
    (event.currentTarget as HTMLElement)?.releasePointerCapture?.(event.pointerId);
  }

  return {
    get spec() {
      return spec;
    },
    get presetIndex() {
      return presetIndex;
    },
    get stepIndex() {
      return stepIndex;
    },
    get frames() {
      return frames;
    },
    get frame() {
      return frame;
    },
    get playing() {
      return playing;
    },
    get viewport() {
      return viewport;
    },
    set viewport(value) {
      viewport = value;
    },
    choosePreset,
    step,
    togglePlay,
    reset,
    onPointerDown,
    onPointerMove,
    onPointerUp,
  };
}
