<script>
  import styles from './view.module.css';
  import { classNames } from '../class-names.ts';
  import { getFundamentalsNote } from '../../study/fundamentals.ts';

  let { domain, topic } = $props();
  const note = $derived(getFundamentalsNote(domain, topic));
</script>

{#if note}
  <aside class={classNames(styles, 'fundamentals-brief')} aria-label="Fundamentals refresher">
    <div class={classNames(styles, 'mental-picture')}>
      <span class={classNames(styles, 'brief-label')}>Mental picture · back to basics</span>
      <p class={styles.scope}>{note.mentalPicture}</p>
    </div>
    <div class={classNames(styles, 'decision-pair')}>
      <div class={classNames(styles, 'decision-cell reach')}>
        <span class={classNames(styles, 'brief-label')}>Reach for it when</span>
        <p class={styles.scope}>{note.reachForIt}</p>
      </div>
      <div class={classNames(styles, 'decision-cell breaks')}>
        <span class={classNames(styles, 'brief-label')}>Breaks down when</span>
        <p class={styles.scope}>{note.breaksDown}</p>
      </div>
    </div>
  </aside>
{/if}
