import { onMount } from 'svelte';
import { headerOffset } from './model.ts';
export function createViewModel(props) {
  let host = $state<HTMLElement | null>(null);
  let collapsed = $state(true);
  let stickyTop = $state(114);
  const currentLabel = $derived(props().tabs.find((tab) => tab.id === props().selected)?.label ?? 'Sections');
  onMount(() => {
    const media = matchMedia('(max-width: 700px)');
    const measure = () => {
      stickyTop = headerOffset();
    };
    const update = () => {
      collapsed = true;
      measure();
    };
    const rail = () => host?.querySelector(':scope > .section-rail');
    const dismissOutside = (event: PointerEvent) => {
      if (!collapsed && event.target instanceof Node && !rail()?.contains(event.target)) collapsed = true;
    };
    const dismissWithEscape = (event: KeyboardEvent) => {
      if (collapsed || event.key !== 'Escape') return;
      const focusedInside = rail()?.contains(document.activeElement);
      collapsed = true;
      if (focusedInside) rail()?.querySelector<HTMLButtonElement>('.section-toggle')?.focus({ preventScroll: true });
    };
    update();
    document.addEventListener('pointerdown', dismissOutside, true);
    document.addEventListener('keydown', dismissWithEscape);
    media.addEventListener('change', update);
    window.addEventListener('resize', measure);
    return () => {
      document.removeEventListener('pointerdown', dismissOutside, true);
      document.removeEventListener('keydown', dismissWithEscape);
      media.removeEventListener('change', update);
      window.removeEventListener('resize', measure);
    };
  });
  $effect(() => {
    props().selected;
    const rail = host?.querySelector(':scope > .section-rail');
    const focusedInside = rail?.querySelector('.section-options')?.contains(document.activeElement);
    collapsed = true;
    if (focusedInside)
      queueMicrotask(() => rail?.querySelector<HTMLButtonElement>('.section-toggle')?.focus({ preventScroll: true }));
  });
  return {
    select() {
      collapsed = true;
      queueMicrotask(() =>
        host
          ?.querySelector<HTMLButtonElement>(':scope > .section-rail > .section-toggle')
          ?.focus({ preventScroll: true }),
      );
    },
    get stickyTop() {
      return stickyTop;
    },
    get host() {
      return host;
    },
    set host(value) {
      host = value;
    },
    get collapsed() {
      return collapsed;
    },
    get currentLabel() {
      return currentLabel;
    },
    toggle() {
      collapsed = !collapsed;
    },
  };
}
