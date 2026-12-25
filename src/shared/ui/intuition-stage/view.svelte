<script>
  import styles from './view.module.css';
  import { classNames } from '../class-names.ts';
  import { createViewModel } from './view-model.svelte.ts';

  let { domain, topic } = $props();
  const vm = createViewModel(() => ({ domain, topic }));
</script>

{#if vm.spec && vm.frame}
  <section class={classNames(styles, 'intuition-stage')} aria-label={vm.spec.title}>
    <header class={classNames(styles, 'stage-head')}>
      <div class={styles.scope}>
        <p class={classNames(styles, 'stage-eyebrow')}>Hands-on 3D intuition</p>
        <h3 class={styles.scope}>{vm.spec.title}</h3>
      </div>
      {#if vm.spec.presets.length > 1}
        <div class={classNames(styles, 'preset-row')} role="group" aria-label="Experiment presets">
          {#each vm.spec.presets as preset, i (preset.id)}
            <button
              type="button"
              class={classNames(styles, 'preset-btn', { active: vm.presetIndex === i })}
              aria-pressed={vm.presetIndex === i}
              onclick={() => vm.choosePreset(i)}>{preset.label}</button
            >
          {/each}
        </div>
      {/if}
    </header>

    <div
      class={classNames(styles, 'stage-canvas')}
      bind:this={vm.viewport}
      role="img"
      aria-label="{vm.frame.headline}. {vm.frame.narration}"
    >
      <span class={classNames(styles, 'orbit-hint')} aria-hidden="true">{vm.spec.hint}</span>
    </div>

    <div class={classNames(styles, 'block-strip')} aria-label="Current values">
      {#each vm.frame.blocks as block (block.id)}
        <span class={classNames(styles, `block-pill role-${block.role}`)}>{block.label}</span>
      {/each}
    </div>

    <div class={classNames(styles, 'stage-narration')} aria-live="polite">
      <div class={classNames(styles, 'narration-meta')}>
        <strong class={styles.scope}>{vm.frame.headline}</strong>
        <span class={classNames(styles, 'step-badge')}>Step {vm.stepIndex + 1} / {vm.frames.length}</span>
      </div>
      <p class={styles.scope}>{vm.frame.narration}</p>
    </div>

    <div class={classNames(styles, 'stage-footer')}>
      <div class={classNames(styles, 'stage-controls')} role="group" aria-label="Interactive intuition controls">
        <button
          type="button"
          class={classNames(styles, 'ctrl-btn')}
          disabled={vm.stepIndex === 0}
          onclick={() => vm.step(-1)}>← Back</button
        >
        <button type="button" class={classNames(styles, 'ctrl-btn primary')} onclick={vm.togglePlay}
          >{vm.playing ? 'Pause' : vm.stepIndex >= vm.frames.length - 1 ? 'Replay' : 'Play'}</button
        >
        <button
          type="button"
          class={classNames(styles, 'ctrl-btn')}
          disabled={vm.stepIndex >= vm.frames.length - 1}
          onclick={() => vm.step(1)}>Step →</button
        >
        <button type="button" class={classNames(styles, 'ctrl-btn')} onclick={vm.reset}>Reset</button>
      </div>
      <dl class={classNames(styles, 'stage-metrics')}>
        {#each vm.frame.metrics as metric (metric.label)}
          <div class={styles.scope}>
            <dt class={styles.scope}>{metric.label}</dt>
            <dd class={styles.scope}>{metric.value}</dd>
          </div>
        {/each}
      </dl>
    </div>
  </section>
{/if}
