<script>
  import styles from './view.module.css';
  import { classNames } from '../class-names.ts';

  let { tabs = [], selected = '', label = 'Study steps' } = $props();
</script>

<nav class={classNames(styles, 'lesson-stepper')} aria-label={label}>
  {#each tabs as tab, index (tab.id)}
    <a
      class={classNames(styles, 'step-link', { active: selected === tab.id })}
      href={tab.href}
      aria-current={selected === tab.id ? 'page' : undefined}
    >
      <span class={classNames(styles, 'step-index')} aria-hidden="true">0{index + 1}</span>
      <span class={classNames(styles, 'step-label')}>{tab.label}</span>
    </a>
  {/each}
</nav>
