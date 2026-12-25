export type BlockRole = 'neutral' | 'active' | 'compare' | 'pivot' | 'settled' | 'alert' | 'muted';

export interface StageBlock {
  id: string;
  label: string;
  value: number;
  role: BlockRole;
  x?: number;
  y?: number;
  z?: number;
  tiltX?: number;
  tiltZ?: number;
  scale?: number;
}

export interface StageMetric {
  label: string;
  value: string;
}

export interface StageFrame {
  headline: string;
  narration: string;
  blocks: StageBlock[];
  metrics: StageMetric[];
  pointers?: Array<{ index: number; label: string; role: 'active' | 'pivot' | 'settled' }>;
  highlightRange?: [number, number] | null;
  links?: Array<[number, number]>;
}

export interface StagePreset {
  id: string;
  label: string;
  build: () => StageFrame[];
}

export interface StageSpec {
  id: string;
  title: string;
  subtitle: string;
  hint: string;
  maxValue: number;
  mode: 'bars' | 'dominoes' | 'stack' | 'tree' | 'pairs';
  presets: StagePreset[];
}
