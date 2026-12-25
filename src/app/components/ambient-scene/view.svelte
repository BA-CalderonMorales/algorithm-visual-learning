<script>
  import styles from './view.module.css';
  import { classNames } from '../../../shared/ui/class-names.ts';
  import { createAmbientViewModel } from './view-model.svelte.ts';

  let { domain = 'overview', topic = 'home' } = $props();
  const ambient = createAmbientViewModel(() => ({ domain, topic }));
</script>

<div class={classNames(styles, 'ambient-host')} aria-hidden="true" bind:this={ambient.host}></div>
