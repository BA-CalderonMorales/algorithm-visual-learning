import { onMount } from 'svelte';
import { readAmbientPalette } from './palette.ts';
import type { AmbientController } from './scene.ts';

export function createAmbientViewModel(props: () => { domain: string; topic: string }) {
  let host = $state<HTMLDivElement | null>(null);
  let controller: AmbientController | null = null;
  let lastTopic = '';

  const currentDomain = $derived(props().domain);
  const currentTopic = $derived(props().topic);

  $effect(() => {
    const nextDomain = currentDomain;
    const nextTopic = currentTopic;
    controller?.setDomain(nextDomain);
    if (lastTopic && lastTopic !== nextTopic) controller?.triggerPulse();
    lastTopic = nextTopic;
  });

  onMount(() => {
    const target = host;
    if (!target) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const compactQuery = window.matchMedia('(max-width: 1000px), (pointer: coarse)');
    let cancelled = false;
    let idleHandle = 0;

    // Closed shadow root keeps decorative WebGL out of lesson canvas queries.
    const shadow = target.attachShadow({ mode: 'closed' });
    const stage = document.createElement('div');
    stage.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;overflow:hidden;';
    shadow.append(stage);

    const onResize = () => controller?.resize(window.innerWidth, window.innerHeight);
    const onVisibility = () => controller?.setPaused(document.hidden);
    const onMotionChange = () => controller?.setReducedMotion(motionQuery.matches);
    const onPulse = () => controller?.triggerPulse();
    const onPointer = (event: PointerEvent) => {
      if (compactQuery.matches || motionQuery.matches || window.innerWidth <= 0 || window.innerHeight <= 0) return;
      const nx = (event.clientX / window.innerWidth - 0.5) * 2;
      const ny = (0.5 - event.clientY / window.innerHeight) * 2;
      controller?.setPointer(nx, ny);
    };
    const onScroll = () => {
      if (motionQuery.matches) return;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      controller?.setScroll(window.scrollY / maxScroll);
    };

    const themeObserver = new MutationObserver(() => {
      controller?.setPalette(readAmbientPalette());
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('dsa:study-pulse', onPulse);
    document.addEventListener('visibilitychange', onVisibility);
    motionQuery.addEventListener('change', onMotionChange);

    const mountScene = async () => {
      try {
        const { createAmbientScene } = await import('./scene.ts');
        if (cancelled) return;
        controller = createAmbientScene(stage, currentDomain, readAmbientPalette(), {
          compact: compactQuery.matches,
          reducedMotion: motionQuery.matches,
        });
      } catch {
        // WebGL unavailable or blocked; the CSS surface remains intact.
      }
    };

    if ('requestIdleCallback' in window) {
      idleHandle = window.requestIdleCallback(() => void mountScene(), { timeout: 600 });
    } else {
      idleHandle = window.setTimeout(() => void mountScene(), 140);
    }

    return () => {
      cancelled = true;
      if ('cancelIdleCallback' in window) window.cancelIdleCallback(idleHandle);
      else window.clearTimeout(idleHandle);
      themeObserver.disconnect();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('dsa:study-pulse', onPulse);
      document.removeEventListener('visibilitychange', onVisibility);
      motionQuery.removeEventListener('change', onMotionChange);
      controller?.destroy();
      controller = null;
    };
  });

  return {
    get host() {
      return host;
    },
    set host(value) {
      host = value;
    },
  };
}
