<script>
  import styles from './view.module.css';
  import MoveExplanation from '../../../shared/ui/move-explanation/view.svelte';
  import { createViewModel } from './view-model.svelte.ts';
  let { topic } = $props();
  const vm = createViewModel(() => ({ topic }));
</script>

<section class={styles.trace} aria-label="Interactive structure walkthrough">
  <nav class={styles.stepControls} aria-label="Walkthrough steps">
    <button onclick={vm.previous} disabled={vm.index === 0}>← Previous</button>
    <button onclick={vm.restart} disabled={vm.index === 0}>Restart</button>
    <button onclick={vm.next} disabled={vm.index === vm.story.scenes.length - 1} aria-label="Next change →"
      >Next →</button
    >
  </nav>
  <div class={styles.toolbar}>
    {#if vm.stories.length > 1}<label
        >Example<select
          value={vm.storyIndex}
          onchange={(event) => vm.select(event.currentTarget.value)}
          aria-label="Explore"
        >
          {#each vm.stories as story, index}<option value={index}>{story.title}</option>{/each}
        </select></label
      >{:else}<p>{vm.story.title}</p>{/if}
    {#if vm.story.generated && !vm.current.searchPath}<button
        class={styles.jump}
        onclick={vm.checkpoint}
        disabled={vm.index === vm.story.scenes.length - 1}
        aria-label="Next completed operation">Next insertion</button
      >{/if}
  </div>
  {#if topic === 'avl'}
    <details class={styles.inputs}>
      <summary>Try your own numbers</summary>
      <label>Starting list (in insertion order)<input bind:value={vm.input} /></label>
      <label>Key to insert or find<input inputmode="numeric" bind:value={vm.key} /></label>
      <div class={styles.controls}>
        <button onclick={() => vm.run('build')}>Build from list</button>
        <button onclick={() => vm.run('insert')}>Insert key</button>
        <button onclick={() => vm.run('search')}>Search key</button>
      </div>
      <p>Up to 15 integers; duplicate keys are ignored.</p>
      {#if vm.error}<p role="alert">{vm.error}</p>{/if}
    </details>
  {/if}
  {#if vm.story.generated}<p class={styles.inputOrder}>
      <strong>{vm.current.searchPath ? 'Search path' : 'Input'}:</strong>
      {vm.current.searchPath ? vm.current.searchPath.join(' → ') : vm.story.input.join(', ')}
    </p>{/if}
  <div class={styles.visualScene} class:large={vm.story.generated}>
    <div class={styles.caption} aria-live="polite" aria-atomic="true">
      <span class={styles.eyebrow}>Step {vm.index + 1} / {vm.story.scenes.length}</span>
      <h2>{vm.current.title}</h2>
      <MoveExplanation explanation={vm.explanation} heading={vm.current.title} summary={vm.current.summary} />
    </div>
    {#if vm.canPan}<p class={styles.panHint}>Scroll horizontally to inspect the full diagram.</p>{/if}
    <!-- svelte-ignore a11y_no_noninteractive_tabindex (Scrollable diagrams need keyboard focus for arrow-key panning.) -->
    <div
      bind:this={vm.scroller}
      class={styles.diagramScroll}
      tabindex="0"
      role="region"
      aria-label={vm.story.generated ? 'Scrollable AVL tree diagram' : undefined}
    >
      <svg
        class={styles.stage}
        class:advanced={vm.story.generated}
        style:min-width={vm.story.generated ? `${vm.bounds.width}px` : undefined}
        viewBox="0 0 {vm.bounds.width} {vm.bounds.height}"
        role="img"
        aria-label={vm.current.title}
      >
        <title>{vm.current.title}</title>
        <desc>{vm.current.why}</desc>
        <defs
          ><marker
            id="arrow-{topic}"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" class={styles.arrow} /></marker
          ></defs
        >
        {#each vm.current.edges as edge (edge.id)}
          <line
            x1={vm.position(edge.a).x}
            y1={vm.position(edge.a).y}
            x2={vm.endpoint(edge).x}
            y2={vm.endpoint(edge).y}
            class={styles.edge}
            class:heavy={edge.heavy}
            marker-end={topic === 'linked-list' ? `url(#arrow-${topic})` : undefined}
          />
        {/each}
        {#each vm.current.groups ?? [] as group (group.id)}
          <g class={styles.group} style:transform="translate({vm.position(group).x}px, {vm.position(group).y}px)">
            <rect x={-group.width / 2} y="-26" width={group.width} height="52" />
            <text text-anchor="middle" y="48">{group.note}</text>
          </g>
        {/each}
        {#each vm.current.nodes as node (node.id)}
          <g
            class={styles.node}
            class:active={node.active}
            class:unbalanced={node.unbalanced}
            data-unbalanced={node.unbalanced || undefined}
            data-balance={node.balance}
            data-key={node.label}
            style:transform="translate({vm.position(node).x}px, {vm.position(node).y}px)"
          >
            {#if !node.plain}<rect
                x={-Math.max(32, node.label.length * 6)}
                y="-23"
                width={Math.max(64, node.label.length * 12)}
                height="46"
              />{/if}
            <text text-anchor="middle" dominant-baseline="central">{node.label}</text>
            <text class={styles.note} text-anchor="middle" y="43">{node.note}</text>
          </g>
        {/each}
      </svg>
    </div>
  </div>
</section>
