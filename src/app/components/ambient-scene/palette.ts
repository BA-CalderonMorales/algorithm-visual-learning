export interface AmbientPalette {
  primary: string;
  secondary: string;
  accent: string;
  edge: string;
  nodeOpacity: number;
  edgeOpacity: number;
  curveOpacity: number;
  isLight: boolean;
  isHighContrast: boolean;
}

function readToken(styles: CSSStyleDeclaration, name: string, fallback: string): string {
  const value = styles.getPropertyValue(name).trim();
  return value || fallback;
}

export function readAmbientPalette(): AmbientPalette {
  const root = document.documentElement;
  const styles = getComputedStyle(root);
  const theme = root.dataset.theme ?? 'dark';
  const isLight =
    ['paper', 'dawn', 'light-plus', 'solarized-light'].includes(theme) || styles.colorScheme.includes('light');
  const isHighContrast = theme === 'high-contrast';

  const primary = readToken(styles, '--theme-ink-blue', readToken(styles, '--blue', isLight ? '#165ca9' : '#68aafc'));
  const secondary = readToken(
    styles,
    '--theme-ink-green',
    readToken(styles, '--green', isLight ? '#126c4c' : '#65d9b0'),
  );
  const accent = readToken(
    styles,
    '--theme-ink-purple',
    readToken(styles, '--purple', isLight ? '#6b3897' : '#baa4ff'),
  );
  const edge = readToken(styles, '--theme-border', isLight ? '#8ea0b5' : '#4a5264');

  if (isHighContrast) {
    return {
      primary,
      secondary,
      accent,
      edge,
      nodeOpacity: 0.14,
      edgeOpacity: 0.09,
      curveOpacity: 0.14,
      isLight: false,
      isHighContrast: true,
    };
  }

  if (isLight) {
    return {
      primary,
      secondary,
      accent,
      edge,
      nodeOpacity: 0.18,
      edgeOpacity: 0.14,
      curveOpacity: 0.2,
      isLight: true,
      isHighContrast: false,
    };
  }

  return {
    primary,
    secondary,
    accent,
    edge,
    nodeOpacity: 0.26,
    edgeOpacity: 0.17,
    curveOpacity: 0.22,
    isLight: false,
    isHighContrast: false,
  };
}
