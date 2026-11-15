<script>
  import styles from './view.module.css';
  let { explanation, heading = '', summary = '' } = $props();
  const repeatedAction = $derived(
    explanation?.action
      ?.trim()
      .replace(/[.!?]+$/, '')
      .toLowerCase() ===
      heading
        .trim()
        .replace(/[.!?]+$/, '')
        .toLowerCase(),
  );
</script>

{#if explanation}
  <section class={styles.explanation} aria-label="Reasoning for this move">
    <p class={styles.lead}>
      {#if summary}{summary}{:else}
        {#if !repeatedAction}<strong>{explanation.action}</strong>
        {/if}{explanation.reason}
      {/if}
    </p>
    {#if summary || explanation.invariant || explanation.pitfall}
      <details class={styles.details}>
        <summary>Details</summary>
        <div class={styles.context}>
          {#if summary}
            {#if !repeatedAction}<p><strong>{explanation.action}</strong></p>{/if}
            <p>{explanation.reason}</p>
          {/if}
          {#if explanation.invariant}<p>{explanation.invariant}</p>{/if}
          {#if explanation.pitfall}<p>{explanation.pitfall}</p>{/if}
        </div>
      </details>
    {/if}
  </section>
{/if}
