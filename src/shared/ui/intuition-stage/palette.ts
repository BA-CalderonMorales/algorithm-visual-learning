import type { BlockRole } from './types.ts';

export interface StagePalette {
  bg: string;
  gridMain: string;
  gridSub: string;
  edge: string;
  roles: Record<BlockRole, string>;
  isLight: boolean;
}

function readVar(styles: CSSStyleDeclaration, name: string, fallback: string): string {
  return styles.getPropertyValue(name).trim() || fallback;
}

export function readStagePalette(): StagePalette {
  const root = document.documentElement;
  const styles = getComputedStyle(root);
  const theme = root.dataset.theme ?? 'dark';
  const isLight =
    ['paper', 'dawn', 'light-plus', 'solarized-light'].includes(theme) || styles.colorScheme.includes('light');

  const surface0 = readVar(styles, '--theme-surface-0', isLight ? '#f5f7fb' : '#14161b');
  const surface2 = readVar(styles, '--theme-surface-2', isLight ? '#dce3ec' : '#2a2f3a');
  const surface3 = readVar(styles, '--theme-surface-3', isLight ? '#cbd5e1' : '#3a4150');
  const border = readVar(styles, '--theme-border', isLight ? '#94a3b8' : '#4a5264');
  const blue = readVar(styles, '--theme-ink-blue', readVar(styles, '--blue', isLight ? '#165ca9' : '#68aafc'));
  const green = readVar(styles, '--theme-ink-green', readVar(styles, '--green', isLight ? '#126c4c' : '#65d9b0'));
  const purple = readVar(styles, '--theme-ink-purple', readVar(styles, '--purple', isLight ? '#6b3897' : '#baa4ff'));
  const orange = readVar(styles, '--theme-ink-orange', readVar(styles, '--orange', isLight ? '#c25e00' : '#ffbd82'));
  const red = readVar(styles, '--theme-ink-red', isLight ? '#b83245' : '#ff7c87');

  return {
    bg: surface0,
    gridMain: border,
    gridSub: surface2,
    edge: isLight ? '#1e293b' : '#f1f5f9',
    isLight,
    roles: {
      neutral: isLight ? '#7b8ca3' : '#53627a',
      active: blue,
      compare: purple,
      pivot: orange,
      settled: green,
      alert: red,
      muted: surface3,
    },
  };
}
