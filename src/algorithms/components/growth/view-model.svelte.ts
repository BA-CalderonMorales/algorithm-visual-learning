import { explainGrowthChart } from './explanation.ts';
import { onDestroy, onMount } from 'svelte';
import { chartPalette } from './palette.ts';
import { countShellGaps, getGrowthModel } from './model.ts';

let chartCtorPromise: Promise<typeof import('chart.js').Chart> | null = null;
let cachedChartCtor: typeof import('chart.js').Chart | null = null;

async function loadChartCtor() {
  if (cachedChartCtor) return cachedChartCtor;
  if (!chartCtorPromise) {
    chartCtorPromise = import('chart.js').then(
      ({ Chart, LineController, LineElement, PointElement, LinearScale, Tooltip }) => {
        Chart.register(LineController, LineElement, PointElement, LinearScale, Tooltip);
        cachedChartCtor = Chart;
        return Chart;
      },
    );
  }
  return chartCtorPromise;
}

export function createViewModel(props = () => ({})) {
  let { algorithmId, algorithmName, gapSequence = 'halving' } = $derived(props());
  let chartCanvas = $state(null);
  let chartReady = $state(Boolean(cachedChartCtor));
  let inputSize = $state(128);
  let rangeWidth = $state(32);
  let visibleCases = $state({ best: true, average: true, worst: true });
  let model = $derived(getGrowthModel(algorithmId, gapSequence));
  let moveExplanation = $derived(explainGrowthChart(algorithmId, gapSequence, inputSize, rangeWidth, visibleCases));

  const caseNames = { best: 'Best case', average: 'Average case', worst: 'Worst case' };
  let palette = $state(chartPalette());
  const colors = $derived(palette.colors);

  onMount(() => {
    let active = true;
    if (!cachedChartCtor) {
      void loadChartCtor().then(() => {
        if (active) chartReady = true;
      });
    }
    const sync = () => (palette = chartPalette());
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    sync();
    return () => {
      active = false;
      observer.disconnect();
    };
  });

  // Imperative adapter handle, not UI state. Tracking it would make chart
  // replacement retrigger its own effect indefinitely.
  let chart;

  function toggleCase(which) {
    visibleCases = { ...visibleCases, [which]: !visibleCases[which] };
  }

  $effect(() => {
    const canvas = chartCanvas;
    const activeModel = model;
    const limit = inputSize;
    const k = rangeWidth;
    const shown = visibleCases;
    const activePalette = palette;
    if (!chartReady || !cachedChartCtor || !canvas || !activeModel) return;

    chart?.destroy();
    const sampleCount = 48;
    const inputs = [
      ...new Set(
        Array.from({ length: sampleCount }, (_, index) => Math.max(1, Math.round(((index + 1) * limit) / sampleCount))),
      ),
    ];
    const datasets = Object.entries(activeModel.cases)
      .filter(([key, definition]) => shown[key] && definition.value)
      .map(([key, definition]) => ({
        label: `${caseNames[key]} · ${definition.bound}`,
        countKind: definition.kind,
        data: inputs.map((n) => ({ x: n, y: Math.max(0, definition.value(n, k)) })),
        borderColor: activePalette.colors[key],
        backgroundColor: activePalette.colors[key],
        borderWidth: 2.5,
        borderDash: key === 'average' ? [7, 4] : key === 'worst' ? [2, 3] : [],
        pointRadius: 0,
        pointHoverRadius: 4,
        tension: 0.18,
      }));

    chart = new cachedChartCtor(canvas, {
      type: 'line',
      data: { datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 180 },
        interaction: { intersect: false, mode: 'index' },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: activePalette.tooltip,
            borderColor: '#454956',
            borderWidth: 1,
            titleColor: activePalette.tooltipText,
            bodyColor: activePalette.tooltipText,
            callbacks: {
              title: (items) => `Input size n = ${items[0]?.parsed.x ?? ''}`,
              label: (item) =>
                `${item.dataset.label}: ${new Intl.NumberFormat().format(Math.round(item.parsed.y))} ${item.dataset.countKind.startsWith('Exact') ? 'comparisons (exact)' : 'model units'}`,
            },
          },
        },
        scales: {
          x: {
            type: 'linear',
            min: 1,
            max: limit,
            title: { display: true, text: 'Input size (n)', color: activePalette.text, font: { size: 11 } },
            grid: { color: activePalette.grid },
            ticks: { color: activePalette.ticks, maxTicksLimit: 8, font: { size: 10 } },
          },
          y: {
            beginAtZero: true,
            title: {
              display: true,
              text: 'Dominant operations (model)',
              color: activePalette.text,
              font: { size: 11 },
            },
            grid: { color: activePalette.grid },
            ticks: {
              color: activePalette.ticks,
              maxTicksLimit: 6,
              font: { size: 10 },
              callback: (value) =>
                new Intl.NumberFormat(undefined, { notation: 'compact', maximumFractionDigits: 1 }).format(value),
            },
          },
        },
      },
    });
  });

  onDestroy(() => chart?.destroy());
  return {
    get countShellGaps() {
      return countShellGaps;
    },
    get chartCanvas() {
      return chartCanvas;
    },
    set chartCanvas(value) {
      chartCanvas = value;
    },
    get inputSize() {
      return inputSize;
    },
    set inputSize(value) {
      inputSize = value;
    },
    get rangeWidth() {
      return rangeWidth;
    },
    set rangeWidth(value) {
      rangeWidth = value;
    },
    get visibleCases() {
      return visibleCases;
    },
    set visibleCases(value) {
      visibleCases = value;
    },
    get moveExplanation() {
      return moveExplanation;
    },
    get model() {
      return model;
    },
    get caseNames() {
      return caseNames;
    },
    get colors() {
      return colors;
    },
    get toggleCase() {
      return toggleCase;
    },
  };
}
